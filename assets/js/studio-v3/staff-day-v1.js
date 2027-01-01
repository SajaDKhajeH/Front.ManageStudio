/* «کار پرسنل» in PersonnelProfile.aspx: what every staff member did on one day (GET /StaffDay/Get), for the Admin only.
   All sentences, counts and amounts come from the API; this file draws them. The tab itself belongs to account-center-v3.js,
   which says 'studio:profile-tab' when it opens. */
/* help-targets: sd-filters sd-totals sd-person sd-absent */
(function (w) {
    'use strict';
    const root = document.getElementById('staffDayPanel'), P = w.StudioPay;
    if (!root || !P) return;
    const byId = function (id) { return document.getElementById(id); };
    const el = P.el, add = P.add, icon = P.icon;
    /* Persian digits; a code such as 1405-0131 keeps its own direction. */
    const fa = function (v) { return P.fa(v).replace(/[۰-۹]+(?:-[۰-۹]+)+/g, '\u2066$&\u2069'); };
    const FIRST_ROWS = 5;
    const ICON = {
        edit: 'edit', delete: 'alert', cancel: 'calendar', done: 'check', appointment: 'calendar', followup: 'phone', invoice: 'receipt', receipt: 'wallet', refund: 'wallet',
        cheque: 'card', cost: 'money', customer: 'user-plus', project: 'folder', step: 'trend', 'return': 'refresh', correction: 'check', photos: 'image', note: 'message', session: 'camera'
    };
    const TONE = { edit: 'warning', delete: 'danger', cancel: 'danger', done: 'success', correction: 'success', 'return': 'warning', session: 'neutral' };
    const CHANGES = ['edit', 'delete', 'cancel'];
    const state = { seq: 0, date: '', role: '', onlyChanges: false, data: null, opened: false, expanded: {} };

    /* ---------- loading ---------- */
    function show(section) {
        byId('sdLoading').hidden = section !== 'loading';
        byId('sdError').hidden = section !== 'error';
        byId('sdBody').hidden = section !== 'data';
    }
    function load() {
        const seq = ++state.seq, q = new URLSearchParams();
        if (state.date) q.set('date', state.date);
        if (state.role) q.set('roleId', state.role);
        if (!state.data) show('loading');
        root.setAttribute('aria-busy', 'true');
        function failed(message) {
            if (seq !== state.seq) return;
            root.removeAttribute('aria-busy');
            state.data = null;
            byId('sdErrorText').textContent = message || 'کار پرسنل دریافت نشد.';
            show('error');
        }
        w.ajaxGet('/StaffDay/Get' + (q.toString() ? '?' + q : ''), function (res) {
            if (seq !== state.seq) return;
            if (!res || !res.success) { failed(res && res.message); return; }
            root.removeAttribute('aria-busy');
            state.data = res.data;
            // Today stays «today» after midnight too.
            state.date = res.data.next ? res.data.date : '';
            render();
            show('data');
        }, function (err) { failed(w.getApiErrorMessage ? w.getApiErrorMessage(err) : ''); });
    }

    /* ---------- drawing ---------- */
    function dayText(date) {
        const d = state.data;
        return date === d.today ? 'امروز' : date === d.previous && !d.next ? 'دیروز' : fa(date);
    }
    function moment(text) {
        const parts = String(text).split(' ');
        return dayText(parts[0]) + ' ' + fa(parts[1]);
    }
    const roleText = function (person) { return person.roles.map(function (r) { return r.title; }).join('، '); };

    function render() {
        const d = state.data, today = !d.next;
        byId('sdTitle').textContent = today ? 'کار امروز پرسنل' : 'کار پرسنل';
        byId('sdDay').textContent = fa(d.title) + (today && d.now ? '، تا ساعت ' + fa(d.now) : '');
        byId('sdNext').disabled = today;
        byId('sdToday').classList.toggle('is-primary', today);
        byId('sdDate').value = fa(d.date);
        fillRoles(d.roles);
        totals(d.totals, today);
        const unknown = !today && (!d.editsSince || d.date < d.editsSince);
        byId('sdUnknown').hidden = !unknown;
        people(d.people);
        absent(d.absent, today);
    }
    function fillRoles(roles) {
        const box = byId('sdRole');
        box.replaceChildren(new Option('همهٔ نقش‌ها', ''));
        roles.forEach(function (r) { box.append(new Option(r.title, r.id)); });
        box.value = state.role;
    }
    function totals(t, today) {
        const rows = [
            ['users', t.signedIn + ' از ' + t.staff, 'نفر ' + (today ? 'امروز' : 'این روز') + ' وارد سیستم بوده‌اند'], ['edit', t.edits, 'ویرایش، حذف و لغو'], ['check', t.done, 'کار آماده‌سازی تمام شد'],
            ['calendar', t.appointments, 'نوبت ثبت شد'], ['phone', t.followups, 'پیگیری انجام شد'], ['wallet', t.receipts, 'دریافت وجه ثبت شد']
        ];
        byId('sdTotals').replaceChildren.apply(byId('sdTotals'), rows.map(function (r) {
            return add(el('li', 'st-card'), icon(r[0]), el('strong', '', fa(r[1])), el('span', '', r[2]));
        }));
    }
    function people(list) {
        const host = byId('sdPeople');
        const rows = state.onlyChanges ? list.filter(function (p) { return p.items.some(isChange); }) : list;
        host.replaceChildren.apply(host, rows.map(card));
        byId('sdEmpty').hidden = rows.length > 0;
        byId('sdEmpty').textContent = state.onlyChanges && list.length ? 'در این روز ویرایش، حذف یا لغوی ثبت نشده است.' : 'در این روز کاری ثبت نشده است.';
    }
    const isChange = function (x) { return CHANGES.indexOf(x.kind) >= 0; };

    function card(p) {
        const box = el('section', 'st-card st-day-card'), head = el('div', 'st-day-head'), name = el('h2');
        box.setAttribute('aria-label', p.name);
        name.append(P.link('', p.name, 'PersonnelProfile.aspx?id=' + encodeURIComponent(p.id)));
        const at = el('div', 'st-day-at');
        at.append(el('b', '', p.signIn ? 'ورود ' + fa(p.signIn) : p.openSince ? 'از ' + dayText(p.openSince) + ' وارد مانده' : 'بدون ورود به سیستم'));
        if (p.lastAt) at.append(el('span', '', 'آخرین کار ' + fa(p.lastAt)));
        const avatar = el('span', 'st-day-avatar', p.name.trim().charAt(0));
        avatar.setAttribute('aria-hidden', 'true');
        add(head, avatar, add(el('div', 'st-day-name'), name, el('p', '', roleText(p))), at);
        box.append(head);

        if (p.counts.length) {
            const chips = el('div', 'st-day-chips');
            p.counts.forEach(function (c) {
                const chip = P.chip('', TONE[c.key]);
                add(chip, icon(ICON[c.key] || 'list'), el('span', '', fa(c.count) + ' ' + c.title));
                chips.append(chip);
            });
            box.append(chips);
        }
        const items = state.onlyChanges ? p.items.filter(isChange) : p.items;
        if (!items.length) { box.append(el('p', 'st-day-none', 'هنوز کاری ثبت نکرده است.')); return box; }
        const list = el('ol', 'st-day-list'), open = !!state.expanded[p.id];
        list.id = 'sdItems' + p.id;
        items.slice(0, open ? items.length : FIRST_ROWS).forEach(function (x) { list.append(row(x)); });
        box.append(list);
        if (items.length > FIRST_ROWS) {
            const more = P.button('st-btn is-soft is-small', open ? 'نمایش کمتر' : 'نمایش ' + fa(items.length - FIRST_ROWS) + ' مورد دیگر', 'more', { person: p.id });
            more.setAttribute('aria-expanded', String(open));
            more.setAttribute('aria-controls', list.id);
            box.append(more);
        }
        return box;
    }
    function row(x) {
        const li = el('li', 'is-' + x.kind), body = el('div'), title = el('b', '', fa(x.title));
        if (x.bySupport) title.append(' ', P.chip('توسط پشتیبانی سامانه', 'neutral'));
        body.append(title);
        const about = [];
        if (x.customer) about.push(w.MahyaCustomerProfileLink && x.familyId ? w.MahyaCustomerProfileLink.anchor(x.familyId, x.customer, true) : el('span', '', x.customer));
        const project = x.projectCode ? 'پروژه ' + fa(x.projectCode) : x.projectId ? 'پروژه' : '';
        if (project) about.push(x.projectId ? P.link('', project, 'AddEditProject.aspx?id=' + encodeURIComponent(x.projectId)) : el('span', '', project));
        if (x.detail) about.push(el('span', '', fa(x.detail)));
        if (about.length) {
            const line = el('p');
            about.forEach(function (node, i) { if (i) line.append('، '); line.append(node); });
            body.append(line);
        }
        if (x.changes.length) body.append(changes(x.changes));
        return add(li, el('time', '', fa(x.time)), body);
    }
    function changes(list) {
        const box = el('ul', 'st-day-changes');
        list.forEach(function (c) {
            const line = el('li');
            add(line, el('span', '', fa(c.label) + ': '));
            if (c.from) add(line, el('s', '', fa(c.from)), srText(' تغییر کرد به '), arrow());
            else if (c.to) line.append(el('span', 'st-day-note', 'اضافه شد '));
            line.append(c.to ? el('strong', '', fa(c.to)) : el('strong', '', 'حذف شد'));
            box.append(line);
        });
        return box;
    }
    const srText = function (text) { return el('span', 'visually-hidden', text); };
    function arrow() {
        const node = el('span', 'st-day-note', ' ← ');
        node.setAttribute('aria-hidden', 'true');
        return node;
    }
    function absent(list, today) {
        const box = byId('sdAbsent');
        box.hidden = !list.length;
        if (!list.length) return;
        box.replaceChildren(el('b', '', (today ? 'امروز' : 'این روز') + ' وارد سیستم نشده‌اند:'));
        const rows = el('ul');
        list.forEach(function (p) {
            rows.append(add(el('li'), P.link('', p.name, 'PersonnelProfile.aspx?id=' + encodeURIComponent(p.id)),
                el('span', '', ' (' + roleText(p) + ')، ' + (p.lastSignIn ? 'آخرین ورود: ' + moment(p.lastSignIn) : 'تا این روز وارد نشده است'))));
        });
        box.append(rows);
    }

    /* ---------- events ---------- */
    function go(date) {
        state.date = date || '';
        state.expanded = {};
        load();
    }
    root.addEventListener('click', function (e) {
        const button = e.target.closest('[data-action]');
        if (!button) return;
        const action = button.dataset.action, d = state.data;
        if (action === 'previous' && d) go(d.previous);
        else if (action === 'next' && d && d.next) go(d.next);
        else if (action === 'today') go('');
        else if (action === 'retry') load();
        else if (action === 'changes') {
            state.onlyChanges = !state.onlyChanges;
            button.setAttribute('aria-pressed', String(state.onlyChanges));
            button.classList.toggle('is-primary', state.onlyChanges);
            if (d) people(d.people);
        } else if (action === 'more' && d) {
            const id = button.dataset.person;
            state.expanded[id] = !state.expanded[id];
            people(d.people);
            const again = root.querySelector('[data-action="more"][data-person="' + id + '"]');
            if (again) again.focus();
        }
    });
    byId('sdRole').addEventListener('change', function () { state.role = this.value; load(); });
    function pick() {
        const date = P.latin(byId('sdDate').value).trim();
        if (!date || state.data && date === state.data.date) return;
        if (!/^1[34]\d\d\/\d{1,2}\/\d{1,2}$/.test(date)) { w.toastr.warning('تاریخ را مثل ۱۴۰۵/۱۰/۱۱ بنویسید.'); return; }
        go(date);
    }
    byId('sdDate').addEventListener('change', pick);
    if (w.jQuery && w.jQuery.fn.persianDatepicker)
        w.jQuery('#sdDate').persianDatepicker({ format: 'YYYY/MM/DD', initialValue: false, autoClose: true, calendar: { persian: { locale: 'fa' } }, onSelect: function () { setTimeout(pick, 0); } });

    document.addEventListener('studio:profile-tab', function (e) {
        if (e.detail !== 'team' || state.opened) return;
        state.opened = true;
        load();
    });
})(window);
