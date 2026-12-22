/* مدیریت به‌روزرسانی‌ها: platform-admin editor. The API enforces who may use it; all API text is set with textContent/value. */
(function () {
    'use strict';
    var root = document.getElementById('releaseNotesAdminApp');
    if (!root) return;
    var C = window.CRM, toastTimer;

    var CATEGORY = { 1: 'امکانات جدید', 2: 'بهبودها', 3: 'رفع اشکال' };
    var STATUS = { 1: { title: 'پیش‌نویس', tone: 'warn' }, 2: { title: 'منتشرشده', tone: 'ok' }, 3: { title: 'مخفی', tone: 'off' } };
    var PAGE_SIZE = 5;
    var state = { seq: 0, pageIndex: 0, status: '', busy: false, replica: false };

    function byId(id) { return document.getElementById(id); }
    function noop() { }
    function fa(value) { return String(value).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }

    function toast(message, tone) {
        var box = byId('rnaToast');
        box.textContent = message;
        box.className = 'rn-toast ' + tone;
        box.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { box.hidden = true; }, 4000);
    }

    function element(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function button(text, action, tone) {
        var node = element('button', 'rn-btn ' + (tone || 'light'), text);
        node.type = 'button';
        node.setAttribute('data-action', action);
        return node;
    }

    function field(label, control, name) {
        var wrap = element('label', 'rn-field rn-field-' + name);
        wrap.appendChild(element('span', null, label));
        control.setAttribute('data-field', name);
        wrap.appendChild(control);
        return wrap;
    }

    function input(value, maxLength, type) {
        var node = document.createElement('input');
        node.type = type || 'text';
        if (maxLength) node.maxLength = maxLength;
        node.value = value == null ? '' : value;
        return node;
    }

    function renderItem(item) {
        var card = element('article', 'rn-edit-item');
        card.setAttribute('data-id', item.id);
        card.setAttribute('data-status', item.status);

        var head = element('div', 'rn-edit-head');
        var pick = element('label', 'rn-pick');
        var check = input('', 0, 'checkbox');
        check.setAttribute('data-pick', '');
        if (!state.replica) pick.appendChild(check);
        pick.appendChild(element('span', 'rn-status ' + STATUS[item.status].tone, STATUS[item.status].title));
        head.appendChild(pick);
        var actions = element('div', 'rn-actions');
        if (state.replica) { head.appendChild(actions); } else {
        actions.appendChild(button('ذخیره', 'save'));
        if (item.status !== 2) actions.appendChild(button('انتشار', 'publish', 'primary'));
        if (item.status === 2) actions.appendChild(button('لغو انتشار', 'draft'));
        if (item.status !== 3) actions.appendChild(button('مخفی', 'hide', 'danger'));
        if (item.status === 3) actions.appendChild(button('بازگشت به پیش‌نویس', 'draft'));
        head.appendChild(actions);
        }
        card.appendChild(head);

        var grid = element('div', 'rn-edit-grid');
        grid.appendChild(field('عنوان', input(item.title, 200), 'title'));
        var category = document.createElement('select');
        Object.keys(CATEGORY).forEach(function (key) { category.add(new Option(CATEGORY[key], key)); });
        category.value = String(item.category);
        grid.appendChild(field('دسته', category, 'category'));
        var area = input(item.area, 50);
        area.setAttribute('list', 'rnaAreas');
        grid.appendChild(field('بخش', area, 'area'));
        grid.appendChild(field('ترتیب', input(item.sortOrder, 0, 'number'), 'sortOrder'));
        var description = document.createElement('textarea');
        description.maxLength = 2000;
        description.rows = 2;
        description.value = item.description || '';
        grid.appendChild(field('توضیح (اختیاری)', description, 'description'));
        // On production the text is copied from stage: show it, do not offer to change it.
        if (state.replica) Array.prototype.forEach.call(grid.querySelectorAll('input,select,textarea'), function (control) { control.disabled = true; });
        card.appendChild(grid);

        return card;
    }

    function renderDay(release) {
        var day = element('section', 'rn-panel rn-day');
        var head = element('div', 'rn-day-head');
        head.appendChild(element('h2', null, fa(release.date)));
        var actions = element('div', 'rn-actions');
        actions.appendChild(button('پیش‌نمایش', 'preview'));
        if (!state.replica) {
            actions.appendChild(button('انتشار انتخاب‌شده‌ها', 'publish-picked'));
            actions.appendChild(button('انتشار همه پیش‌نویس‌ها', 'publish-all', 'primary'));
        }
        head.appendChild(actions);
        day.appendChild(head);

        var preview = element('div', 'rn-preview');
        preview.hidden = true;
        day.appendChild(preview);

        release.items.forEach(function (item) { day.appendChild(renderItem(item)); });
        return day;
    }

    /** What staff will see once the day's drafts are published, using the current (also unsaved) text. */
    function togglePreview(day) {
        var preview = day.querySelector('.rn-preview');
        preview.hidden = !preview.hidden;
        if (preview.hidden) return;
        preview.textContent = '';
        var items = Array.prototype.filter.call(day.querySelectorAll('.rn-edit-item'), function (card) {
            return card.getAttribute('data-status') !== '3';
        }).map(read);
        Object.keys(CATEGORY).forEach(function (key) {
            var group = items.filter(function (item) { return String(item.category) === key; })
                .sort(function (a, b) { return a.sortOrder - b.sortOrder; });
            if (!group.length) return;
            preview.appendChild(element('h3', null, CATEGORY[key]));
            var list = element('ul');
            group.forEach(function (item) {
                var row = element('li', null, item.title + ' — ' + item.area);
                if (item.description) row.appendChild(element('p', null, item.description));
                list.appendChild(row);
            });
            preview.appendChild(list);
        });
        if (!preview.childElementCount) preview.textContent = 'موردی برای انتشار نیست.';
    }

    function read(card) {
        function value(name) { return card.querySelector('[data-field="' + name + '"]').value; }
        return {
            id: Number(card.getAttribute('data-id')),
            category: Number(value('category')),
            area: value('area').trim(),
            title: value('title').trim(),
            description: value('description').trim(),
            sortOrder: Number(C.cleanDigits(value('sortOrder'))) || 0
        };
    }

    function send(method, route, body) {
        return C.api(method, route, body).catch(function (error) {
            toast(error.message, 'error');
            throw error;
        });
    }

    /** Saves every edited card first, so no action publishes stale text or loses edits on reload. */
    function run(extraCard, action) {
        if (state.busy) return;
        state.busy = true;
        root.classList.add('rn-busy');

        var cards = Array.prototype.slice.call(root.querySelectorAll('.rn-edit-item.rn-dirty'));
        if (extraCard && cards.indexOf(extraCard) < 0) cards.push(extraCard);

        cards.reduce(function (chain, card) {
            return chain.then(function () {
                return send('PUT', '/ReleaseNote/Item', read(card)).then(function () { card.classList.remove('rn-dirty'); });
            });
        }, Promise.resolve())
            .then(function () { return action ? action() : { message: 'ذخیره شد' }; })
            .then(function (result) {
                toast(result.message || 'انجام شد', 'success');
                load();
            })
            .catch(noop) // the failure was already shown; keep the page and the edits
            .then(function () {
                state.busy = false;
                root.classList.remove('rn-busy');
            });
    }

    function newItemTyped() {
        return !!(byId('rnaNewTitle').value.trim() || byId('rnaNewDescription').value.trim());
    }

    function create(publish) {
        var title = byId('rnaNewTitle').value.trim();
        var area = byId('rnaNewArea').value.trim();
        if (!title || !area) { toast('عنوان و بخش را وارد کنید', 'warn'); return; }
        if (publish && !window.confirm('این مورد برای همه مجموعه‌ها منتشر شود؟')) return;
        var item = {
            category: Number(byId('rnaNewCategory').value),
            area: area,
            title: title,
            description: byId('rnaNewDescription').value.trim(),
            publish: publish
        };
        run(null, function () {
            return send('POST', '/ReleaseNote/Create', item).then(function () {
                byId('rnaNewTitle').value = '';
                byId('rnaNewDescription').value = '';
                showStatus('');
                return { message: publish ? 'منتشر شد' : 'پیش‌نویس ذخیره شد' };
            });
        });
    }

    function showStatus(status) {
        state.status = status;
        state.pageIndex = 0;
        Array.prototype.forEach.call(byId('rnaStatuses').children, function (chip) {
            chip.setAttribute('aria-pressed', String(chip.getAttribute('data-status') === status));
        });
    }

    function setStatus(ids, status) {
        return function () { return send('POST', '/ReleaseNote/SetStatus', { ids: ids, status: status }); };
    }

    function idOf(card) { return Number(card.getAttribute('data-id')); }

    function picked(day) {
        return Array.prototype.filter.call(day.querySelectorAll('.rn-edit-item'), function (card) {
            return card.querySelector('[data-pick]').checked;
        });
    }

    function showError(message) {
        byId('rnaLoading').hidden = true;
        byId('rnaErrorText').textContent = message || 'دریافت اطلاعات ناموفق بود. این صفحه فقط برای مدیر سامانه در دسترس است.';
        byId('rnaError').hidden = false;
    }

    function load() {
        var seq = ++state.seq;
        byId('rnaLoading').hidden = false;
        byId('rnaEmpty').hidden = true;
        byId('rnaError').hidden = true;

        var query = new URLSearchParams({ pageIndex: state.pageIndex, pageSize: PAGE_SIZE });
        if (state.status) query.set('status', state.status);

        C.api('GET', '/ReleaseNote/Manage?' + query.toString()).then(function (result) {
            if (seq !== state.seq) return;
            if (!result || !result.success) { showError(result && result.message); return; }
            var data = result.data;
            // The last item of the last page may just have left the filter.
            if (!data.releases.length && state.pageIndex > 0) { state.pageIndex--; load(); return; }
            byId('rnaLoading').hidden = true;
            var list = byId('rnaList');
            list.textContent = '';
            data.releases.forEach(function (release) { list.appendChild(renderDay(release)); });
            byId('rnaEmpty').hidden = data.releases.length > 0;
            byId('rnaPager').hidden = data.totalCount <= PAGE_SIZE;
            byId('rnaPrev').disabled = state.pageIndex === 0;
            byId('rnaNext').disabled = !data.hasNextPage;
            byId('rnaPageInfo').textContent = 'صفحه ' + fa(state.pageIndex + 1) + ' از ' + fa(Math.max(1, Math.ceil(data.totalCount / PAGE_SIZE)));
        }).catch(function (error) {
            if (seq === state.seq) showError(error.message);
        });
    }

    function hasUnsaved() { return !!root.querySelector('.rn-edit-item.rn-dirty'); }

    function leaveEditsBehind() {
        return !hasUnsaved() || window.confirm('تغییرات ذخیره‌نشده از بین می‌رود. ادامه می‌دهید؟');
    }

    root.addEventListener('input', function (event) {
        var card = event.target.closest('.rn-edit-item');
        if (card && event.target.hasAttribute('data-field')) card.classList.add('rn-dirty');
    });
    root.addEventListener('keydown', function (event) {
        // Enter in a one-line field does nothing; saving is explicit.
        if (event.key === 'Enter' && event.target.tagName === 'INPUT') event.preventDefault();
    });

    root.addEventListener('click', function (event) {
        var target = event.target.closest('[data-action]');
        if (!target) return;
        var action = target.getAttribute('data-action');
        var card = target.closest('.rn-edit-item');
        var day = target.closest('.rn-day');

        if (action === 'new-draft') create(false);
        else if (action === 'new-publish') create(true);
        else if (action === 'save') run(card);
        else if (action === 'publish') run(card, setStatus([idOf(card)], 2));
        else if (action === 'draft') run(null, setStatus([idOf(card)], 1));
        else if (action === 'hide') run(null, setStatus([idOf(card)], 3));
        else if (action === 'preview') togglePreview(day);
        else if (action === 'publish-picked') {
            var ids = picked(day).map(idOf);
            if (!ids.length) { toast('موردی انتخاب نشده است', 'warn'); return; }
            run(null, setStatus(ids, 2));
        } else if (action === 'publish-all') {
            var drafts = Array.prototype.map.call(day.querySelectorAll('.rn-edit-item[data-status="1"]'), idOf);
            if (!drafts.length) { toast('پیش‌نویسی برای انتشار نیست', 'warn'); return; }
            if (window.confirm(fa(drafts.length) + ' مورد برای همه مجموعه‌ها منتشر شود؟')) run(null, setStatus(drafts, 2));
        }
    });

    byId('rnaStatuses').addEventListener('click', function (event) {
        var chip = event.target.closest('[data-status]');
        if (!chip || !leaveEditsBehind()) return;
        showStatus(chip.getAttribute('data-status'));
        byId('rnaList').textContent = '';
        load();
    });
    byId('rnaPrev').addEventListener('click', function () { if (leaveEditsBehind()) { state.pageIndex--; load(); } });
    byId('rnaNext').addEventListener('click', function () { if (leaveEditsBehind()) { state.pageIndex++; load(); } });
    byId('rnaRetry').addEventListener('click', load);
    byId('rnaSync').addEventListener('click', function () {
        if (state.busy) return;
        state.busy = true;
        this.disabled = true;
        var self = this;
        send('POST', '/ReleaseNote/Sync').then(function (result) {
            var data = result.data || {};
            toast(data.updated ? fa(data.updated) + ' مورد از stage به‌روز شد' : 'همه‌چیز با stage یکسان است', 'success');
            load();
        }).catch(noop).then(function () { state.busy = false; self.disabled = false; });
    });
    window.addEventListener('beforeunload', function (event) {
        if (hasUnsaved() || newItemTyped()) { event.preventDefault(); event.returnValue = ''; }
    });

    document.addEventListener('DOMContentLoaded', function () {
        if (!C.requireAuth()) return;
        // Whether this environment copies its notes from stage decides what the page offers; on failure it behaves as before.
        C.api('GET', '/ReleaseNote/Mode').then(function (result) {
            state.replica = !!(result && result.data && result.data.isReplica);
            root.classList.toggle('rn-replica', state.replica);
            byId('rnaReplica').hidden = !state.replica;
            byId('rnaMasterHint').hidden = !(result && result.data && result.data.isMaster);
        }).catch(noop).then(load);
    });
})();
