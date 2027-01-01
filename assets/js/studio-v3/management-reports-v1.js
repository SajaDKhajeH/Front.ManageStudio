/* ManagementReports.aspx: one page, five sections, one period (GET /Report/{Summary|Finance|Projects|Appointments|Staff}).
   Every figure opens the list behind it (GET /Report/Rows). All sums are computed by the API, never here.
   Whoever has the page sees all of it (owner's decision): do not hide parts of it by role. */
/* help-targets: mr-net mr-attention mr-debtors mr-types mr-projects mr-detail mr-returns mr-overdue mr-halls mr-staff */
(function (w) {
    'use strict';
    const root = document.getElementById('reportsApp'), P = w.StudioPay;
    if (!root || !P) return;
    const byId = function (id) { return document.getElementById(id); };
    const el = P.el, add = P.add, fa = P.fa, number = P.number, chip = P.chip;
    const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
    const SEASONS = ['بهار', 'تابستان', 'پاییز', 'زمستان'];
    const ROUTE = { summary: 'Summary', finance: 'Finance', projects: 'Projects', appointments: 'Appointments', staff: 'Staff' };
    const SECTION = { summary: 1, finance: 2, projects: 3, appointments: 4, staff: 5 };
    /* Studio.Application/Features/Reports/IReportReader.cs, ReportList */
    const LIST = {
        SALES: 1, RECEIPTS: 2, REFUNDS: 3, EXPENSES: 4, DEBTORS: 5, CHEQUES: 6, NEW: 7, FINISHED: 8, ACTIVE: 9, FAILED: 10,
        APPOINTMENTS: 11, REMAINING: 12, CANCELED: 13, CUSTOMERS: 14, OVERDUE: 15, RETURNS: 16, PERSON_WORKS: 17, PERSON_OVERDUE: 18, PERSON_RETURNS: 19, INCOMPLETE: 20
    };
    /* what a row's day and person mean, where it is not plain */
    const DAY = { 5: 'آخرین فاکتور', 6: 'سررسید', 7: 'ثبت', 8: 'ثبت', 9: 'ثبت', 10: 'ثبت', 15: 'تحویل', 18: 'تحویل', 20: 'فاکتور' };
    const BY = { 2: 'ثبت', 3: 'ثبت', 4: 'پرداخت', 11: 'رزرو', 12: 'رزرو', 13: 'لغو', 14: 'ثبت', 15: 'مسئول', 16: 'مسئول', 19: 'مسئول' };
    const LIST_SIZE = 20, PROJECT_SIZE = 10, BAR_ROWS = 8;
    const state = { tab: 'summary', options: null, data: {}, seq: 0, listSeq: 0, list: null, detailSeq: 0, projectPage: 1, onlyIncomplete: false, projectSearch: '', project: null };

    /* ---------- the period ---------- */
    const isLeap = function (y) { return (25 * y + 11) % 33 < 8; };
    const daysIn = function (y, m) { return m <= 6 ? 31 : m < 12 || isLeap(y) ? 30 : 29; };
    const pad = function (n) { return String(n).padStart(2, '0'); };
    const parts = function (day) { return day.split('/').map(Number); };
    function serial(day) {
        const d = parts(day);
        let n = d[2];
        for (let m = 1; m < d[1]; m++) n += daysIn(d[0], m);
        for (let y = 1300; y < d[0]; y++) n += isLeap(y) ? 366 : 365;
        return n;
    }
    const range = function (y, m, months) { return y + '/' + pad(m) + '/01-' + y + '/' + pad(m + months - 1) + '/' + daysIn(y, m + months - 1); };
    function fillPeriods() {
        const now = parts(state.options.today), first = state.options.firstYear, box = byId('rpPeriod');
        const group = function (title, rows) {
            const g = el('optgroup');
            g.label = title;
            rows.forEach(function (r) { g.append(new Option(r[0], r[1])); });
            box.append(g);
        };
        const months = [], seasons = [], years = [];
        for (let i = 0, y = now[0], m = now[1]; i < 24 && y >= first; i++) {
            months.push([MONTHS[m - 1] + ' ' + fa(y), range(y, m, 1)]);
            if (--m === 0) { m = 12; y--; }
        }
        for (let i = 0, y = now[0], s = Math.ceil(now[1] / 3); i < 8 && y >= first; i++) {
            seasons.push([SEASONS[s - 1] + ' ' + fa(y), range(y, s * 3 - 2, 3)]);
            if (--s === 0) { s = 4; y--; }
        }
        for (let y = now[0]; y >= first; y--) years.push(['سال ' + fa(y), range(y, 1, 12)]);
        box.replaceChildren();
        group('ماه', months);
        group('فصل', seasons);
        group('سال', years);
        group('دیگر', [['بازهٔ دلخواه', 'custom']]);
        box.value = months[0][1];
        box.disabled = byId('rpCompare').disabled = false;
    }
    function filter() {
        const value = byId('rpPeriod').value, ends = value === 'custom' ? state.custom : value.split('-');
        if (!ends) return null;
        const q = { from: ends[0], to: ends[1], compare: byId('rpCompare').value };
        if (byId('rpLocation').value) q.locationId = byId('rpLocation').value;
        return q;
    }
    /* "بهمن ۱۴۰۵", "پاییز ۱۴۰۵", "سال ۱۴۰۴", "۱ تا ۹ آذر ۱۴۰۵" or two full dates */
    function periodTitle(from, to) {
        const a = parts(from), b = parts(to), last = b[2] === daysIn(b[0], b[1]);
        if (a[0] === b[0] && a[2] === 1 && last) {
            if (a[1] === b[1]) return MONTHS[a[1] - 1] + ' ' + fa(a[0]);
            if (a[1] % 3 === 1 && b[1] === a[1] + 2) return SEASONS[(a[1] - 1) / 3] + ' ' + fa(a[0]);
            if (a[1] === 1 && b[1] === 12) return 'سال ' + fa(a[0]);
        }
        const day = function (d, year) { return fa(d[2]) + ' ' + MONTHS[d[1] - 1] + (year ? ' ' + fa(d[0]) : ''); };
        if (a[0] === b[0] && a[1] === b[1]) return a[2] === b[2] ? day(a, true) : fa(a[2]) + ' تا ' + day(b, true);
        return day(a, a[0] !== b[0]) + ' تا ' + day(b, true);
    }
    const dayText = function (day) { return day ? fa(day) : ''; };

    /* ---------- loading ---------- */
    function show(section) {
        byId('rpLoading').hidden = section !== 'loading';
        byId('rpError').hidden = section !== 'error';
        byId('rpBody').hidden = section !== 'data';
        byId('rpExport').disabled = section !== 'data';
    }
    function fail(text, retry) {
        byId('rpErrorText').textContent = text || 'گزارش دریافت نشد.';
        state.retry = retry;
        show('error');
    }
    function get(url, params, ok, bad) {
        ajaxGet(url + (params ? '?' + new URLSearchParams(params) : ''), function (res) {
            if (res && res.success) ok(res.data); else bad((res && res.message) || 'گزارش دریافت نشد.');
        }, function (err) {
            bad(err && err.status === 403 ? 'شما به گزارش‌های مدیریتی دسترسی ندارید. مدیر می‌تواند این صفحه را از دسترسی منوها در صفحهٔ پرسنل برای شما باز کند.' : P.errorText(err));
        });
    }
    function start() {
        show('loading');
        get('/Report/Options', null, function (options) {
            state.options = options;
            fillPeriods();
            const box = byId('rpLocation');
            box.replaceChildren(new Option('همهٔ لوکیشن‌ها', ''));
            options.locations.forEach(function (x) { box.append(new Option(x.title, x.id)); });
            byId('rpLocationField').hidden = options.locations.length < 2;
            load();
        }, function (text) { fail(text, start); });
    }
    function reset() { state.data = {}; state.project = null; state.projectPage = 1; state.projectSearch = ''; load(); }
    function load() {
        const tab = state.tab, q = filter(), seq = ++state.seq;
        if (!q) return;
        closeList();
        if (state.data[tab]) { render(); return; }
        show('loading');
        get('/Report/' + ROUTE[tab], q, function (data) {
            if (seq !== state.seq) return;
            state.data[tab] = data;
            render();
        }, function (text) { if (seq === state.seq) fail(text, load); });
    }
    function render() {
        const d = state.data[state.tab], h = d.header, running = h.from <= h.today && h.today < h.to;
        byId('rpPeriodText').textContent = periodTitle(h.from, h.to) + (running ? ' تا امروز' : '') + (h.compareFrom ? '، در مقایسه با ' + periodTitle(h.compareFrom, h.compareTo) : '');
        const body = byId('rpBody');
        body.setAttribute('aria-labelledby', 'rpTab-' + state.tab);
        body.replaceChildren.apply(body, VIEW[state.tab](d).filter(Boolean));
        show('data');
    }

    /* ---------- pieces ---------- */
    const unit = function () { return state.options.currency; };
    const box = function (cls) { return add.apply(null, [el('div', cls)].concat([].slice.call(arguments, 1))); };
    const grid = function (cls, items) { return box.apply(null, ['st-rep-grid ' + cls].concat(items)); };
    /* a customer's name; a link to their file for the manager and the secretary */
    function customer(id, name) { return window.MahyaCustomerProfileLink.node(id, name); }
    function card(o, body) {
        const node = el('section', 'st-card' + (o.cls ? ' ' + o.cls : '')), head = el('div', 'st-card-head'), text = el('div');
        if (o.icon) {
            const tile = el('span', 'st-tile');
            tile.setAttribute('aria-hidden', 'true');
            tile.append(P.icon(o.icon));
            head.append(tile);
        }
        add(text, add(el('h2'), o.title), o.note ? el('p', '', o.note) : null);
        add(head, text, o.side);
        if (o.help) node.dataset.helpTarget = o.help;
        node.append(head);
        body.filter(Boolean).forEach(function (x) { node.append(x); });
        return node;
    }
    /* "۱۲٫۵٪ بیشتر از قبل", or the old figure itself where a percentage would mislead */
    function change(figure, plain) {
        const was = figure.previous, now = figure.value;
        if (was == null) return '';
        if (plain || was <= 0 || now < 0) return 'دورهٔ قبل: ' + (was < 0 ? 'منفی ' : '') + number(Math.abs(was));
        const p = Math.round(Math.abs(now - was) / was * 1000) / 10;
        return p === 0 ? 'برابر با دورهٔ قبل' : number(p) + '٪ ' + (now > was ? 'بیشتر' : 'کمتر') + ' از دورهٔ قبل';
    }
    /* o: { title, value, unit, note, tone, list: {id, key, title}, go, more } */
    function kpi(o) {
        const active = o.list || o.go, node = active ? P.button('st-card st-rep-kpi', '', o.go ? 'go' : 'list') : el('div', 'st-card st-rep-kpi');
        if (o.list) { node.dataset.list = o.list.id; node.dataset.key = o.list.key || ''; node.dataset.title = o.list.title || o.title; }
        if (o.go) node.dataset.tab = o.go;
        if (o.incomplete) node.dataset.incomplete = '1';
        const value = add(el('strong', o.tone ? 'is-' + o.tone : ''), el('b', '', number(o.value)), el('small', '', o.unit));
        return add(node, el('span', 'st-rep-label', o.title), value, el('span', 'st-rep-note', o.note || ''), active ? el('span', 'st-rep-more', o.more || 'دیدن فهرست') : null);
    }
    const percent = function (part, all) { return all > 0 ? number(Math.round(part / all * 100)) + '٪' : ''; };
    /* rows: { key, label, value, count }; a click opens the list of that row */
    function bars(rows, o) {
        if (!rows.length) return el('p', 'st-empty', o.empty || 'در این بازه موردی نیست.');
        const shown = rows.slice(0, BAR_ROWS), rest = rows.slice(BAR_ROWS), total = rows.reduce(function (s, x) { return s + Math.max(0, x.value); }, 0);
        const max = Math.max.apply(null, shown.map(function (x) { return x.value; }).concat(1));
        const host = el('div', 'st-rep-bars');
        shown.forEach(function (x) {
            const row = P.button('st-rep-bar', '', 'list'), fill = el('i', o.tone ? 'is-' + o.tone : '');
            row.dataset.list = o.list;
            row.dataset.key = (o.prefix || '') + x.key;
            row.dataset.title = o.title + ': ' + x.label;
            fill.style.width = Math.max(0, x.value / max * 100) + '%';
            const share = percent(x.value, total);
            add(row, add(el('span', 'st-rep-bar-text'), el('span', '', x.label), add(el('span'), el('b', '', number(x.value)), ' ' + o.unit + (share ? '، ' + share : ''))), add(el('span', 'st-rep-track'), fill));
            host.append(row);
        });
        if (rest.length) host.append(el('p', 'st-rep-note', 'و ' + number(rest.length) + ' مورد دیگر، جمع ' + number(rest.reduce(function (s, x) { return s + x.value; }, 0)) + ' ' + o.unit));
        return host;
    }
    /* heads: [title, class]; a cell is text or a node; phones hide .is-wide columns */
    function table(heads, rows, o) {
        o = o || {};
        const wrap = el('div', 'st-table-wrap' + (o.cls ? ' ' + o.cls : '')), t = el('table'), head = el('tr'), body = el('tbody');
        const cell = function (tag, value, i) {
            const c = el(tag, heads[i][1] || '');
            if (value != null) c.append(value);
            return c;
        };
        heads.forEach(function (h, i) { const c = cell('th', h[0], i); c.scope = 'col'; head.append(c); });
        rows.forEach(function (r) {
            const tr = el('tr', r.cls || '');
            (r.cells || r).forEach(function (v, i) { tr.append(cell('td', v, i)); });
            body.append(tr);
        });
        add(t, add(el('thead'), head), body);
        if (o.foot) { const tr = el('tr'); o.foot.forEach(function (v, i) { tr.append(cell('td', v, i)); }); t.append(add(el('tfoot'), tr)); }
        wrap.append(t);
        if (o.scroll) { wrap.tabIndex = 0; wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', o.scroll); }
        return wrap;
    }
    function listLink(text, list, key, title) { return P.button('st-link st-rep-inline', text, 'list', { list: list, key: key || '', title: title }); }
    function tabLink(text, tab) { return P.button('st-link', text, 'go', { tab: tab }); }
    const two = function (main, sub) { return add(el('span', 'st-rep-two'), add(el('b'), main || '—'), sub ? el('small', '', sub) : null); };
    const signed = function (v) { return add(el('b', 'st-rep-money ' + (v < 0 ? 'is-danger' : 'is-success')), (v < 0 ? 'زیان ' : '') + number(Math.abs(v))); };
    const locationNote = function (text) { return byId('rpLocation').value ? el('p', 'st-rep-hint', text) : null; };

    /* ---------- money, shared by the summary and finance ---------- */
    function moneyKpis(d) {
        const m = d.money, u = unit();
        return grid('is-kpis', [
            kpi({ title: 'فروش', value: m.sales.value, unit: u, note: join([number(m.salesCount) + ' فاکتور', change(m.sales)]), list: { id: LIST.SALES } }),
            kpi({ title: 'دریافتی', value: m.received.value, unit: u, note: change(m.received), list: { id: LIST.RECEIPTS } }),
            kpi({ title: 'عودت', value: m.refunds.value, unit: u, tone: m.refunds.value > 0 ? 'danger' : '', note: join([number(m.refundCount) + ' مورد', change(m.refunds, true)]), list: { id: LIST.REFUNDS } }),
            kpi({ title: 'هزینه', value: m.expenses.value, unit: u, note: change(m.expenses), list: { id: LIST.EXPENSES } })
        ]);
    }
    const join = function (texts) { return texts.filter(Boolean).join('، '); };
    function netCard(d) {
        const m = d.money, node = el('section', 'st-card st-rep-net');
        node.dataset.helpTarget = 'mr-net';
        const item = function (title, value) { return add(el('span'), title + ' ', el('b', '', number(value))); };
        return add(node, box('', el('span', 'st-rep-label', 'ماندهٔ این بازه'), add(el('strong'), (m.net.value < 0 ? 'منفی ' : '') + number(Math.abs(m.net.value)), el('small', '', ' ' + unit())), el('span', 'st-rep-note', change(m.net))),
            box('st-rep-sum', item('دریافتی', m.received.value), item('منهای عودت', m.refunds.value), item('منهای هزینه', m.expenses.value)));
    }
    const moneyHint = function (d) {
        return box('', el('p', 'st-rep-hint', 'فروش از روی تاریخ فاکتور، بعد از تخفیف و بدون مالیات است' + (d.money.tax > 0 ? ' (مالیات این فاکتورها: ' + number(d.money.tax) + ' ' + unit() + ')' : '') + '. دریافتی پولی است که در همین بازه رسیده، حتی اگر فاکتورش قدیمی باشد.'),
            locationNote('با انتخاب لوکیشن فقط مبلغ‌هایی می‌آید که به پروژه یا نوبت همان لوکیشن وصل‌اند؛ هزینهٔ بدون پروژه، مثل اجاره، در آن نیست. بدهی مشتری‌ها همیشه برای همهٔ لوکیشن‌هاست.'));
    };

    /* ---------- the five sections ---------- */
    const VIEW = {
        summary: function (d) {
            return [netCard(d), moneyKpis(d), moneyHint(d),
                grid('is-halves', [
                    card({ title: 'فروش و دریافتی شش ماه', icon: 'chart' }, [monthsChart(d.months)]),
                    card({ title: 'نیاز به توجه', note: 'وضع امروز، جدا از بازهٔ انتخابی', icon: 'alert', help: 'mr-attention' }, [attention(d)])
                ]),
                grid('is-kpis', [
                    kpi({ title: 'سود پروژه‌ها', value: d.profit.value, unit: unit(), tone: d.profit.value < 0 ? 'danger' : 'success', note: 'فاکتور منهای دستمزد، تجهیزات و هزینه‌های همان پروژه‌ها', go: 'projects', more: 'رفتن به پروژه‌ها' }),
                    kpi({ title: 'پروژهٔ تازه', value: d.newProjects.value, unit: 'پروژه', note: number(d.finishedProjects) + ' پروژه هم تمام شد', go: 'projects', more: 'رفتن به پروژه‌ها' }),
                    kpi({ title: 'نوبت انجام‌شده', value: d.appointments.value, unit: 'نوبت', note: number(d.canceled) + ' نوبت لغو شد', go: 'appointments', more: 'رفتن به نوبت‌ها' }),
                    kpi({ title: 'اصلاحیه', value: d.corrections, unit: 'مورد', note: 'از ' + number(d.returns) + ' کار برگشت‌خورده', go: 'projects', more: 'رفتن به پروژه‌ها' })
                ])];
        },
        finance: function (d) {
            const u = unit();
            return [moneyKpis(d), netCard(d), moneyHint(d),
                grid('is-halves', [
                    card({ title: 'دریافتی از چه راهی آمده', icon: 'wallet' }, [bars(d.methods, { unit: u, list: LIST.RECEIPTS, title: 'دریافتی' })]),
                    card({ title: 'هزینه‌ها صرف چه شده', icon: 'receipt' }, [bars(d.expenseTypes, { unit: u, tone: 'warning', list: LIST.EXPENSES, title: 'هزینه' })])
                ]),
                grid('is-halves', [
                    card({ title: 'بدهکاران', note: 'بدهی امروز مشتری‌ها، نه فقط این بازه', icon: 'users', help: 'mr-debtors', side: d.debtorCount > d.debtors.length ? listLink('همهٔ ' + number(d.debtorCount) + ' نفر', LIST.DEBTORS, '', 'بدهکاران') : null },
                        [d.debtors.length ? table([['مشتری'], ['آخرین فاکتور'], ['بدهی (' + u + ')']], d.debtors.map(function (x) { return [two(customer(x.familyId, x.name)), dayText(x.date) || '—', number(x.amount)]; }),
                            { foot: ['جمع همه', '', number(d.debtSum)] }) : el('p', 'st-empty', 'هیچ مشتری بدهکار نیست.')]),
                    card({ title: 'چک‌ها', note: 'روی هر ردیف بزنید تا فهرستش باز شود', icon: 'card' },
                        [table([['وضعیت چک'], ['تعداد'], ['مبلغ (' + u + ')']], d.cheques.map(function (x) {
                            return [x.count ? listLink(x.label, LIST.CHEQUES, x.key, 'چک ' + x.label) : x.label, number(x.count), number(x.sum)];
                        }))])
                ])];
        },
        projects: function (d) {
            return [
                grid('is-kpis', [
                    kpi({ title: 'پروژهٔ تازه', value: d.new.value, unit: 'پروژه', note: change(d.new, true), list: { id: LIST.NEW } }),
                    kpi({ title: 'تمام‌شده', value: d.finished.value, unit: 'پروژه', note: change(d.finished, true), list: { id: LIST.FINISHED, title: 'پروژه‌های تمام‌شده' } }),
                    kpi({ title: 'در جریان', value: d.active, unit: 'پروژه', note: 'همین امروز', list: { id: LIST.ACTIVE, title: 'پروژه‌های در جریان' } }),
                    kpi({ title: 'ناموفق', value: d.failed.value, unit: 'پروژه', tone: d.failed.value ? 'danger' : '', note: change(d.failed, true), list: { id: LIST.FAILED, title: 'پروژه‌های ناموفق' } }),
                    kpi({ title: 'سود پروژه‌ها', value: d.profit.value, unit: unit(), tone: d.profit.value < 0 ? 'danger' : 'success', note: d.incompleteProjects ? number(d.incompleteProjects) + ' پروژه هزینهٔ ناقص دارد' : change(d.profit), list: d.incompleteProjects ? { id: LIST.INCOMPLETE, title: 'پروژه‌های با هزینهٔ ناقص' } : null, more: 'دیدن کمبودها' })
                ]),
                typesCard(d), projectsArea(d),
                grid('is-halves', [returnsCard(d), box('st-rep-stack', overdueCard(d),
                    card({ title: 'دلیل پروژه‌های ناموفق', icon: 'info' }, [bars(d.failReasons, { unit: 'پروژه', tone: 'danger', list: LIST.FAILED, title: 'پروژه‌های ناموفق', empty: 'در این بازه پروژه‌ای ناموفق نشده است.' })]))])];
        },
        appointments: function (d) {
            const hours = function (m) { return Math.round(m / 6) / 10; };
            const hall = function (h) {
                if (!h.workMinutes) return el('span', 'st-rep-note', 'شیفتی ثبت نشده');
                const fill = el('i'), p = Math.round(h.busyMinutes / h.workMinutes * 100);
                fill.style.width = Math.min(100, p) + '%';
                return add(el('span', 'st-rep-fill'), add(el('span', 'st-rep-track'), fill), el('b', '', number(p) + '٪'));
            };
            const all = d.halls.reduce(function (s, h) { return { count: s.count + h.count, busyMinutes: s.busyMinutes + h.busyMinutes, workMinutes: s.workMinutes + h.workMinutes }; }, { count: 0, busyMinutes: 0, workMinutes: 0 });
            const busy = { value: hours(d.busyMinutes.value), previous: d.busyMinutes.previous == null ? null : hours(d.busyMinutes.previous) };
            return [
                grid('is-kpis', [
                    kpi({ title: 'نوبت انجام‌شده', value: d.done.value, unit: 'نوبت', note: change(d.done), list: { id: LIST.APPOINTMENTS, title: 'نوبت‌های انجام‌شده' } }),
                    d.remaining ? kpi({ title: 'باقی‌مانده', value: d.remaining, unit: 'نوبت', note: 'از فردا تا آخر بازه', list: { id: LIST.REMAINING, title: 'نوبت‌های باقی‌مانده' } }) : null,
                    kpi({ title: 'ساعت پر سالن‌ها', value: busy.value, unit: 'ساعت', note: d.workMinutes ? 'از ' + number(hours(d.workMinutes)) + ' ساعت کاری' : change(busy, true) }),
                    kpi({ title: 'لغوشده', value: d.canceled.value, unit: 'نوبت', tone: d.canceled.value ? 'danger' : '', note: join([d.canceled.value ? percent(d.canceled.value, d.all) + ' از همهٔ نوبت‌ها' : '', change(d.canceled, true)]), list: { id: LIST.CANCELED, title: 'نوبت‌های لغوشده' } }),
                    kpi({ title: 'مشتری تازه', value: d.newCustomers.value, unit: 'مشتری', note: change(d.newCustomers, true), list: { id: LIST.CUSTOMERS, title: 'مشتری‌های تازه' } })
                ]),
                card({ title: 'سالن‌ها', note: 'ساعت کاری از شیفت‌هایی می‌آید که برای هر سالن ثبت شده است.', icon: 'calendar', help: 'mr-halls' }, [d.halls.length
                    ? table([['سالن'], ['نوبت'], ['ساعت پر', 'is-wide'], ['ساعت کاری', 'is-wide'], ['پر بودن سالن']], d.halls.map(function (h) {
                        return [h.count ? listLink(h.title, LIST.APPOINTMENTS, h.key, 'نوبت‌های ' + h.title) : h.title, number(h.count), number(hours(h.busyMinutes)), h.workMinutes ? number(hours(h.workMinutes)) : '—', hall(h)];
                    }), { foot: ['جمع', number(all.count), number(hours(all.busyMinutes)), number(hours(all.workMinutes)), hall(all)] })
                    : el('p', 'st-empty', 'تا امروز در این بازه نوبتی نبوده است.')]),
                grid('is-thirds', [
                    card({ title: 'علت لغو' }, [bars(d.cancelCauses, { unit: 'نوبت', tone: 'danger', list: LIST.CANCELED, title: 'نوبت‌های لغوشده', empty: 'در این بازه نوبتی لغو نشده است.' })]),
                    card({ title: 'نوبت از چه راهی گرفته شده' }, [bars(d.methods, { unit: 'نوبت', prefix: 'm', list: LIST.APPOINTMENTS, title: 'نوبت‌ها' })]),
                    card({ title: 'مشتری تازه چطور آشنا شده' }, [bars(d.discovery, { unit: 'مشتری', tone: 'violet', list: LIST.CUSTOMERS, title: 'مشتری‌های تازه' })])
                ])];
        },
        staff: function (d) {
            const work = function (x) {
                return join([x.times ? number(x.times) + ' تایم' : '', x.photos ? number(x.photos) + ' کار عکس' + (x.selectedPhotos ? ' (' + number(x.selectedPhotos) + ' عکس انتخابی)' : '') : '',
                    x.albums ? number(x.albums) + ' آلبوم' : '', x.films ? number(x.films) + ' فیلم' : '', x.appointments ? number(x.appointments) + ' نوبت ثبت‌شده' : '']);
            };
            return [card({ title: 'کار هر نفر', icon: 'users', help: 'mr-staff', note: 'اصلاحیه همیشه به معنی اشتباه پرسنل نیست؛ گاهی نظر مشتری عوض شده است. برای همین فقط تعداد و دلیل نشان داده می‌شود، نه امتیاز.' }, [
                d.people.length ? table([['نام'], ['کار انجام‌شده'], ['عقب‌افتاده'], ['برگشت‌خورده']], d.people.map(function (x) {
                    const done = work(x);
                    return [two(x.name, x.roles.join('، ')), done ? listLink(done, LIST.PERSON_WORKS, x.userId, 'کارهای ' + x.name) : '—',
                        x.overdue ? listLink(number(x.overdue) + ' کار', LIST.PERSON_OVERDUE, x.userId, 'کارهای عقب‌افتادهٔ ' + x.name) : '—',
                        x.returns ? listLink(number(x.returns) + ' بار' + (x.corrections ? '، ' + number(x.corrections) + ' اصلاحیه' : ''), LIST.PERSON_RETURNS, x.userId, 'کارهای برگشت‌خوردهٔ ' + x.name) : '—'];
                }), { cls: 'st-rep-people' }) : el('p', 'st-empty', 'در این بازه کاری برای پرسنل ثبت نشده است.')]),
                add(el('p', 'st-rep-hint'), 'کار عقب‌افتاده وضع امروز است. ' + (d.unassigned ? number(d.unassigned) + ' کار عقب‌افتاده هم مسئول ندارد. ' : '') + 'نوبتی که خود مشتری از وب‌سایت گرفته، به نام کسی حساب نمی‌شود. برگشت‌ها از ' + dayText(d.returnsSince) + ' ثبت می‌شوند.',
                    d.unassigned ? listLink('دیدن کارهای بدون مسئول', LIST.PERSON_OVERDUE, '0', 'کارهای عقب‌افتادهٔ بدون مسئول') : null)];
        }
    };

    function monthsChart(months) {
        const max = Math.max.apply(null, months.map(function (m) { return Math.max(m.sales, m.received); }).concat(1));
        const divisor = max >= 1e6 ? 1e6 : 1, digits = max / divisor < 10 ? 10 : 1, short = function (v) { return number(Math.round(v / divisor * digits) / digits); };
        const key = function (cls, text) { return add(el('span'), el('i', cls), text); };
        const bar = function (v, cls) { const b = el('i', cls); b.style.height = Math.max(0, v / max * 100) + '%'; return add(el('span', 'st-rep-column'), el('small', '', v ? short(v) : ''), b); };
        const chart = el('div', 'st-rep-chart');
        months.forEach(function (m) {
            const name = MONTHS[Number(m.month.slice(5)) - 1], node = add(el('div', 'st-rep-month'), add(el('div'), bar(m.sales, 'is-sales'), bar(m.received, 'is-received')), el('span', '', name));
            node.setAttribute('role', 'img');
            node.setAttribute('aria-label', name + ' ' + fa(m.month.slice(0, 4)) + '، فروش ' + number(m.sales) + '، دریافتی ' + number(m.received));
            node.title = node.getAttribute('aria-label');
            chart.append(node);
        });
        return box('', box('st-rep-legend', key('is-sales', 'فروش'), key('is-received', 'دریافتی'), el('span', '', (divisor > 1 ? 'میلیون ' : '') + unit())), chart);
    }
    function attention(d) {
        const rows = [], works = d.overdueWorks.reduce(function (s, x) { return s + x.count; }, 0);
        const row = function (count, tone, title, text, list, go) {
            const b = P.button('st-rep-todo', '', go ? 'go' : 'list', go || { list: list, key: '', title: title });
            rows.push(add(b, el('b', 'is-' + tone, number(count)), two(title, text)));
            return b;
        };
        if (works) row(works, 'danger', 'کار از تاریخ تحویل گذشته', d.overdueWorks.map(function (x) { return number(x.count) + ' ' + x.label; }).join('، '), LIST.OVERDUE);
        if (d.debtorCount) row(d.debtorCount, 'warning', 'مشتری بدهکار', 'جمع بدهی ' + number(d.debtSum) + ' ' + unit(), LIST.DEBTORS);
        if (d.overdueChequeCount) row(d.overdueChequeCount, 'danger', 'چک سررسیدگذشته', number(d.overdueChequeSum) + ' ' + unit(), LIST.CHEQUES).dataset.key = 'late';
        if (d.incompleteProjects) row(d.incompleteProjects, 'warning', 'پروژهٔ این بازه با هزینهٔ ناقص', 'سودشان بیشتر از واقعیت دیده می‌شود', 0, { tab: 'projects', incomplete: '1' });
        return rows.length ? box.apply(null, ['st-rep-stack is-tight'].concat(rows)) : el('p', 'st-empty', 'امروز چیزی عقب نمانده است.');
    }

    /* ---------- profit ---------- */
    function typesCard(d) {
        const u = unit(), row = function (t) { return [two(t.title), signed(t.profit), percent(t.profit, t.invoiced) || '—', number(t.count), number(t.invoiced), number(t.wages), number(t.equipment), number(t.expenses)]; };
        const notes = ['هر پروژه در بازهٔ اولین فاکتورش حساب می‌شود، با همهٔ فاکتورها و هزینه‌هایش. فاکتور بعد از تخفیف و بدون مالیات است. اجاره و حقوق ثابت در این سود نیست، چون مال یک پروژهٔ خاص نیستند.'];
        if (!d.wagesFrom) notes.push('دستمزد فقط همان است که در تیم هر پروژه نوشته شده؛ برای این‌که دستمزد طراحی و تدوین هم حساب شود، «نرخ‌های حقوق» را پر کنید.');
        else if (d.header.from < d.wagesFrom) notes.push('نرخ‌های حقوق از ' + dayText(d.wagesFrom) + ' حساب شده‌اند؛ برای کارهای قبل از آن فقط مبلغ نوشته‌شده در پروژه هست.');
        if (d.withoutProject) notes.push(number(d.withoutProject) + ' فاکتور این بازه پروژه ندارد و فقط در فروش آمده است.');
        const body = d.types.length ? table([['نوع پروژه'], ['سود (' + u + ')'], ['از فاکتور'], ['تعداد'], ['فاکتور'], ['دستمزد پرسنل'], ['تجهیزات'], ['هزینهٔ پروژه']], d.types.map(row), { foot: row(d.total), cls: 'st-rep-wide', scroll: 'سود به تفکیک نوع پروژه' })
            : el('p', 'st-empty', 'در این بازه برای پروژه‌ای فاکتور صادر نشده است.');
        return card({ title: 'سود به تفکیک نوع پروژه', note: notes.join(' '), icon: 'pie', help: 'mr-types' }, [body]);
    }
    function projectsArea(d) {
        if (!d.projects.length) return null;
        const host = el('div', 'st-rep-split'), left = el('div'), side = el('div');
        left.id = 'rpProjects';
        side.id = 'rpDetail';
        add(host, left, side);
        renderProjects(d, left);
        /* the side card explains the first project at once, except on phones, where it would push the page down */
        if (w.matchMedia('(min-width: 992px)').matches) setTimeout(function () { if (!state.project && side.isConnected) openProject(visible(d)[0], true); else if (state.project) openProject(state.project, true); }, 0);
        return host;
    }
    function visible(d) {
        const text = state.projectSearch;
        return d.projects.filter(function (p) { return (!state.onlyIncomplete || !p.complete) && (!text || [p.customer, p.code, p.type].some(function (v) { return String(v || '').includes(text); })); });
    }
    function renderProjects(d, host) {
        host = host || byId('rpProjects');
        const rows = visible(d), pages = Math.max(1, Math.ceil(rows.length / PROJECT_SIZE)), u = unit();
        state.projectPage = Math.min(state.projectPage, pages);
        const page = rows.slice((state.projectPage - 1) * PROJECT_SIZE, state.projectPage * PROJECT_SIZE);
        let node = host.querySelector('section');
        if (!node) {
            const search = el('input', 'form-control'), only = el('input'), label = el('label', 'st-switch-field');
            search.type = 'search';
            search.placeholder = 'نام مشتری یا کد پروژه';
            search.setAttribute('aria-label', 'جستجو در پروژه‌ها');
            search.value = state.projectSearch;
            search.addEventListener('input', function () { state.projectSearch = P.latin(search.value.trim()); state.projectPage = 1; renderProjects(d); });
            only.type = 'checkbox';
            only.id = 'rpIncomplete';
            only.setAttribute('role', 'switch');
            only.checked = state.onlyIncomplete;
            only.addEventListener('change', function () { state.onlyIncomplete = only.checked; state.projectPage = 1; renderProjects(d); });
            node = card({ title: 'سود هر پروژه', note: 'روی هر پروژه بزنید تا حسابش باز شود.', icon: 'folder', help: 'mr-projects' }, [box('st-rep-tools', search, add(label, el('span', '', 'فقط هزینهٔ ناقص'), only)), el('div')]);
            host.append(node);
        }
        const list = rows.length ? table([['پروژه'], ['سود (' + u + ')'], ['وضعیت هزینه'], ['فاکتور', 'is-wide'], ['هزینه‌ها', 'is-wide']], page.map(function (p) {
            const b = P.button('st-rep-name', '', 'project', { id: p.id });
            b.append(two(p.customer, join([p.type, p.code ? 'کد ' + fa(p.code) : '', dayText(p.date)])));
            b.setAttribute('aria-pressed', !!state.project && state.project.id === p.id);
            return { cls: state.project && state.project.id === p.id ? 'is-current' : '', cells: [b, signed(p.profit), chip(p.complete ? 'کامل' : 'ناقص', p.complete ? 'success' : 'warning'), number(p.invoiced), number(p.costs)] };
        })) : el('p', 'st-empty', 'پروژه‌ای با این شرط پیدا نشد.');
        node.lastElementChild.replaceWith(add(el('div'), list, rows.length > PROJECT_SIZE ? pager(state.projectPage, pages, rows.length, 'projects-page') : null));
    }
    function pager(page, pages, total, action) {
        const prev = P.button('st-btn is-small', 'قبلی', action, { page: page - 1 }), next = P.button('st-btn is-small', 'بعدی', action, { page: page + 1 });
        prev.disabled = page <= 1;
        next.disabled = page >= pages;
        return box('st-paging', prev, el('span', '', 'صفحهٔ ' + number(page) + ' از ' + number(pages) + '، ' + number(total) + ' مورد'), next);
    }
    function openProject(p, quiet) {
        const host = byId('rpDetail'), seq = ++state.detailSeq;
        if (!host || !p) return;
        state.project = p;
        renderProjects(state.data.projects);
        host.replaceChildren(card({ title: p.customer, note: 'سود چطور حساب شد' }, [add(el('p', 'st-empty'), 'در حال دریافت…')]));
        const reveal = function () { if (!quiet) host.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
        reveal();
        get('/Report/ProjectProfit', { id: p.id }, function (d) {
            if (seq !== state.detailSeq || !host.isConnected) return;
            const line = function (x) {
                return add(el('li'), add(el('span', 'st-rep-two'), add(el('b'), x.title, x.expected ? ' ' : '', x.expected ? chip('قطعی نشده', 'neutral') : ''), el('small', '', fa(x.detail || ''))), el('b', 'st-rep-money', number(x.amount)));
            };
            const list = add(el('ul', 'st-rep-lines'), add(el('li', 'is-first'), el('b', '', 'فاکتور مشتری'), el('b', 'st-rep-money', number(d.invoiced))));
            d.lines.forEach(function (x) { list.append(line(x)); });
            const missing = d.missing.length ? add(el('div', 'st-rep-missing'), el('b', '', 'این سود کامل نیست.'), (function () { const ul = el('ul'); d.missing.forEach(function (t) { ul.append(el('li', '', t)); }); return ul; })()) : null;
            const total = add(el('p', 'st-rep-total ' + (d.profit < 0 ? 'is-danger' : 'is-success')), el('b', '', d.profit < 0 ? 'زیان پروژه' : 'سود پروژه'), el('b', '', number(Math.abs(d.profit)) + ' ' + d.currency));
            host.replaceChildren(card({ title: customer(d.familyId, d.customer), note: 'سود چطور حساب شد', help: 'mr-detail' }, [list, missing, total, P.link('st-btn is-small', 'باز کردن پروژه', 'AddEditProject.aspx?id=' + encodeURIComponent(d.id))]));
            reveal();
        }, function (text) {
            if (seq === state.detailSeq && host.isConnected) host.replaceChildren(card({ title: p.customer }, [box('st-empty', el('p', '', text), P.button('st-btn', 'تلاش دوباره', 'project', { id: p.id }))]));
        });
    }

    /* ---------- returns and late work ---------- */
    function returnsCard(d) {
        const sum = function (key) { return d.returns.reduce(function (s, x) { return s + x[key]; }, 0); };
        const recent = el('ul', 'st-rep-lines');
        d.recentReturns.forEach(function (x) { recent.append(add(el('li'), add(el('span', 'st-rep-two'), add(el('b'), customer(x.familyId, x.name), ' ', chip(x.flag ? 'اصلاحیه' : 'برگشت', x.flag ? 'warning' : 'neutral')), el('small', '', join([fa(x.detail), x.person, dayText(x.date)]))))); });
        const total = sum('returns');
        return card({ title: 'برگشت‌ها و اصلاحیه‌ها', note: 'از ' + dayText(d.returnsSince) + ' ثبت می‌شود', icon: 'refresh', help: 'mr-returns', side: total > d.recentReturns.length ? listLink('همهٔ ' + number(total) + ' مورد', LIST.RETURNS, '', 'برگشت‌ها و اصلاحیه‌ها') : null }, [
            table([['کار'], ['برگشت'], ['از آن‌ها اصلاحیه']], d.returns.map(function (x) { return [x.returns ? listLink(x.label, LIST.RETURNS, x.key, 'برگشت‌های ' + x.label) : x.label, number(x.returns), number(x.corrections)]; }), { foot: ['جمع', number(total), number(sum('corrections'))] }),
            d.recentReturns.length ? recent : null]);
    }
    function overdueCard(d) {
        const today = serial(d.header.today);
        return card({ title: 'کارهای عقب‌افتاده', note: d.overdueCount ? number(d.overdueCount) + ' کار تا امروز از تاریخ تحویل گذشته' : '', icon: 'clock', help: 'mr-overdue', side: d.overdueCount > d.overdue.length ? listLink('دیدن همه', LIST.OVERDUE, '', 'کارهای عقب‌افتاده') : null }, [
            d.overdue.length ? table([['کار'], ['مسئول'], ['تأخیر']], d.overdue.map(function (x) {
                const late = today - serial(x.date);
                return [two(customer(x.familyId, x.name), fa(x.detail)), x.person || '—', chip(number(late) + ' روز', late > 7 ? 'danger' : 'warning')];
            })) : el('p', 'st-empty', 'کار عقب‌افتاده‌ای نیست.')]);
    }

    /* ---------- the list behind a figure ---------- */
    function closeList() {
        state.listSeq++;
        if (state.list) { state.list.node.remove(); state.list = null; }
    }
    function openList(source) {
        const data = source.dataset, slot = source.closest('#rpBody > *');
        closeList();
        const node = el('section', 'st-card st-rep-list'), title = el('h2', '', data.title), note = el('p'), search = el('input', 'form-control'), body = el('div');
        title.tabIndex = -1;
        note.setAttribute('aria-live', 'polite');
        search.type = 'search';
        search.placeholder = 'جستجو در این فهرست';
        search.setAttribute('aria-label', 'جستجو در این فهرست');
        const list = state.list = { node: node, body: body, note: note, source: source, id: Number(data.list), key: data.key, page: 1, search: '' };
        let timer = 0;
        search.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { if (state.list === list) { list.search = search.value.trim(); list.page = 1; loadList(); } }, 350); });
        add(node, box('st-card-head', box('', title, note), search, P.button('st-btn', 'بستن', 'close-list')), body);
        slot.after(node);
        loadList();
        title.focus({ preventScroll: true });
        node.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function loadList() {
        const list = state.list, seq = ++state.listSeq, q = Object.assign(filter(), { list: list.id, page: list.page, pageSize: LIST_SIZE });
        if (list.key) q.key = list.key;
        if (list.search) q.search = list.search;
        list.node.setAttribute('aria-busy', 'true');
        if (!list.body.firstChild) list.body.append(el('p', 'st-empty', 'در حال دریافت…'));
        get('/Report/Rows', q, function (d) {
            if (seq !== state.listSeq) return;
            list.node.removeAttribute('aria-busy');
            list.note.textContent = number(d.total) + ' مورد' + (d.sum ? '، جمع ' + number(d.sum) + ' ' + unit() : '');
            const rows = el('ul', 'st-rep-rows');
            d.items.forEach(function (x) {
                const right = box('st-rep-row-end', x.amount == null ? null : el('b', 'st-rep-money', number(x.amount)), x.projectId ? P.link('st-link', 'پروژه', 'AddEditProject.aspx?id=' + encodeURIComponent(x.projectId)) : null);
                if (x.projectId) right.lastChild.setAttribute('aria-label', 'باز کردن پروژهٔ ' + (x.name || ''));
                const flag = x.flag && (list.id === LIST.RETURNS || list.id === LIST.PERSON_RETURNS) ? chip('اصلاحیه', 'warning') : null;
                const day = x.date ? (DAY[list.id] ? DAY[list.id] + ' ' : '') + fa(x.date) : '', who = x.person ? (BY[list.id] ? BY[list.id] + ': ' : '') + x.person : '';
                rows.append(add(el('li'), add(el('span', 'st-rep-two'), add(el('b'), x.familyId ? customer(x.familyId, x.name || '—') : x.name || '—', flag ? ' ' : '', flag || ''), el('small', '', fa(x.detail || '')), el('small', '', join([day, who]))), right));
            });
            const pages = Math.max(1, Math.ceil(d.total / LIST_SIZE));
            list.body.replaceChildren(d.items.length ? rows : el('p', 'st-empty', list.search ? 'چیزی با این جستجو پیدا نشد.' : 'در این بازه موردی نیست.'));
            if (pages > 1) list.body.append(pager(list.page, pages, d.total, 'list-page'));
        }, function (text) {
            if (seq !== state.listSeq) return;
            list.node.removeAttribute('aria-busy');
            list.body.replaceChildren(box('st-empty', el('p', '', text), P.button('st-btn', 'تلاش دوباره', 'list-retry')));
        });
    }

    /* ---------- events ---------- */
    function openTab(tab, keepFocus) {
        if (!ROUTE[tab]) return;
        state.tab = tab;
        root.querySelectorAll('[role=tab]').forEach(function (b) { const on = b.dataset.tab === tab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && keepFocus) b.focus(); });
        history.replaceState(null, '', tab === 'summary' ? location.pathname + location.search : '#' + tab);
        if (state.options) load();
    }
    byId('rpTabs').addEventListener('click', function (e) { const b = e.target.closest('[data-tab]'); if (b) openTab(b.dataset.tab); });
    byId('rpTabs').addEventListener('keydown', function (e) {
        const step = { ArrowLeft: 1, ArrowRight: -1 }[e.key], tabs = Object.keys(ROUTE);
        if (!step) return;
        e.preventDefault();
        openTab(tabs[(tabs.indexOf(state.tab) + step + tabs.length) % tabs.length], true);
    });
    byId('rpBody').addEventListener('click', function (e) {
        const b = e.target.closest('[data-action]');
        if (!b) return;
        switch (b.dataset.action) {
            case 'list': openList(b); break;
            case 'close-list': { const from = state.list.source; closeList(); if (from.isConnected) from.focus(); break; }
            case 'list-page': state.list.page = Number(b.dataset.page); loadList(); break;
            case 'list-retry': loadList(); break;
            case 'go':
                state.onlyIncomplete = !!b.dataset.incomplete;
                state.projectPage = 1;
                openTab(b.dataset.tab);
                byId('rpTabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
                break;
            case 'project': openProject(state.data.projects.projects.find(function (p) { return String(p.id) === b.dataset.id; })); break;
            case 'projects-page': state.projectPage = Number(b.dataset.page); renderProjects(state.data.projects); break;
        }
    });
    byId('rpPeriod').addEventListener('change', function () {
        const custom = this.value === 'custom';
        byId('rpCustom').hidden = !custom;
        if (!custom) { state.custom = null; reset(); return; }
        const old = state.data[state.tab];
        if (old && !byId('rpFrom').value) { byId('rpFrom').value = fa(old.header.from); byId('rpTo').value = fa(old.header.to); }
        byId('rpFrom').focus();
    });
    byId('rpCustom').addEventListener('submit', function (e) {
        e.preventDefault();
        const day = function (id) {
            const m = /^(1[34]\d\d)\/(\d{1,2})\/(\d{1,2})$/.exec(P.latin(byId(id).value).trim()), d = m && [Number(m[1]), Number(m[2]), Number(m[3])];
            return d && d[1] >= 1 && d[1] <= 12 && d[2] >= 1 && d[2] <= daysIn(d[0], d[1]) ? d[0] + '/' + pad(d[1]) + '/' + pad(d[2]) : null;
        };
        const from = day('rpFrom'), to = day('rpTo');
        if (!from || !to) { toastr.warning('تاریخ شروع و پایان را درست وارد کنید، مثل ۱۴۰۵/۰۸/۰۱'); byId(from ? 'rpTo' : 'rpFrom').focus(); return; }
        if (from > to) { toastr.warning('پایان بازه نباید قبل از شروع آن باشد'); byId('rpTo').focus(); return; }
        if (serial(to) - serial(from) >= 1100) { toastr.warning('بازهٔ گزارش حداکثر سه سال است'); return; }
        state.custom = [from, to];
        reset();
    });
    byId('rpCompare').addEventListener('change', reset);
    byId('rpLocation').addEventListener('change', reset);
    byId('rpRetry').addEventListener('click', function () { (state.retry || load)(); });
    byId('rpExport').addEventListener('click', function () {
        const b = this, q = Object.assign(filter(), { section: SECTION[state.tab] }), name = root.querySelector('[role=tab][aria-selected=true]').textContent.trim();
        b.disabled = true;
        b.textContent = 'در حال ساخت فایل…';
        const done = function () { b.disabled = false; b.textContent = 'خروجی اکسل'; };
        ajaxAuthCall('GET', '/Report/Export?' + new URLSearchParams(q), null, function (blob) {
            done();
            const url = URL.createObjectURL(blob), a = document.createElement('a');
            a.href = url;
            a.download = 'گزارش-' + name + '-' + q.from.replace(/\//g, '-') + '-تا-' + q.to.replace(/\//g, '-') + '.xlsx';
            document.body.append(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        }, function (err) { done(); toastr.error(P.errorText(err)); }, true, true);
    });

    function init() {
        if (w.jQuery && w.jQuery.fn.persianDatepicker) w.jQuery('#rpFrom, #rpTo').persianDatepicker({ format: 'YYYY/MM/DD', initialValue: false, autoClose: true, calendar: { persian: { locale: 'fa' } } });
        const wanted = location.hash.slice(1);
        openTab(ROUTE[wanted] ? wanted : 'summary');
        start();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(window);
