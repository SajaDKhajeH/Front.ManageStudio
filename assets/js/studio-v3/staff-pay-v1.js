/* StaffPay.aspx: the trial account of one month (administrator only). GET /StaffPay/Month explains every amount; missing
   numbers and amounts by hand are saved right here. Nothing is approved or paid on this page.
   help-targets: sp-amount */
(function (w) {
    'use strict';
    const root = document.getElementById('staffPayApp'), P = w.StudioPay;
    if (!root || !P) return;
    const byId = function (id) { return document.getElementById(id); };
    const el = P.el, add = P.add, fa = P.fa, number = P.number;
    const SOURCE = { TEAM: 1, APPOINTMENT: 2, PHOTO: 3, ALBUM: 4, VIDEO: 5 };
    const KIND = { UNIT: 1, PERCENT: 2, TYPED: 3, NO_PAY: 4, CLIP: 5 };
    const ISSUE = {
        1: { title: 'نرخ مشخص نشده', text: 'این کار انجام شده ولی برای نقش او نرخی ثبت نشده است.' },
        2: { title: 'تعداد عکس وارد نشده', text: 'نرخ بر اساس عکس انتخاب‌شده است ولی تعداد آن در پروژه خالی است.', fill: 'تعداد عکس انتخاب‌شده' },
        3: { title: 'تعداد شیت وارد نشده', text: 'نرخ بر اساس شیت آلبوم است ولی تعداد آن در پروژه خالی است.', fill: 'تعداد شیت آلبوم' },
        4: { title: 'مدت فیلم وارد نشده', text: 'نرخ بر اساس دقیقه است ولی مدت فیلم در پروژه خالی است.', fill: 'مدت فیلم به دقیقه' },
        5: { title: 'مسئول مشخص نشده', text: 'این کار انجام شده ولی معلوم نیست چه کسی آن را انجام داده است.' },
        6: { title: 'پروژهٔ ناموفق، کار نیمه‌تمام', text: 'پروژه قبل از تمام شدن این کار ناموفق شده است. مبلغ را شما تعیین کنید.' },
        7: { title: 'ثبت‌کنندهٔ نوبت دو نفر است', text: 'در تیم پروژه نام کسی آمده که با ثبت‌کنندهٔ خود نوبت فرق دارد؛ فقط ثبت‌کنندهٔ نوبت حساب شده است.' }
    };
    const PENDING = {
        1: 'روز اجرا نرسیده', 2: 'کار به مرحلهٔ پایان نرسیده', 3: 'پروژه به وضعیت لازم نرسیده', 4: 'فاکتور کامل تسویه نشده', 5: 'بیعانه پرداخت نشده',
        6: 'مشتری هنوز پرداخت نکرده', 7: 'فاکتور صادر نشده'
    };
    const SHOWN_ISSUES = 8;
    const state = { seq: 0, data: null, open: new Set(), allIssues: false, items: [] };
    const money = function (v) { return number(v) + ' ' + state.data.currency; };

    function show(section) {
        byId('spLoading').hidden = section !== 'loading';
        byId('spError').hidden = section !== 'error';
        byId('spSetup').hidden = section !== 'setup';
        byId('spResult').hidden = section !== 'data';
        byId('spMonthCard').hidden = section === 'setup' || !state.data;
        byId('spExport').disabled = section !== 'data';
    }
    function load(month, quiet) {
        const seq = ++state.seq;
        if (!quiet) show('loading');
        const fail = function (text) {
            if (seq !== state.seq) return;
            byId('spErrorText').textContent = text || 'حساب ماه دریافت نشد.';
            show('error');
        };
        ajaxGet('/StaffPay/Month' + (month ? '?' + new URLSearchParams({ month: month }) : ''), function (res) {
            if (seq !== state.seq) return;
            if (!res || !res.success) { fail(res && res.message); return; }
            state.data = res.data;
            if (!res.data.configured) { show('setup'); return; }
            render();
            show('data');
        }, function (err) { fail(P.errorText(err)); });
    }
    const reload = function () { load(state.data && state.data.month, true); };

    /* ---------- month ---------- */
    function shift(month, by) {
        const n = Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1 + by;
        return Math.floor(n / 12) + '/' + String(n % 12 + 1).padStart(2, '0');
    }
    const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
    function renderMonth() {
        const d = state.data, box = byId('spMonth');
        box.replaceChildren();
        for (let m = d.currentMonth; m >= d.firstMonth; m = shift(m, -1)) box.append(new Option(MONTHS[Number(m.slice(5, 7)) - 1] + ' ' + fa(m.slice(0, 4)), m));
        box.value = d.month;
        byId('spPrev').disabled = d.month <= d.firstMonth;
        byId('spNext').disabled = d.month >= d.currentMonth;
    }

    /* ---------- totals ---------- */
    function render() {
        const d = state.data;
        state.items = [];
        renderMonth();
        const sum = function (key) { return d.people.reduce(function (s, p) { return s + p[key]; }, 0); };
        const open = d.issues.length + d.noSalary.length;
        const coming = d.people.reduce(function (s, p) { return s + p.pending.reduce(function (x, y) { return x + (y.estimate || 0); }, 0); }, 0);
        const kpis = [
            { icon: 'money', title: 'جمع ' + d.monthTitle, value: money(sum('total')), note: open ? 'بدون ' + number(open) + ' مورد حساب‌نشده' : 'همهٔ کارها حساب شده‌اند' },
            { icon: 'wallet', title: 'حقوق ثابت', value: money(sum('salary')), note: 'مبلغ ماهانهٔ افراد' },
            { icon: 'percent', title: 'کارمزد', value: money(sum('commission')), note: 'کارهای قطعی‌شدهٔ این ماه' },
            { icon: 'clock', title: 'در راه', value: 'حدود ' + money(coming), note: 'هنوز قطعی نشده و در جمع نیست' }
        ];
        byId('spKpis').replaceChildren.apply(byId('spKpis'), kpis.map(function (k) {
            const tile = el('span', 'st-tile');
            tile.setAttribute('aria-hidden', 'true');
            tile.append(P.icon(k.icon));
            return add(el('div', 'st-card st-pay-kpi'), tile, add(el('div'), el('span', '', k.title), el('strong', '', k.value), el('small', '', k.note)));
        }));
        byId('spWarnings').replaceChildren.apply(byId('spWarnings'), d.warnings.map(function (t) {
            return add(el('p', 'st-pay-warning'), el('span', '', t), P.link('st-link', 'انتخاب مرحله', 'StaffPayRates.aspx'));
        }));
        renderIssues();
        renderPeople();
    }

    /* ---------- what is not calculated ---------- */
    function projectLink(x) { return x.projectId ? P.link('st-btn is-small', 'باز کردن پروژه', 'AddEditProject.aspx?id=' + encodeURIComponent(x.projectId)) : null; }
    function remember(x, name) { state.items.push({ item: x, name: name }); return state.items.length - 1; }
    function step(title, chipText, text, actions) {
        const tile = el('span', 'st-tile'), box = el('div', 'st-step-actions');
        tile.setAttribute('aria-hidden', 'true');
        tile.append(P.icon('alert'));
        actions.forEach(function (a) { if (a) box.append(a); });
        return add(el('li', 'st-step'), tile, add(el('div', 'st-step-body'), add(el('div', 'st-step-title'), el('h3', '', title), P.chip(chipText, 'warning')), el('p', '', text)), box);
    }
    function renderIssues() {
        const d = state.data, rows = [];
        d.noSalary.forEach(function (x) {
            rows.push(step(x.name, 'مبلغ حقوق ثابت وارد نشده', 'نقش «' + x.roleTitle + '» حقوق ثابت دارد ولی مبلغ این شخص خالی است.',
                [P.link('st-btn is-small is-primary', 'وارد کردن مبلغ', 'StaffPayRates.aspx')]));
        });
        d.issues.forEach(function (x) {
            const info = ISSUE[x.code] || { title: 'حساب نشده', text: '' }, actions = [], index = remember(x, x.person);
            if (x.canFill) actions.push(P.button('st-btn is-small is-primary', 'وارد کردن عدد', 'fill', { index: index }));
            else if (x.code === 1) actions.push(P.link('st-btn is-small is-primary', 'تعیین نرخ', 'StaffPayRates.aspx?role=' + encodeURIComponent(x.roleId)));
            if (x.userId && x.code !== 7) actions.push(P.button('st-btn is-small' + (x.code === 6 ? ' is-primary' : ''), 'تعیین مبلغ', 'amount', { index: index }));
            actions.push(projectLink(x));
            rows.push(step((x.person || 'بدون مسئول') + '، ' + x.roleTitle, info.title, [P.WORK_TITLE[x.work] + ' ' + (x.title || ''), fa(x.day)].join('، ') + '. ' + info.text, actions));
        });
        byId('spIssues').hidden = !rows.length;
        byId('spIssuesCount').textContent = number(rows.length) + ' مورد';
        byId('spIssuesList').replaceChildren.apply(byId('spIssuesList'), state.allIssues ? rows : rows.slice(0, SHOWN_ISSUES));
        const more = byId('spIssuesMore');
        more.hidden = rows.length <= SHOWN_ISSUES;
        more.textContent = state.allIssues ? 'نمایش کمتر' : 'نمایش همهٔ ' + number(rows.length) + ' مورد';
    }

    /* ---------- people ---------- */
    function renderPeople() {
        const d = state.data, host = byId('spPeopleList');
        if (!d.people.length) { host.replaceChildren(el('p', 'st-empty', 'در این ماه کار یا حقوقی برای نمایش نیست.')); return; }
        host.replaceChildren.apply(host, d.people.map(personRow));
    }
    function personRow(p) {
        const open = state.open.has(p.userId), box = el('article', 'st-pay-person'), head = P.button('st-pay-person-head st-expander', '', 'person', { user: p.userId });
        const id = 'spPerson' + p.userId, name = el('div', 'st-pay-person-name');
        head.setAttribute('aria-expanded', open);
        head.setAttribute('aria-controls', id);
        add(name, el('strong', '', p.name), el('span', '', p.roles.join('، ')));
        if (!p.active) name.append(P.chip('غیرفعال', 'neutral'));
        if (p.issueCount) name.append(P.chip(number(p.issueCount) + ' کار حساب‌نشده', 'warning'));
        const part = function (t, v) { return add(el('span', 'st-pay-part'), el('small', '', t), el('b', '', v)); };
        add(head, name, add(el('div', 'st-pay-parts'), part('ثابت', number(p.salary)), part('کارمزد', number(p.commission)), part('جمع', money(p.total))));
        const body = el('div', 'st-pay-person-body');
        body.id = id;
        body.hidden = !open;
        if (open) fillPerson(body, p);
        return add(box, head, body);
    }

    function explain(x) {
        if (x.kind === KIND.NO_PAY) return 'بدون دستمزد' + (x.reason ? '؛ ' + x.reason : '');
        if (x.kind === KIND.TYPED) return 'مبلغ دستی' + (x.reason ? '؛ ' + x.reason : '');
        if (x.kind === KIND.CLIP) return 'مبلغ ثابت این نوع کلیپ';
        const percent = x.kind === KIND.PERCENT;
        const parts = x.segments.map(function (s) { return number(Math.round(s.quantity * 100) / 100) + ' ' + (percent ? '' : P.unitName(x.work, x.unit) + ' ') + '× ' + number(s.rate) + (percent ? '٪' : ''); }).join(' + ');
        return percent
            ? parts + '؛ دریافتی فاکتور ' + fa(x.invoiceNumber) + ': ' + money(x.received) + (x.sharedBy > 1 ? '، تقسیم بین ' + number(x.sharedBy) + ' نفر' : '')
            : parts;
    }
    function table(heads, rows) {
        const t = el('table'), tr = el('tr'), body = el('tbody');
        heads.forEach(function (h) { const th = el('th', '', h); th.scope = 'col'; tr.append(th); });
        rows.forEach(function (cells) {
            const row = el('tr');
            cells.forEach(function (c, i) { const td = el('td'); td.dataset.label = heads[i]; td.append(c == null ? '' : c); row.append(td); });
            body.append(row);
        });
        return add(el('div', 'st-table-wrap st-pay-table'), add(t, add(el('thead'), tr), body));
    }
    function fillPerson(body, p) {
        if (p.salaries.length) add(body, el('h3', '', 'حقوق ثابت'), table(['نقش', 'مبلغ ماه'], p.salaries.map(function (s) { return [s.roleTitle, money(s.amount)]; })));
        if (p.lines.length) add(body, el('h3', '', 'کارهای قطعی‌شده'), table(['کار', 'روز اجرا', 'روز قطعی شدن', 'حساب', 'مبلغ', ''], p.lines.map(function (x) {
            const work = add(el('div', 'st-pay-cell'), x.projectId ? P.link('', x.title || 'پروژه', 'AddEditProject.aspx?id=' + encodeURIComponent(x.projectId)) : el('span', '', x.title), el('small', '', x.roleTitle + '، ' + P.WORK_TITLE[x.work]));
            const how = add(el('div', 'st-pay-cell'), el('span', '', explain(x)), x.ruleText ? el('small', '', 'نرخ: ' + fa(x.ruleText)) : null);
            const day = add(el('div', 'st-pay-cell'), el('span', '', fa(x.earnedOn)), x.dayUnknown ? el('small', '', 'روز پایان ثبت نشده؛ روز اجرا') : null);
            return [work, fa(x.day), day, how, el('b', '', money(x.amount)), P.button('st-btn is-small', 'تغییر مبلغ', 'amount', { index: remember(Object.assign({ userId: p.userId }, x), p.name) })];
        })));
        if (p.pending.length) add(body, el('h3', '', 'در راه (در جمع نیست)'), table(['کار', 'روز اجرا', 'منتظر چه چیزی است؟', 'تخمین'], p.pending.map(function (x) {
            return [add(el('div', 'st-pay-cell'), x.projectId ? P.link('', x.title || 'پروژه', 'AddEditProject.aspx?id=' + encodeURIComponent(x.projectId)) : el('span', '', x.title), el('small', '', x.roleTitle + '، ' + P.WORK_TITLE[x.work])),
                fa(x.day), PENDING[x.reason], x.estimate == null ? 'نامعلوم' : money(x.estimate)];
        })));
        if (!p.salaries.length && !p.lines.length && !p.pending.length) body.append(el('p', 'st-pay-hint', 'کارهای این شخص هنوز حساب نشده‌اند؛ آن‌ها را در فهرست بالا کامل کنید.'));
    }

    /* ---------- dialogs ---------- */
    function fillDialog(x) {
        const info = ISSUE[x.code], input = P.numberInput();
        P.dialog(root, {
            title: info.title, intro: [x.person, x.title, fa(x.day)].filter(Boolean).join('، '), body: [P.field(info.fill, input, 'این عدد در خود پروژه هم ذخیره می‌شود.')], doneText: 'ذخیره و حساب شد', done: reload,
            submit: function () {
                const n = P.parse(input.value);
                if (!(n > 0) || n % 1) throw 'یک عدد کامل بیشتر از صفر وارد کنید.';
                return { url: '/StaffPay/SetQuantity', data: { source: x.source, sourceId: x.sourceId, quantity: n } };
            }
        });
    }
    function amountDialog(x, name) {
        const kind = x.kind === KIND.TYPED ? 'typed' : x.kind === KIND.NO_PAY ? 'none' : x.kind ? 'rule' : 'typed';
        const choice = P.select([{ id: 'rule', title: 'طبق نرخ‌ها حساب شود' }, { id: 'typed', title: 'مبلغ دستی' }, { id: 'none', title: 'بدون دستمزد' }], kind);
        const amount = P.numberInput(x.kind === KIND.TYPED ? x.amount : null), reason = el('input', 'form-control');
        reason.type = 'text'; reason.maxLength = 300; reason.value = x.reason || '';
        const amountBox = P.field('مبلغ (' + state.data.currency + ')', amount), reasonBox = P.field('توضیح (اختیاری)', reason);
        const percent = x.kind === KIND.PERCENT ? el('p', 'st-quick-note', 'مبلغ دستی جای کل درصد این پروژه را برای این شخص می‌گیرد، نه فقط این پرداخت.') : null;
        const sync = function () { amountBox.hidden = choice.value !== 'typed'; reasonBox.hidden = x.source === SOURCE.TEAM || choice.value === 'rule'; };
        choice.addEventListener('change', sync);
        sync();
        P.dialog(root, {
            title: 'مبلغ کار ' + name, intro: [P.WORK_TITLE[x.work], x.title, fa(x.day)].filter(Boolean).join('، '), body: [P.field('این کار چطور حساب شود؟', choice), amountBox, reasonBox, percent].filter(Boolean), help: 'sp-amount',
            submitText: 'ذخیره', doneText: 'مبلغ ذخیره شد', done: reload,
            submit: function () {
                const value = choice.value === 'typed' ? P.parse(amount.value) : null;
                if (choice.value === 'typed' && !(value > 0)) throw 'مبلغ را وارد کنید. برای پرداخت نکردن، «بدون دستمزد» را انتخاب کنید.';
                return { url: '/StaffPay/SetAmount', data: { source: x.source, sourceId: x.sourceId, userId: x.userId, amount: value, noPay: choice.value === 'none', reason: reason.value.trim() || null } };
            }
        });
    }

    /* ---------- events ---------- */
    root.addEventListener('click', function (event) {
        const b = event.target.closest('[data-action]');
        if (!b) return;
        const x = state.items[Number(b.dataset.index)];
        if (b.dataset.action === 'person') {
            const id = Number(b.dataset.user);
            if (!state.open.delete(id)) state.open.add(id);
            const next = personRow(state.data.people.find(function (p) { return p.userId === id; }));
            b.closest('.st-pay-person').replaceWith(next);
            next.querySelector('[data-action=person]').focus();
        } else if (b.dataset.action === 'fill') fillDialog(x.item);
        else if (b.dataset.action === 'amount') amountDialog(x.item, x.name);
    });
    byId('spMonth').addEventListener('change', function () { load(this.value); });
    byId('spPrev').addEventListener('click', function () { load(shift(state.data.month, -1)); });
    byId('spNext').addEventListener('click', function () { load(shift(state.data.month, 1)); });
    byId('spRetry').addEventListener('click', function () { load(state.data && state.data.month); });
    byId('spIssuesMore').addEventListener('click', function () { state.allIssues = !state.allIssues; renderIssues(); });
    byId('spExport').addEventListener('click', function () {
        const b = this, month = state.data.month;
        b.disabled = true;
        ajaxAuthCall('POST', '/StaffPay/Export', { month: month }, function (blob) {
            b.disabled = false;
            const url = URL.createObjectURL(blob), a = document.createElement('a');
            a.href = url;
            a.download = 'حقوق-پرسنل-' + month.replace('/', '-') + '.xlsx';
            document.body.append(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        }, function (err) { b.disabled = false; toastr.error(P.errorText(err)); }, true, true);
    });
    /* back from the rates or a project: the browser may show the old copy */
    w.addEventListener('pageshow', function (event) { if (event.persisted) reload(); });

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { load(); }); else load();
})(window);
