/* سوالات متداول: platform-admin page. The questions staff see, their categories, and the questions users sent to support because they found no
   answer (SupportTicket rows with kind 2). What users wrote is shown with textContent only. */
(function () {
    'use strict';
    var root = document.getElementById('faqAdminApp');
    if (!root) return;
    var C = window.CRM;
    if (!C.requireAuth()) return;

    var QUESTION = 2, CLOSED = [6, 7, 8], CLOSE = 6, PAGE_SIZE = 20, MAX_LINKS = 4;
    var TABS = { fqTabAsked: 'fqAsked', fqTabItems: 'fqItems', fqTabCategories: 'fqCategories' };
    var state = { seq: 0, askedSeq: 0, ticketSeq: 0, pageIndex: 0, categories: [], items: [], item: null, ticket: null, replyId: null, dirty: false };

    function byId(id) { return document.getElementById(id); }
    function element(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }
    function button(text, onClick, className) { var b = element('button', className || 'st-btn', text); b.type = 'button'; b.addEventListener('click', onClick); return b; }
    function when(utc) {
        // The API sends UTC without a zone mark.
        var date = new Date(/Z|[+-]\d\d:\d\d$/.test(utc) ? utc : utc + 'Z');
        return date.toLocaleString('fa-IR', { timeZone: 'Asia/Tehran', dateStyle: 'short', timeStyle: 'short' });
    }
    function newId() {
        if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
        return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); });
    }
    function message(id, text, tone) { var box = byId(id); box.textContent = text || ''; box.className = 'st-message ' + (tone || ''); }
    function fail(error) { var box = byId('fqError'); box.textContent = error.message || 'خطا در ارتباط با سرور'; box.hidden = false; byId('fqDone').textContent = ''; }
    function done(text) { byId('fqError').hidden = true; byId('fqDone').textContent = text || ''; }
    /* The control stays off until the server answers. */
    function call(control, method, path, body) {
        control.disabled = true;
        return C.api(method, path, body).finally(function () { control.disabled = false; });
    }
    function cells(row, values) {
        values.forEach(function (value) { var td = element('td'); if (value instanceof Node) td.appendChild(value); else td.textContent = value || '-'; row.appendChild(td); });
        return row;
    }
    function categoryTitle(id) { var c = state.categories.find(function (x) { return x.id === id; }); return c ? c.title : ''; }

    // ---------- tabs ----------

    function select(tabId) {
        Object.keys(TABS).forEach(function (id) { byId(id).setAttribute('aria-selected', String(id === tabId)); byId(TABS[id]).hidden = id !== tabId; });
        done();
    }
    Object.keys(TABS).forEach(function (id) { byId(id).addEventListener('click', function () { select(id); }); });

    // ---------- questions and categories ----------

    function load() {
        var seq = ++state.seq;
        return C.api('GET', '/Faq/Manage').then(function (res) {
            if (seq !== state.seq) return;
            state.categories = res.data.categories;
            state.items = res.data.items;
            renderCategories(); renderFilter(); renderItems(); renderPages();
        });
    }
    function renderFilter() {
        var filter = byId('fqCategory'), kept = filter.value;
        filter.replaceChildren(new Option('همهٔ دسته‌ها', ''));
        byId('fqItemCategory').replaceChildren();
        state.categories.forEach(function (c) { filter.append(new Option(c.title, c.id)); byId('fqItemCategory').append(new Option(c.title, c.id)); });
        filter.value = kept;
        if (filter.selectedIndex < 0) filter.value = '';
    }
    function plain(text) { return String(text || '').toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' '); }
    function visibleItems() {
        var category = Number(byId('fqCategory').value), q = plain(byId('fqSearch').value.trim());
        return state.items.filter(function (x) {
            return (!category || x.categoryId === category) && (!q || plain(x.question + ' ' + x.answer + ' ' + (x.keywords || '')).indexOf(q) >= 0);
        });
    }
    function renderItems() {
        var rows = byId('fqItemRows'), list = visibleItems(), sortable = byId('fqCategory').value && !byId('fqSearch').value.trim();
        if (!byId('fqCategory').value) {
            var order = state.categories.map(function (c) { return c.id; });
            list = list.slice().sort(function (a, b) { return order.indexOf(a.categoryId) - order.indexOf(b.categoryId); });
        }
        rows.replaceChildren();
        list.forEach(function (item, index) {
            var title = button(item.question, function () { openEditor(item); }, 'st-link fq-question');
            var status = element('span', item.isActive ? '' : 'fq-off', item.isActive ? 'نمایش' : 'پنهان');
            if (item.isPopular) status.append(element('span', 'fq-tag', 'پرتکرار'));
            rows.appendChild(cells(element('tr'), [title, categoryTitle(item.categoryId), status, when(item.updatedUtc) + (item.updatedBy ? ' · ' + item.updatedBy : ''),
                sortable ? arrows(list, index, function (ids) { return ['/Faq/ReorderItems', { categoryId: item.categoryId, ids: ids }]; }) : '-']));
        });
        byId('fqItemsState').textContent = list.length ? list.length.toLocaleString('fa-IR') + ' سوال' : 'سوالی پیدا نشد.';
    }
    /* Up and down: sends the whole new order, so the server can refuse a list that changed meanwhile. */
    function arrows(list, index, request) {
        var box = element('div', 'fq-order');
        [[-1, '↑', 'بالا بردن'], [1, '↓', 'پایین بردن']].forEach(function (d) {
            var b = button(d[1], function () {
                var ids = list.map(function (x) { return x.id; });
                ids.splice(index + d[0], 0, ids.splice(index, 1)[0]);
                var r = request(ids);
                call(b, 'POST', r[0], r[1]).then(load).then(function () { done('ترتیب ذخیره شد.'); }).catch(function (e) { fail(e); load().catch(fail); });
            });
            b.setAttribute('aria-label', d[2]);
            b.disabled = index + d[0] < 0 || index + d[0] >= list.length;
            box.appendChild(b);
        });
        return box;
    }
    function renderCategories() {
        var list = byId('fqCategoryRows');
        list.replaceChildren();
        state.categories.forEach(function (c, index) {
            var li = element('li'), title = element('input'), label = element('label', 'st-check'), active = element('input');
            var count = state.items.filter(function (x) { return x.categoryId === c.id; }).length;
            title.type = 'text'; title.maxLength = 60; title.value = c.title; title.setAttribute('aria-label', 'نام دسته');
            active.type = 'checkbox'; active.checked = c.isActive;
            label.append(active, ' نمایش');
            var save = button('ذخیره', function () {
                call(save, 'POST', '/Faq/SaveCategory', { id: c.id, title: title.value, isActive: active.checked }).then(load).then(function () { done('دسته ذخیره شد.'); }).catch(fail);
            });
            var remove = button('حذف', function () {
                if (!window.confirm('دستهٔ «' + c.title + '» حذف شود؟')) return;
                call(remove, 'DELETE', '/Faq/DeleteCategory?id=' + c.id).then(load).then(function () { done('دسته حذف شد.'); }).catch(fail);
            });
            remove.disabled = count > 0;
            if (count) remove.title = 'اول سوال‌های این دسته را جابه‌جا یا حذف کنید';
            li.append(title, element('span', 'st-muted', count.toLocaleString('fa-IR') + ' سوال'), label,
                arrows(state.categories, index, function (ids) { return ['/Faq/ReorderCategories', { ids: ids }]; }), save, remove);
            list.appendChild(li);
        });
    }
    byId('fqCategoryForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var input = byId('fqCategoryTitle'), send = this.querySelector('button');
        call(send, 'POST', '/Faq/SaveCategory', { id: 0, title: input.value, isActive: true })
            .then(function () { input.value = ''; return load(); }).then(function () { done('دسته اضافه شد.'); }).catch(fail);
    });
    byId('fqCategory').addEventListener('change', renderItems);
    byId('fqSearch').addEventListener('input', renderItems);
    byId('fqNew').addEventListener('click', function () { openEditor(null); });

    // ---------- editor ----------

    /* Pages already used by other questions, to pick instead of typing. */
    function renderPages() {
        var seen = {};
        byId('fqPages').replaceChildren();
        state.items.forEach(function (x) {
            x.links.forEach(function (l) {
                if (seen[l.url]) return;
                seen[l.url] = l.text;
                var option = element('option', null, l.text); option.value = l.url; byId('fqPages').appendChild(option);
            });
        });
        state.pages = seen;
    }
    function addLink(link) {
        var row = element('div', 'fq-link'), text = element('input'), url = element('input');
        text.type = url.type = 'text';
        text.maxLength = 80; text.placeholder = 'نام صفحه، مثل مدیریت کالاها'; text.setAttribute('aria-label', 'نوشتهٔ دکمه'); text.value = link ? link.text : '';
        url.maxLength = 300; url.dir = 'ltr'; url.placeholder = 'Products.aspx'; url.setAttribute('aria-label', 'نشانی صفحه'); url.setAttribute('list', 'fqPages'); url.value = link ? link.url : '';
        url.addEventListener('change', function () { if (!text.value.trim() && state.pages[url.value]) text.value = state.pages[url.value]; });
        row.append(text, url, button('حذف', function () { row.remove(); state.dirty = true; linkButton(); }));
        byId('fqLinks').appendChild(row);
        linkButton();
    }
    function linkButton() { byId('fqLinkAdd').disabled = byId('fqLinks').children.length >= MAX_LINKS; }
    byId('fqLinkAdd').addEventListener('click', function () { addLink(null); });

    function openEditor(item, ticket) {
        if (!state.categories.length) { select('fqTabCategories'); fail({ message: 'اول یک دسته بسازید.' }); return; }
        state.item = item;
        state.fromTicket = ticket || null;
        state.replyId = newId();
        byId('fqEditorTitle').textContent = item ? 'ویرایش سوال' : ticket ? 'افزودن سوال کاربر به سوالات متداول' : 'سوال جدید';
        byId('fqQuestion').value = item ? item.question : ticket ? ticket.description.replace(/\s+/g, ' ').slice(0, 200) : '';
        byId('fqAnswer').value = item ? item.answer : ticket ? byId('fqReply').value.slice(0, 2000) : '';
        byId('fqKeywords').value = item ? item.keywords || '' : '';
        byId('fqItemCategory').value = String(item ? item.categoryId : byId('fqCategory').value || state.categories[0].id);
        byId('fqPopular').checked = !!(item && item.isPopular);
        byId('fqActive').checked = item ? item.isActive : true;
        byId('fqNotifyBox').hidden = !ticket;
        byId('fqNotify').checked = !!ticket;
        byId('fqDelete').hidden = !item;
        byId('fqLinks').replaceChildren();
        (item ? item.links : []).forEach(addLink);
        linkButton();
        message('fqEditorMessage', '');
        state.dirty = false;
        byId('fqEditor').showModal();
        byId('fqQuestion').focus();
    }
    byId('fqForm').addEventListener('input', function () { state.dirty = true; });
    byId('fqForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var links = Array.prototype.map.call(byId('fqLinks').children, function (row) {
            var inputs = row.querySelectorAll('input');
            return { text: inputs[0].value.trim(), url: inputs[1].value.trim() };
        }).filter(function (l) { return l.text || l.url; });
        var ticket = state.fromTicket;
        message('fqEditorMessage', 'در حال ذخیره…');
        call(byId('fqSave'), 'POST', '/Faq/SaveItem', {
            id: state.item ? state.item.id : 0, categoryId: Number(byId('fqItemCategory').value), question: byId('fqQuestion').value, answer: byId('fqAnswer').value,
            keywords: byId('fqKeywords').value, links: links, isPopular: byId('fqPopular').checked, isActive: byId('fqActive').checked,
            ticketId: ticket ? ticket.id : null, replyToAsker: !!ticket && byId('fqNotify').checked, replyRequestId: state.replyId
        }).then(function () {
            state.dirty = false;
            byId('fqEditor').close();
            if (ticket) { byId('fqTicket').close(); loadAsked(); }
            var sent = ticket && byId('fqNotify').checked;
            return load().then(function () { done(sent ? 'سوال اضافه شد و جواب برای سوال‌کننده فرستاده شد.' : 'سوال ذخیره شد.'); });
        }).catch(function (error) { if (byId('fqEditor').open) message('fqEditorMessage', error.message, 'bad'); else fail(error); });
    });
    byId('fqDelete').addEventListener('click', function () {
        if (!window.confirm('این سوال برای همهٔ آتلیه‌ها حذف شود؟')) return;
        call(this, 'DELETE', '/Faq/DeleteItem?id=' + state.item.id).then(function () { state.dirty = false; byId('fqEditor').close(); return load(); })
            .then(function () { done('سوال حذف شد.'); }).catch(function (error) { message('fqEditorMessage', error.message, 'bad'); });
    });
    /* Typed text is not thrown away by a stray Escape. */
    function leaveEditor(e) {
        if (state.dirty && !window.confirm('تغییرها ذخیره نشده است. پنجره بسته شود؟')) { e.preventDefault(); return; }
        byId('fqEditor').close();
    }
    byId('fqEditor').addEventListener('cancel', leaveEditor);
    byId('fqEditor').querySelector('[data-close]').addEventListener('click', leaveEditor);

    // ---------- questions of users ----------

    function statusText(t) { return CLOSED.indexOf(t.status) >= 0 ? 'بسته' : t.awaitingSupport ? 'منتظر پاسخ' : 'پاسخ داده شد'; }
    function loadAsked() {
        var seq = ++state.askedSeq;
        var query = new URLSearchParams({ kind: QUESTION, pageIndex: state.pageIndex, pageSize: PAGE_SIZE });
        if (byId('fqAskedFilter').value) query.set('awaitingSupport', byId('fqAskedFilter').value);
        byId('fqAskedState').textContent = 'در حال دریافت…';
        return C.api('GET', '/SupportTicket/Manage?' + query).then(function (res) {
            if (seq !== state.askedSeq) return;
            var data = res.data, rows = byId('fqAskedRows');
            rows.replaceChildren();
            data.items.forEach(function (t) {
                var status = element('span', null, statusText(t));
                if (t.faqItemId) status.append(element('span', 'fq-tag', 'در سوالات متداول'));
                rows.appendChild(cells(element('tr'), [button('Q-' + t.id, function () { openTicket(t.id); }, 'st-link'),
                    button(t.description, function () { openTicket(t.id); }, 'st-link fq-question'), t.tenantName || String(t.tenantId), t.reporterName, status, when(t.createdUtc)]));
            });
            byId('fqAskedState').textContent = data.items.length ? '' : byId('fqAskedFilter').value ? 'سوالی منتظر پاسخ نیست.' : 'هنوز سوالی نرسیده است.';
            byId('fqWaiting').hidden = !data.newCount;
            byId('fqWaiting').textContent = data.newCount.toLocaleString('fa-IR');
            var pages = Math.max(1, Math.ceil(data.totalCount / PAGE_SIZE));
            byId('fqPageInfo').textContent = 'صفحه ' + (state.pageIndex + 1).toLocaleString('fa-IR') + ' از ' + pages.toLocaleString('fa-IR');
            byId('fqPrev').disabled = state.pageIndex === 0;
            byId('fqNext').disabled = state.pageIndex + 1 >= pages;
        }).catch(function (error) { if (seq === state.askedSeq) { byId('fqAskedState').textContent = ''; fail(error); } });
    }
    function field(label, value, ltr) { if (value) byId('fqTicketFields').append(element('dt', null, label), element('dd', ltr ? 'st-ltr' : '', value)); }
    function openTicket(id) {
        var seq = ++state.ticketSeq;
        byId('fqError').hidden = true;
        return C.api('GET', '/SupportTicket/ManageGet?id=' + encodeURIComponent(id)).then(function (res) {
            if (seq !== state.ticketSeq) return;
            var t = res.data, read = state.items.find(function (x) { return x.id === t.readFaqItemId; });
            if (!state.ticket || state.ticket.id !== t.id) { byId('fqReply').value = ''; state.ticketReplyId = null; }
            state.ticket = t;
            byId('fqTicketTitle').textContent = 'سوال Q-' + t.id;
            byId('fqTicketFields').replaceChildren();
            field('سوال', t.description);
            field('سوال‌کننده', (t.reporterName || '-') + ' (' + (t.reporterRole || '-') + ')، ' + (t.tenantName || t.tenantId));
            field('زمان', when(t.createdUtc));
            field('وضعیت', statusText(t));
            if (read) field('این جواب را خوانده بود', read.question);
            field('در این صفحه بود', t.pageUrl, true);
            byId('fqThread').replaceChildren();
            t.messages.forEach(function (m) {
                var li = element('li', m.isInternal ? 'internal' : m.sender === 2 ? 'support' : '');
                li.append(element('div', 'st-muted', (m.senderName || '-') + (m.isInternal ? ' — یادداشت داخلی' : '') + ' · ' + when(m.createdUtc)), element('div', 'st-text', m.text));
                byId('fqThread').appendChild(li);
            });
            var closed = CLOSED.indexOf(t.status) >= 0, linked = state.items.some(function (x) { return x.id === t.faqItemId; });
            byId('fqReplyBox').hidden = byId('fqTicketReply').hidden = closed;
            byId('fqTicketClose').hidden = closed || !t.awaitingSupport;
            byId('fqTicketAdd').textContent = linked ? 'ویرایش آن در سوالات متداول' : 'افزودن به سوالات متداول';
            byId('fqTicketAdd').hidden = closed && !linked;
            message('fqTicketMessage', '');
            if (!byId('fqTicket').open) byId('fqTicket').showModal();
        }).catch(fail);
    }
    byId('fqReply').addEventListener('input', function () { state.ticketReplyId = null; }); // a changed text is a new message, not a retry
    byId('fqTicketReply').addEventListener('click', function () {
        var text = byId('fqReply').value.trim(), id = state.ticket.id;
        if (!text) { message('fqTicketMessage', 'متن پاسخ را بنویسید.', 'bad'); return; }
        state.ticketReplyId = state.ticketReplyId || newId();
        call(this, 'POST', '/SupportTicket/ManageReply', { id: id, text: text, isInternal: false, clientRequestId: state.ticketReplyId }).then(function () {
            byId('fqReply').value = ''; state.ticketReplyId = null;
            loadAsked();
            return openTicket(id).then(function () { message('fqTicketMessage', 'پاسخ فرستاده شد. اگر سوال برای دیگران هم پیش می‌آید، آن را به سوالات متداول اضافه کنید.', 'ok'); });
        }).catch(function (error) { message('fqTicketMessage', error.message, 'bad'); });
    });
    byId('fqTicketClose').addEventListener('click', function () {
        if (!window.confirm('این سوال بدون پاسخ بسته شود؟ سوال‌کننده دیگر نمی‌تواند در آن پیام بنویسد.')) return;
        call(this, 'POST', '/SupportTicket/SetStatus', { id: state.ticket.id, status: CLOSE, note: '' })
            .then(function () { byId('fqTicket').close(); loadAsked(); done('سوال بسته شد.'); })
            .catch(function (error) { message('fqTicketMessage', error.message, 'bad'); });
    });
    byId('fqTicketAdd').addEventListener('click', function () {
        var t = state.ticket, item = state.items.find(function (x) { return x.id === t.faqItemId; });
        if (item) { byId('fqTicket').close(); openEditor(item); } else openEditor(null, t);
    });
    byId('fqTicket').querySelector('[data-close]').addEventListener('click', function () { byId('fqTicket').close(); });
    byId('fqAskedFilter').addEventListener('change', function () { state.pageIndex = 0; loadAsked(); });
    byId('fqAskedRefresh').addEventListener('click', loadAsked);
    byId('fqPrev').addEventListener('click', function () { if (state.pageIndex > 0) { state.pageIndex--; loadAsked(); } });
    byId('fqNext').addEventListener('click', function () { state.pageIndex++; loadAsked(); });

    select('fqTabAsked');
    load().catch(fail);
    loadAsked();
})();
