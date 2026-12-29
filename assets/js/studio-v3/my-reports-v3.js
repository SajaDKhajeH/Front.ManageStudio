/* «گزارش‌های من» and, for the studio admin, every report of the studio. All text is shown with textContent. */
(function () {
    'use strict';
    var root = document.getElementById('myReportsApp');
    if (!root) return;

    var STATUS = {
        1: ['جدید', ''], 2: ['در حال بررسی', ''], 3: ['نیاز به اطلاعات', 'warn'], 4: ['رفع شد (در انتظار انتشار)', 'ok'],
        5: ['منتشر شد', 'ok'], 6: ['بسته', ''], 7: ['رد شد', 'bad'], 8: ['تکراری', 'bad']
    };
    var SEVERITY = { 1: 'کار متوقف شده', 2: 'راه دیگری دارد', 3: 'ظاهری' };
    var CLOSED = [6, 7, 8];
    var PAGE_SIZE = 20;
    var login = window.StudioAuth && window.StudioAuth.read();
    var support = !!(login && login.impersonation);
    var isAdmin = !!(login && login.role === 'Admin'); // the API enforces it
    var state = { scope: 'mine', pageIndex: 0, seq: 0, detailSeq: 0, id: null, requestId: null, urls: [], retry: null };

    function byId(id) { return document.getElementById(id); }
    function element(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }
    function when(utc) {
        // The API sends UTC without a zone mark.
        var date = new Date(/Z|[+-]\d\d:\d\d$/.test(utc) ? utc : utc + 'Z');
        return date.toLocaleString('fa-IR', { timeZone: 'Asia/Tehran', dateStyle: 'short', timeStyle: 'short' });
    }
    /* A question asked from «سوالی دارید؟» has no bug status: it waits, is answered or is closed. */
    function isQuestion(item) { return item.kind === 2; }
    function code(item) { return (isQuestion(item) ? 'Q-' : 'ER-') + item.id; }
    function statusOf(item) {
        if (!isQuestion(item)) return STATUS[item.status] || [String(item.status), ''];
        return CLOSED.indexOf(item.status) >= 0 ? ['بسته', ''] : item.awaitingSupport ? ['در انتظار پاسخ', 'warn'] : ['پاسخ داده شد', 'ok'];
    }
    function pill(item) { var s = statusOf(item); return element('span', 'mr-pill ' + s[1], s[0]); }
    function newId() {
        if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
        return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); });
    }
    function showError(text, retry) {
        var box = byId('mrError');
        box.hidden = !text;
        box.firstElementChild.textContent = text || '';
        state.retry = retry || null;
    }
    function message(text, tone) {
        var box = byId('mrMessage');
        box.textContent = text || '';
        box.className = 'mr-message ' + (tone || '');
    }

    function load() {
        var seq = ++state.seq;
        var query = new URLSearchParams({ pageIndex: state.pageIndex, pageSize: PAGE_SIZE });
        var route = '/SupportTicket/' + (state.scope === 'studio' ? 'StaffReports' : 'Mine') + '?' + query;
        byId('mrRows').replaceChildren();
        byId('mrPager').hidden = true;
        byId('mrListState').textContent = 'در حال دریافت…';
        showError();

        function failed(text) {
            byId('mrListState').textContent = '';
            showError(text || 'دریافت گزارش‌ها ناموفق بود.', load);
        }
        ajaxGet(route, function (res) {
            if (seq !== state.seq) return;
            if (!res || !res.success) { failed(res && res.message); return; }
            var data = res.data;
            data.items.forEach(function (item) { byId('mrRows').appendChild(row(item)); });
            byId('mrListState').textContent = data.items.length ? '' : 'گزارش یا سوالی ثبت نشده است.';
            var pages = Math.max(1, Math.ceil(data.totalCount / PAGE_SIZE));
            byId('mrPager').hidden = pages < 2;
            byId('mrPageInfo').textContent = 'صفحه ' + (state.pageIndex + 1).toLocaleString('fa-IR') + ' از ' + pages.toLocaleString('fa-IR');
            byId('mrPrev').disabled = state.pageIndex === 0;
            byId('mrNext').disabled = state.pageIndex + 1 >= pages;
        }, function () { if (seq === state.seq) failed(); });
    }

    function row(item) {
        var li = element('li');
        var button = element('button', 'mr-row' + (item.unread ? ' unread' : ''));
        button.type = 'button';
        var meta = element('span', 'mr-meta');
        meta.append(element('strong', null, code(item)), pill(item), element('span', null, when(item.createdUtc)));
        if (state.scope === 'studio') meta.append(element('span', null, item.reporterName || '-'));
        if (item.unread) meta.append(element('span', 'mr-pill bad', 'پاسخ تازه'));
        button.append(meta, element('span', 'mr-text', item.description));
        button.addEventListener('click', function () { open(item.id); });
        li.appendChild(button);
        return li;
    }

    function clearImages() {
        state.urls.forEach(function (url) { URL.revokeObjectURL(url); });
        state.urls = [];
        byId('mrImages').replaceChildren();
    }

    /* An <img src> would not carry the token, so each picture is fetched and shown from an object URL. */
    function loadImage(id, seq) {
        ajaxAuthCall('GET', '/SupportTicket/Attachment?id=' + encodeURIComponent(id), null, function (blob) {
            if (seq !== state.detailSeq) return;
            var url = URL.createObjectURL(blob);
            state.urls.push(url);
            var link = element('a');
            link.href = url;
            link.download = 'attachment-' + id;
            var image = element('img');
            image.src = url;
            image.alt = 'تصویر پیوست';
            link.appendChild(image);
            byId('mrImages').appendChild(link);
        }, function () {
            if (seq === state.detailSeq) byId('mrImages').appendChild(element('span', 'mr-muted', 'دریافت تصویر ناموفق بود.'));
        }, true, true).catch(function () { /* shown by the error callback */ });
    }

    function addField(label, value) {
        if (value == null || value === '') return;
        byId('mrFields').append(element('dt', null, label), element('dd', null, value));
    }

    function open(id) {
        state.id = id;
        state.requestId = null;
        byId('mrText').value = '';
        byId('mrSend').disabled = false;
        message('');
        render(id);
    }

    function render(id) {
        var seq = ++state.detailSeq;
        var own = state.scope === 'mine';
        showError();
        function failed(text) { showError(text || 'دریافت گزارش ناموفق بود.', function () { render(id); }); }

        ajaxGet('/SupportTicket/' + (own ? 'Get' : 'StaffGet') + '?id=' + encodeURIComponent(id), function (res) {
            if (seq !== state.detailSeq) return;
            if (!res || !res.success) { failed(res && res.message); return; }
            var t = res.data;
            byId('mrTitle').textContent = (isQuestion(t) ? 'سوال ' : 'گزارش ') + code(t);
            byId('mrFields').replaceChildren();
            clearImages();
            addField('وضعیت', statusOf(t)[0]);
            addField('توضیح پشتیبانی', t.statusNote);
            if (!own) addField(isQuestion(t) ? 'سوال‌کننده' : 'گزارش‌دهنده', t.reporterName);
            addField('زمان', when(t.createdUtc));
            if (!isQuestion(t)) addField('شدت', SEVERITY[t.severity]);
            addField(isQuestion(t) ? 'سوال' : 'شرح', t.description);
            addField('انتظار', t.expected);
            addField('صفحه', t.pageUrl);
            t.attachments.forEach(function (a) { loadImage(a.id, seq); });

            byId('mrThread').replaceChildren();
            t.messages.forEach(function (m) {
                var li = element('li', m.sender === 2 ? 'support' : '');
                var meta = element('div', 'mr-meta');
                meta.append(element('strong', null, m.senderName || '-'), element('span', null, when(m.createdUtc)));
                li.append(meta, element('div', 'mr-text', m.text));
                byId('mrThread').appendChild(li);
            });

            var closed = CLOSED.indexOf(t.status) >= 0;
            var canReply = own && !support && !closed;
            byId('mrReply').hidden = !canReply;
            byId('mrNoReply').hidden = canReply || !own;
            byId('mrNoReply').textContent = support ? 'در نشست پشتیبانی پاسخ ثبت نمی‌شود.'
                : isQuestion(t) ? 'این سوال بسته شده است؛ سوال تازه را از دکمهٔ «سوالی دارید؟» بفرستید.'
                : 'این گزارش بسته شده است؛ اگر مشکل ادامه دارد گزارش تازه بفرستید.';
            byId('mrList').hidden = true;
            byId('mrTabs').hidden = true;
            byId('mrDetail').hidden = false;

            if (own && !support) {
                ajaxPost('/SupportTicket/MarkRead', { id: t.id, revision: t.revision }, function (result) {
                    if (result && result.success && window.StudioSupport) window.StudioSupport.refreshUnread();
                });
            }
        }, function () { if (seq === state.detailSeq) failed(); });
    }

    function back() {
        state.detailSeq++;
        state.id = null;
        clearImages();
        byId('mrDetail').hidden = true;
        byId('mrList').hidden = false;
        byId('mrTabs').hidden = !isAdmin;
        load();
    }

    function send() {
        var text = byId('mrText').value.trim();
        if (!text) { message('متن پیام را بنویسید.', 'bad'); return; }
        var button = byId('mrSend');
        var id = state.id;
        if (!state.requestId) state.requestId = newId();
        button.disabled = true;
        message('در حال ارسال…');
        ajaxPost('/SupportTicket/Reply', { id: id, text: text, clientRequestId: state.requestId }, function (res) {
            if (id !== state.id) return;
            button.disabled = false;
            if (!res || !res.success) { message((res && res.message) || 'ارسال نشد.', 'bad'); return; }
            state.requestId = null;
            byId('mrText').value = '';
            message(res.message, 'ok');
            render(id);
        }, function () {
            // The typed text stays.
            if (id !== state.id) return;
            button.disabled = false;
            message('ارسال نشد؛ دوباره تلاش کنید.', 'bad');
        });
    }

    // Not a <form>: the master page already is one.
    byId('mrSend').addEventListener('click', send);
    // A changed text is a new message, not a retry of the last one.
    byId('mrText').addEventListener('input', function () { state.requestId = null; });
    byId('mrBack').addEventListener('click', back);
    byId('mrRetry').addEventListener('click', function () { if (state.retry) state.retry(); });
    byId('mrPrev').addEventListener('click', function () { if (state.pageIndex > 0) { state.pageIndex--; load(); } });
    byId('mrNext').addEventListener('click', function () { state.pageIndex++; load(); });
    byId('mrTabs').addEventListener('click', function (e) {
        var button = e.target.closest('[data-scope]');
        if (!button) return;
        state.scope = button.getAttribute('data-scope');
        state.pageIndex = 0;
        byId('mrTabs').querySelectorAll('[data-scope]').forEach(function (other) {
            other.setAttribute('aria-pressed', String(other === button));
        });
        load();
    });

    // A report filed from the support dialog while this page is open: refresh the list from the first page.
    window.addEventListener('studio:support-created', function () {
        state.pageIndex = 0;
        load();
    });

    byId('mrTabs').hidden = !isAdmin;
    document.addEventListener('DOMContentLoaded', function () { document.title = 'گزارش‌های من'; });
    load();
})();
