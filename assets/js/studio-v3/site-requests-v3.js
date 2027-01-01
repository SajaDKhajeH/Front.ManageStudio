/* Booking-website requests inbox (SiteRequests.aspx) — GET /SiteRequests/List|Get|Receipt, POST Approve|Reject|Resolve.
   Layout and look follow SiteSettings.aspx (site-settings-v3.js): header card, side menu (here: the views), one card with
   «what to do here» steps, and a detail panel per request.
   Guidance: everything that has to come from another page of the panel (pay types and cash/bank accounts from «اطلاعات پایه»,
   moving an appointment in «مدیریت نوبت‌دهی», fixing a customer in «مدیریت مشتریان», bank accounts and SMS in «تنظیمات وب‌سایت»)
   gets a box that says what is missing, a button that opens that page, and a «راهنمای آن صفحه» button that opens the page with its
   tutorial at the right section (StudioHelp ?help=<section>). This page's own tutorial: StudioHelp, page key "siterequests".
   State lives in the URL hash (#<view> or #<view>/<id>), so the browser's back button returns to the open request.
   API only through ajaxGet/ajaxPost/ajaxAuthCall (MasPage.Master). Every API string goes in through textContent, never innerHTML:
   a customer can type anything as a name. The server checks access again on every call; this page only shows what it allows.
   help-targets: sr-status sr-views sr-guide sr-list sr-approve sr-reject sr-resolve */
(function () {
    'use strict';
    const root = document.getElementById('siteRequestsApp');
    if (!root) return;
    const BASE = root.dataset.base || '/';
    const PAGE_SIZE = 20;

    // ---- other pages of the panel this one depends on ----
    // help = the section key of that page's tutorial (tools/help/author/<page>.js); hash = the page's own section anchor.
    const PAGES = {
        basic: { href: 'BasicData.aspx', label: 'اطلاعات پایه', help: 'how' },
        dashboard: { href: 'Dashboard.aspx', label: 'مدیریت نوبت‌دهی', help: 'actions' },
        family: { href: 'Family.aspx', label: 'مدیریت مشتریان', help: 'filters' },
        settings: { href: 'SiteSettings.aspx', label: 'تنظیمات وب‌سایت', adminOnly: true }
    };

    const ICONS = {
        inbox: 'M4 13l2-8h12l2 8M4 13v6h16v-6M4 13h5l1 2h4l1-2h5',
        clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2',
        check: 'M5 12l5 5L20 7',
        ban: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M5.6 5.6l12.8 12.8',
        list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
        receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3',
        alert: 'M12 4l9 16H3zM12 10v4M12 17h.01',
        calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
        user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0',
        phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
        copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
        refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
        x: 'M6 6l12 12M18 6L6 18',
        globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
        help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01',
        arrow: 'M14 5l-7 7 7 7',
        info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v6M12 7.5h.01',
        image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01'
    };
    function icon(name) {
        const ns = 'http://www.w3.org/2000/svg';
        const s = document.createElementNS(ns, 'svg');
        s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor');
        s.setAttribute('stroke-width', '1.8'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true');
        const p = document.createElementNS(ns, 'path'); p.setAttribute('d', ICONS[name] || ICONS.info); s.appendChild(p);
        return s;
    }

    // ---- views (side menu) ----
    const VIEWS = [
        {
            key: 'unreviewed', label: 'بررسی‌نشده', icon: 'inbox', help: 'review',
            sub: 'رسیدهای منتظر تأیید و نوبت‌هایی که باید جابه‌جا شوند',
            guide: [
                'روی هر درخواست بزنید تا رسید واریز و مشخصات مشتری را ببینید.',
                'مبلغ و حساب مقصد رسید را با مبلغ بیعانه و حساب‌های بانکی آتلیه مقایسه کنید.',
                'اگر درست بود «تأیید رسید و ثبت بیعانه» و اگر نه «رد رسید و لغو نوبت» را بزنید.',
                'درخواست قرمز («زمان باید عوض شود») یعنی مشتری پرداخت کرده ولی زمانش پر شده؛ نوبت را در «مدیریت نوبت‌دهی» جابه‌جا و بعد درخواست را ببندید.'
            ],
            empty: { title: 'درخواستی برای بررسی نیست', hint: 'رسیدهای تازهٔ مشتریان اینجا می‌آیند و تعدادشان کنار منوی «درخواست‌های وب‌سایت» هم دیده می‌شود.' }
        },
        {
            key: 'payment', label: 'در انتظار پرداخت', icon: 'clock', help: 'payment',
            sub: 'مشتری به درگاه رفته و هنوز پرداخت را تمام نکرده',
            guide: [
                'کاری لازم نیست؛ با پرداخت موفق، نوبت خودکار قطعی می‌شود و به «تأییدشده» می‌رود.',
                'اگر مهلت نگه‌داشتن زمان تمام شود، درخواست منقضی و زمان دوباره آزاد می‌شود. این مهلت در «تنظیمات وب‌سایت ← پرداخت و زمان‌بندی» تعیین می‌شود.'
            ],
            link: { page: 'settings', hash: 'payment', text: 'تنظیم مهلت پرداخت' },
            empty: { title: 'پرداخت نیمه‌کاره‌ای نیست', hint: 'مشتریانی که به درگاه رفته‌اند و هنوز برنگشته‌اند اینجا دیده می‌شوند.' }
        },
        {
            key: 'confirmed', label: 'تأییدشده', icon: 'check', help: 'confirmed',
            sub: 'نوبت‌های قطعی‌شده با بیعانهٔ ثبت‌شده',
            guide: [
                'این نوبت‌ها در تقویم «مدیریت نوبت‌دهی» ثبت شده‌اند و بیعانه‌شان در پرداخت‌های مشتری آمده است.',
                'برای ویرایش، جابه‌جایی یا ثبت پروژه، نوبت را در «مدیریت نوبت‌دهی» باز کنید.'
            ],
            link: { page: 'dashboard' },
            empty: { title: 'هنوز نوبت تأییدشده‌ای نیست', hint: 'درخواست‌هایی که تأیید کنید یا با درگاه پرداخت شوند اینجا می‌آیند.' }
        },
        {
            key: 'closed', label: 'رد یا منقضی', icon: 'ban', help: 'closed',
            sub: 'رسیدهای ردشده و پرداخت‌های تمام‌نشده',
            guide: [
                'زمان این نوبت‌ها آزاد شده و مشتری می‌تواند دوباره رزرو کند.',
                'نوبت‌های لغوشده در «مدیریت نوبت‌دهی ← نوبت‌های کنسل‌شده» هم دیده می‌شوند.'
            ],
            link: { page: 'dashboard', help: 'views', text: 'دیدن نوبت‌های کنسل‌شده' },
            empty: { title: 'درخواست ردشده یا منقضی‌ای نیست', hint: '' }
        },
        {
            key: 'all', label: 'همه', icon: 'list', help: 'views',
            sub: 'همهٔ درخواست‌های وب‌سایت، تازه‌ترین بالا',
            guide: ['رنگ نوار کنار هر درخواست وضعیتش را نشان می‌دهد: زرد منتظر بررسی، قرمز نیاز به جابه‌جایی، آبی در انتظار پرداخت، سبز تأییدشده و خاکستری بسته.'],
            empty: { title: 'هنوز درخواستی از وب‌سایت نرسیده', hint: 'اگر وب‌سایت نوبت‌دهی هنوز فعال نیست، از «تنظیمات وب‌سایت» آن را راه‌اندازی کنید.', link: { page: 'settings', hash: 'setup', text: 'راه‌اندازی وب‌سایت' } }
        }
    ];
    const VIEW = {}; VIEWS.forEach((v) => { VIEW[v.key] = v; });

    // tone: ok | warn | bad | info | off — the same names as the chips and row borders in the CSS
    const STATUS = {
        review: { label: 'منتظر بررسی رسید', tone: 'warn', icon: 'receipt', action: 'بررسی رسید', help: 'review', todo: 'رسید واریز را با مبلغ بیعانه و حساب‌های آتلیه مقایسه کنید و تأیید یا رد کنید.' },
        reschedule: { label: 'پرداخت شده، زمان باید عوض شود', tone: 'bad', icon: 'alert', action: 'جابه‌جایی نوبت', help: 'reschedule', todo: 'مشتری پرداخت کرده اما زمان انتخابی دیگر آزاد نبود. با مشتری هماهنگ کنید، نوبت را جابه‌جا کنید و درخواست را ببندید.' },
        payment: { label: 'در انتظار پرداخت آنلاین', tone: 'info', icon: 'clock', action: 'مشاهده', help: 'payment', todo: 'مشتری هنوز پرداخت درگاه را تمام نکرده؛ کاری لازم نیست.' },
        confirmed: { label: 'تأییدشده', tone: 'ok', icon: 'check', action: 'مشاهده', help: 'confirmed', todo: 'نوبت قطعی است و در تقویم «مدیریت نوبت‌دهی» ثبت شده.' },
        rejected: { label: 'ردشده', tone: 'off', icon: 'ban', action: 'مشاهده', help: 'closed', todo: 'رسید رد و نوبت لغو شده است.' },
        expired: { label: 'منقضی', tone: 'off', icon: 'clock', action: 'مشاهده', help: 'closed', todo: 'مهلت پرداخت تمام شد و زمان آزاد شد.' },
        other: { label: 'نامشخص', tone: 'off', icon: 'info', action: 'مشاهده', help: 'views', todo: '' }
    };
    const METHOD = { receipt: 'رسید کارت‌به‌کارت', gateway: 'درگاه آنلاین', none: 'بدون پرداخت' };
    const GENDER = { male: 'آقا / پسر', female: 'خانم / دختر' };

    // ---- helpers ----
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
    const toFa = (v) => (typeof convertEnglishToPersianNumbers === 'function' ? convertEnglishToPersianNumbers(v == null ? '' : v) : String(v == null ? '' : v));
    const toEn = (v) => (typeof convertPersianToEnglishNumbers === 'function' ? convertPersianToEnglishNumbers(String(v == null ? '' : v)) : String(v == null ? '' : v));
    const notify = (kind, text) => { if (window.toastr && window.toastr[kind]) window.toastr[kind](text); };
    const money = (n) => toFa(Number(n || 0).toLocaleString('en-US')) + ' ' + (state.isToman ? 'تومان' : 'ریال');
    const errorText = (err, fallback) => (typeof getApiErrorMessage === 'function' && getApiErrorMessage(err)) || fallback;
    const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let uid = 0;

    function loginRole() {
        try {
            let raw = typeof getLocalStorage === 'function' ? getLocalStorage('login') : null;
            if (raw == null) { const s = window.localStorage.getItem('login'); const o = s ? JSON.parse(s) : null; raw = o && o.data !== undefined ? o.data : o; }
            const d = typeof raw === 'string' ? JSON.parse(raw) : raw;
            return (d && d.role) || '';
        } catch (_) { return ''; }
    }
    // Cosmetic only (the API decides): SiteSettings.aspx is shown in the menu for Admin only, so only Admin gets a button to it.
    const isAdmin = loginRole() === 'Admin';

    const state = { view: 'unreviewed', items: [], page: 0, hasNext: false, unreviewed: null, seq: 0, detailSeq: 0, isToman: false, detail: null, receiptUrl: null, sampleUrl: null, opener: null, loadedAt: null };

    // A public request code (e.g. K7Q2M): Latin, kept exactly as sent, isolated LTR inside Persian text.
    function codeTag(code) { const b = el('bdi', 'sr-code', code == null ? '' : String(code)); b.dir = 'ltr'; return b; }
    function chip(text, tone, plain) {
        return el('span', 'sr-chip' + (tone && tone !== 'info' ? ' is-' + tone : '') + (plain ? ' is-plain' : ''), text);
    }
    function button(text, cls, iconName) {
        const b = el('button', 'sr-btn' + (cls ? ' ' + cls : '')); b.type = 'button';
        if (iconName) b.appendChild(icon(iconName));
        b.appendChild(document.createTextNode(text));
        return b;
    }
    function openHelp(section, opener) {
        if (window.StudioHelp && typeof window.StudioHelp.open === 'function') window.StudioHelp.open(section, opener);
        else notify('warning', 'راهنما هنوز بارگذاری نشده است؛ چند لحظه بعد دوباره تلاش کنید.');
    }
    function helpButton(text, section, cls) {
        const b = button(text, cls || 'is-light', 'help');
        b.addEventListener('click', () => openHelp(section, b));
        return b;
    }
    /* Buttons that lead to another page: «رفتن به …» and «راهنمای آن صفحه» (opens the page with its tutorial at `help`).
       opts: { text, hash, help }. A page the user cannot open gets an explanation instead of a dead link. */
    function goLinks(key, opts) {
        const p = PAGES[key]; opts = opts || {};
        if (p.adminOnly && !isAdmin) return [chip('این تنظیم با مدیر آتلیه است (صفحهٔ «' + p.label + '»)', 'off', true)];
        const hash = opts.hash ? '#' + opts.hash : '';
        const go = el('a', 'sr-btn is-ghost');
        go.href = BASE + p.href + hash;
        go.append(document.createTextNode(opts.text || 'رفتن به «' + p.label + '»'), icon('arrow'));
        const section = opts.help || p.help || opts.hash;
        if (!section) return [go];
        const help = el('a', 'sr-btn is-light');
        help.href = BASE + p.href + '?help=' + encodeURIComponent(section) + hash;
        help.title = 'صفحهٔ «' + p.label + '» باز می‌شود و راهنمای همان بخش کنارش نشان داده می‌شود.';
        help.append(icon('help'), document.createTextNode('راهنمای آن صفحه'));
        return [go, help];
    }
    // «What to do here» box: short numbered steps in the order the user must follow.
    function guide(title, steps, links) {
        const g = el('div', 'sr-guide');
        const head = el('div', 'sr-guide-head'); head.append(icon('info'), el('strong', '', title));
        g.appendChild(head);
        const ol = el('ol'); steps.forEach((s) => ol.appendChild(typeof s === 'string' ? el('li', '', s) : s)); g.appendChild(ol);
        if (links && links.length) { const a = el('div', 'sr-need-actions'); a.style.marginTop = '8px'; links.forEach((l) => a.appendChild(l)); g.appendChild(a); }
        return g;
    }
    // «This comes from another page»: what is missing / what to know, where to do it, buttons to get there.
    function need(tone, title, text, links) {
        const n = el('div', 'sr-need' + (tone ? ' is-' + tone : ''));
        const body = el('div', 'sr-need-body');
        body.appendChild(el('strong', '', title));
        if (text) body.appendChild(el('p', '', text));
        n.appendChild(body);
        if (links && links.length) { const act = el('div', 'sr-need-actions'); links.forEach((l) => act.appendChild(l)); n.appendChild(act); }
        return n;
    }
    // Label + control + optional «؟» that opens a plain explanation (and, when the data comes from another page, the way there).
    function field(label, control, opts) {
        opts = opts || {};
        const w = el('div', 'sr-field');
        const id = 'srf' + (++uid); control.id = id;
        const head = el('div', 'sr-label');
        const lab = el('label', '', label); lab.htmlFor = id; head.appendChild(lab);
        if (opts.required) { const r = el('span', 'sr-req', '*'); r.setAttribute('aria-hidden', 'true'); head.appendChild(r); control.setAttribute('aria-required', 'true'); }
        w.appendChild(head);
        w.appendChild(control);
        if (opts.help) {
            const q = el('button', 'sr-q', '؟'); q.type = 'button'; q.setAttribute('aria-label', 'توضیح: ' + label); q.setAttribute('aria-expanded', 'false');
            const note = el('div', 'sr-fieldhelp'); note.id = id + 'h'; note.hidden = true; q.setAttribute('aria-controls', note.id);
            note.appendChild(el('div', '', opts.help));
            if (opts.links && opts.links.length) { const a = el('div', 'sr-need-actions'); opts.links.forEach((l) => a.appendChild(l)); note.appendChild(a); }
            q.addEventListener('click', () => { note.hidden = !note.hidden; q.setAttribute('aria-expanded', String(!note.hidden)); });
            head.appendChild(q);
            w.appendChild(note);
        }
        return w;
    }
    function stateBox(kind, title, hint, extra) {
        const box = el('div', 'sr-state');
        if (kind === 'loading') { box.setAttribute('role', 'status'); box.appendChild(el('span', 'sr-spin')); }
        else { const t = el('span', 'sr-tile'); t.appendChild(icon(kind)); box.appendChild(t); }
        box.appendChild(el('strong', '', title));
        if (hint) box.appendChild(el('span', 'sr-muted', hint));
        if (extra && extra.length) { const a = el('div', 'sr-need-actions'); a.style.justifyContent = 'center'; a.style.marginTop = '6px'; extra.forEach((x) => a.appendChild(x)); box.appendChild(a); }
        return box;
    }
    function trap(e, box) {
        const f = Array.prototype.filter.call(box.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'), (x) => !x.disabled && x.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    function setHash(id) {
        if (!window.history || !window.history.replaceState) return;
        window.history.replaceState(null, '', window.location.pathname + window.location.search + '#' + state.view + (id ? '/' + id : '')); // keep the path: MasPage.Master has <base href="../">
    }

    // ---- shell: header, menu, one card ----
    const ui = {};
    function buildShell() {
        root.textContent = '';
        // header
        const head = el('section', 'sr-card sr-header'); head.setAttribute('data-help-target', 'sr-status');
        const row = el('div', 'sr-row');
        const av = el('div', 'sr-avatar'); av.appendChild(icon('inbox'));
        const t = el('div', 'sr-grow');
        t.appendChild(el('p', 'sr-muted', 'وب‌سایت نوبت‌دهی / صندوق درخواست‌ها'));
        t.appendChild(el('h1', '', 'درخواست‌های وب‌سایت'));
        ui.chips = el('div', 'sr-chips'); ui.chips.setAttribute('aria-live', 'polite');
        t.appendChild(ui.chips);
        const act = el('div', 'sr-row sr-headact');
        ui.refresh = button('بارگذاری دوباره', 'is-ghost', 'refresh');
        ui.refresh.addEventListener('click', () => load(true));
        act.appendChild(ui.refresh);
        if (isAdmin) {
            const s = el('a', 'sr-btn is-light'); s.href = BASE + PAGES.settings.href; s.append(icon('globe'), document.createTextNode('تنظیمات وب‌سایت'));
            act.appendChild(s);
        }
        act.appendChild(helpButton('راهنمای این صفحه', null, 'is-primary'));
        row.append(av, t, act); head.appendChild(row);
        root.appendChild(head);

        // layout
        const layout = el('div', 'sr-layout'); root.appendChild(layout);
        const nav = el('nav', 'sr-card sr-nav'); nav.setAttribute('aria-label', 'فیلتر درخواست‌ها'); nav.setAttribute('data-help-target', 'sr-views');
        ui.nav = {};
        VIEWS.forEach((v) => {
            const b = el('button', 'sr-navbtn'); b.type = 'button';
            const count = el('span', 'sr-count'); count.hidden = true;
            b.append(icon(v.icon), el('span', 'sr-navtext', v.label), count);
            b.addEventListener('click', () => { if (state.view !== v.key) { state.view = v.key; load(true); } });
            nav.appendChild(b); ui.nav[v.key] = { btn: b, count };
        });
        layout.appendChild(nav);

        const main = el('section', 'sr-card sr-main');
        const top = el('div', 'sr-sechead');
        ui.tile = el('span', 'sr-tile');
        const tt = el('div', 'sr-sectitle'); ui.title = el('h2'); ui.sub = el('p', 'sr-muted'); tt.append(ui.title, ui.sub);
        ui.secHelp = button('راهنمای این بخش', 'is-light', 'help');
        ui.secHelp.addEventListener('click', () => openHelp(VIEW[state.view].help, ui.secHelp));
        top.append(ui.tile, tt, ui.secHelp);
        ui.guide = el('div'); ui.guide.setAttribute('data-help-target', 'sr-guide');
        ui.list = el('div', 'sr-list'); ui.list.setAttribute('data-help-target', 'sr-list'); ui.list.setAttribute('aria-live', 'polite');
        ui.more = button('نمایش بیشتر', 'is-ghost sr-more'); ui.more.hidden = true;
        ui.more.addEventListener('click', () => { state.page += 1; load(false); });
        main.append(top, ui.guide, ui.list, ui.more);
        layout.appendChild(main);
    }

    function renderHeaderChips() {
        ui.chips.textContent = '';
        if (state.unreviewed == null) return;
        ui.chips.appendChild(state.unreviewed > 0
            ? chip(toFa(state.unreviewed) + ' درخواست منتظر شماست', 'warn')
            : chip('درخواستی منتظر بررسی نیست', 'ok'));
        if (state.loadedAt) {
            const hh = String(state.loadedAt.getHours()).padStart(2, '0'), mm = String(state.loadedAt.getMinutes()).padStart(2, '0');
            ui.chips.appendChild(el('span', 'sr-muted', 'به‌روز شده: ساعت ' + toFa(hh + ':' + mm)));
        }
    }
    function renderNav() {
        VIEWS.forEach((v) => {
            const n = ui.nav[v.key];
            if (v.key === state.view) n.btn.setAttribute('aria-current', 'true'); else n.btn.removeAttribute('aria-current');
            const show = v.key === 'unreviewed' && state.unreviewed > 0;
            n.count.hidden = !show;
            n.count.textContent = show ? toFa(state.unreviewed) : '';
            if (show) n.count.setAttribute('aria-label', toFa(state.unreviewed) + ' درخواست بررسی‌نشده');
        });
    }
    function renderSection() {
        const v = VIEW[state.view];
        ui.tile.textContent = ''; ui.tile.appendChild(icon(v.icon));
        ui.title.textContent = v.label; ui.sub.textContent = v.sub;
        ui.guide.textContent = '';
        const links = v.link ? goLinks(v.link.page, v.link) : [];
        ui.guide.appendChild(guide('در این بخش چه کنیم؟', v.guide, links));
    }

    // ---- list ----
    function row(item) {
        const s = STATUS[item.status] || STATUS.other;
        const b = el('button', 'sr-item is-' + s.tone); b.type = 'button';
        const mark = el('span', 'sr-mark'); mark.appendChild(icon(s.icon));
        const body = el('span', 'sr-itembody');
        const top = el('span', 'sr-row');
        top.append(el('span', 'sr-itemtitle sr-num', toFa(item.date) + ' · ساعت ' + toFa(item.start)), chip(s.label, s.tone), chip(METHOD[item.paymentMethod] || METHOD.none, 'neutral', true));
        if (item.newCustomer) top.appendChild(chip('مشتری جدید', 'info', true));
        if (item.hasSample) top.appendChild(chip('مدل انتخابی', 'info', true));
        const who = el('span', 'sr-row');
        who.append(el('span', 'sr-free', item.familyTitle || 'بدون نام'), el('span', 'sr-muted sr-num', toFa(item.mobile)));
        const meta = el('span', 'sr-itemmeta');
        [item.topic, item.hall].filter(Boolean).forEach((x) => meta.appendChild(el('span', 'sr-free', x)));
        if (item.depositAmount > 0) meta.appendChild(el('span', 'sr-num', 'بیعانه: ' + money(item.depositAmount)));
        const code = el('span', '', 'کد '); code.appendChild(codeTag(item.code)); meta.appendChild(code);
        body.append(top, who, meta);
        const go = el('span', 'sr-go'); go.append(el('span', '', s.action), icon('arrow'));
        b.append(mark, body, go);
        b.addEventListener('click', () => openDetail(item.id, b));
        return b;
    }
    function listState(node) {
        ui.list.textContent = '';
        ui.list.appendChild(node);
        ui.more.hidden = true;
    }
    function load(reset) {
        if (reset) { state.page = 0; state.items = []; }
        const seq = ++state.seq;
        renderNav(); renderSection();
        if (!state.detail) setHash();
        if (reset) listState(stateBox('loading', 'در حال دریافت درخواست‌ها…'));
        ui.refresh.disabled = true; ui.more.disabled = true;
        const q = new URLSearchParams({ view: state.view, pageIndex: String(state.page), pageSize: String(PAGE_SIZE) });
        ajaxGet('/SiteRequests/List?' + q.toString(), function (res) {
            if (seq !== state.seq) return; // an older answer arriving late
            ui.refresh.disabled = false; ui.more.disabled = false;
            if (!res || res.success === false || !res.data) { showListError((res && res.message) || 'دریافت فهرست انجام نشد.'); return; }
            state.items = state.items.concat(res.data.items || []);
            state.hasNext = !!res.data.hasNextPage;
            state.unreviewed = res.data.unreviewed || 0;
            state.loadedAt = new Date();
            renderNav(); renderHeaderChips();
            if (!state.items.length) {
                const e = VIEW[state.view].empty;
                listState(stateBox(VIEW[state.view].icon, e.title, e.hint, e.link ? goLinks(e.link.page, e.link) : []));
                return;
            }
            ui.list.textContent = '';
            state.items.forEach((i) => ui.list.appendChild(row(i)));
            ui.more.hidden = !state.hasNext;
        }, function (err) {
            if (seq !== state.seq) return;
            ui.refresh.disabled = false; ui.more.disabled = false;
            showListError(errorText(err, 'دریافت فهرست انجام نشد.'));
        });
    }
    function showListError(message) {
        const retry = button('تلاش دوباره', 'is-ghost', 'refresh');
        retry.addEventListener('click', () => load(true));
        const box = need('danger', 'دریافت درخواست‌ها انجام نشد', message, [retry]); box.setAttribute('role', 'alert');
        listState(box);
    }

    // ---- detail ----
    function closeDetail(silent) {
        const open = document.getElementById('siteRequestDetail');
        if (open) open.remove();
        if (state.receiptUrl) { URL.revokeObjectURL(state.receiptUrl); state.receiptUrl = null; }
        if (state.sampleUrl) { URL.revokeObjectURL(state.sampleUrl); state.sampleUrl = null; }
        document.body.classList.remove('disable-scroll');
        const wasOpen = state.detail != null;
        state.detail = null; state.detailSeq++;
        if (wasOpen) setHash();
        if (!silent && state.opener && document.contains(state.opener)) { try { state.opener.focus(); } catch (_) { /* gone */ } }
    }
    function layer(label) {
        closeDetail(true);
        const wrap = el('div'); wrap.id = 'siteRequestDetail';
        wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', label);
        wrap.addEventListener('mousedown', (e) => { if (e.target === wrap) closeDetail(); });
        wrap.addEventListener('keydown', (e) => { if (e.key === 'Tab') trap(e, wrap); });
        const panel = el('div', 'sr-panel'); wrap.appendChild(panel);
        document.body.appendChild(wrap);
        document.body.classList.add('disable-scroll');
        return panel;
    }
    function panelHead(panel, titleText, chips, helpSection) {
        const head = el('div', 'sr-panelhead');
        const back = button('بازگشت به فهرست', 'is-ghost', 'x');
        back.addEventListener('click', () => closeDetail());
        const t = el('div', 'sr-grow');
        const h = el('h2'); if (titleText instanceof Node) h.appendChild(titleText); else h.textContent = titleText; t.appendChild(h);
        if (chips && chips.length) { const c = el('div', 'sr-chips'); chips.forEach((x) => c.appendChild(x)); t.appendChild(c); }
        head.append(t);
        if (helpSection !== undefined) head.appendChild(helpButton('راهنما', helpSection));
        head.appendChild(back);
        panel.appendChild(head);
        return back;
    }
    function dl(rows) {
        const box = el('dl', 'sr-dl');
        rows.forEach(([k, v, cls]) => {
            if (v == null || v === '') return;
            const dd = el('dd', cls || '');
            if (v instanceof Node) dd.appendChild(v); else dd.textContent = v;
            box.append(el('dt', '', k), dd);
        });
        return box;
    }
    function card(title, iconName, extraClass) {
        const c = el('section', 'sr-card' + (extraClass ? ' ' + extraClass : ''));
        const h = el('h3'); h.append(icon(iconName), document.createTextNode(title));
        c.appendChild(h);
        return c;
    }
    function personRows(title, p) {
        if (!p) return [];
        return [[title, [p.firstName, p.lastName].filter(Boolean).join(' '), 'sr-free'],
            [title + ' — تاریخ تولد', toFa(p.birthDate), 'sr-num'],
            [title + ' — جنسیت', GENDER[p.gender] || ''],
            [title + ' — موبایل', p.mobile ? toFa(p.mobile) : '', 'sr-num']];
    }
    function phoneTools(mobile) {
        const box = el('span', 'sr-row');
        box.appendChild(el('span', 'sr-num', toFa(mobile)));
        const digits = toEn(mobile).replace(/[^\d+]/g, '');
        if (digits) {
            const call = el('a', 'sr-btn is-light is-small'); call.href = 'tel:' + digits; call.append(icon('phone'), document.createTextNode('تماس'));
            const copy = button('کپی', 'is-light is-small', 'copy');
            copy.setAttribute('aria-label', 'کپی شمارهٔ موبایل');
            copy.addEventListener('click', () => {
                if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(digits).then(() => notify('success', 'شماره کپی شد.'), () => notify('warning', 'کپی ممکن نشد.'));
                else notify('warning', 'کپی در این مرورگر ممکن نیست.');
            });
            box.append(call, copy);
        }
        return box;
    }

    function showReceipt(host, id) {
        const wait = stateBox('loading', 'در حال دریافت رسید…');
        host.appendChild(wait);
        const seq = state.detailSeq;
        ajaxAuthCall('GET', '/SiteRequests/Receipt?id=' + encodeURIComponent(id), null, function (blob) {
            wait.remove();
            if (seq !== state.detailSeq || !state.detail || state.detail.item.id !== id) return;
            state.receiptUrl = URL.createObjectURL(blob);
            if (/^image\//.test(blob.type)) {
                const img = el('img', 'sr-receipt');
                img.alt = 'تصویر رسید واریز';
                img.src = state.receiptUrl;
                host.appendChild(img);
            } else {
                const a = el('a', 'sr-btn is-ghost'); a.append(icon('receipt'), document.createTextNode('باز کردن فایل رسید'));
                a.href = state.receiptUrl; a.target = '_blank'; a.rel = 'noopener noreferrer';
                host.appendChild(a);
            }
        }, function (err) {
            if (seq !== state.detailSeq) return;
            wait.remove();
            host.appendChild(need('danger', 'دریافت رسید انجام نشد', errorText(err, 'دوباره تلاش کنید.'), []));
        }, true, true);
    }

    function showSample(host, id) {
        const wait = stateBox('loading', 'در حال دریافت عکس…');
        host.appendChild(wait);
        const seq = state.detailSeq;
        ajaxAuthCall('GET', '/SiteRequests/Sample?id=' + encodeURIComponent(id), null, function (blob) {
            wait.remove();
            if (seq !== state.detailSeq || !state.detail || state.detail.item.id !== id) return;
            if (!/^image\/(png|jpeg|webp)$/.test(blob.type)) { host.appendChild(need('danger', 'عکس قابل نمایش نیست', 'فایل این مدل تصویر معتبری نیست.', [])); return; }
            state.sampleUrl = URL.createObjectURL(blob);
            const a = el('a', 'sr-sample-link'); a.href = state.sampleUrl; a.target = '_blank'; a.rel = 'noopener noreferrer';
            a.setAttribute('aria-label', 'باز کردن عکس مدل در اندازهٔ کامل');
            const img = el('img', 'sr-sample'); img.alt = 'عکس مدلی که مشتری انتخاب کرده'; img.src = state.sampleUrl;
            a.appendChild(img);
            host.append(a, el('p', 'sr-muted', 'برای دیدن در اندازهٔ کامل روی عکس بزنید.'));
        }, function (err) {
            if (seq !== state.detailSeq) return;
            wait.remove();
            host.appendChild(need('danger', 'دریافت عکس مدل انجام نشد', errorText(err, 'دوباره تلاش کنید.'), []));
        }, true, true);
    }

    // A lookup as a Promise that never rejects: {ok, items, message}.
    function lookup(route) {
        return new Promise((resolve) => {
            ajaxGet(route, (res) => {
                if (Array.isArray(res)) resolve({ ok: true, items: res });
                else if (res && res.success === false) resolve({ ok: false, items: [], message: res.message });
                else resolve({ ok: true, items: res && Array.isArray(res.data) ? res.data : [] });
            }, (err) => resolve({ ok: false, items: [], message: errorText(err, '') }));
        });
    }
    function fillSelect(select, items, placeholder) {
        select.textContent = '';
        const first = el('option', '', placeholder); first.value = ''; select.appendChild(first);
        items.forEach((o) => { const opt = el('option', '', o.title); opt.value = o.id; select.appendChild(opt); });
        select.value = items.length === 1 ? String(items[0].id) : '';
        select.disabled = !items.length;
    }

    function approveForm(d) {
        const c = card('تأیید رسید و ثبت بیعانه', 'check', 'sr-action'); c.setAttribute('data-help-target', 'sr-approve');
        c.appendChild(el('p', 'sr-muted', 'مبلغ ' + money(d.item.depositAmount) + ' به‌عنوان بیعانهٔ همین نوبت در پرداخت‌های مشتری ثبت می‌شود؛ درست مثل ثبت دستی بیعانه از تقویم.'));
        const pay = el('select'); const bank = el('select');
        pay.dataset.quickAdd = 'payType'; bank.dataset.quickAdd = 'fundBank';
        [pay, bank].forEach((s) => { s.disabled = true; const o = el('option', '', 'در حال دریافت…'); o.value = ''; s.appendChild(o); });
        const track = el('input'); track.type = 'text'; track.maxLength = 59; track.inputMode = 'numeric'; track.dir = 'ltr'; track.autocomplete = 'off';
        const grid = el('div', 'sr-grid is-two');
        grid.append(
            field('نحوه پرداخت', pay, {
                required: true,
                help: 'روشی که مشتری با آن پرداخت کرده (مثلاً کارت‌به‌کارت). این فهرست از «اطلاعات پایه» با نوع «نحوه پرداخت» می‌آید؛ اگر روش موردنظر نیست، همان‌جا اضافه‌اش کنید.',
                links: goLinks('basic')
            }),
            field('صندوق یا بانک مقصد', bank, {
                required: true,
                help: 'حسابی که پول به آن واریز شده؛ همان حسابی که روی رسید می‌بینید. صندوق‌ها و بانک‌ها در «اطلاعات پایه» با نوع «صندوق و بانک» تعریف می‌شوند و مشخصات کارت آن‌ها برای سایت در «تنظیمات وب‌سایت ← حساب‌های بانکی» کامل می‌شود.',
                links: goLinks('basic')
            }),
            field('کد پیگیری بانکی (اختیاری)', track, { help: 'شمارهٔ پیگیری یا مرجع که روی رسید نوشته شده؛ بعداً برای پیدا کردن این واریز در صورت‌حساب بانک به کار می‌آید.' })
        );
        c.appendChild(grid);
        const needs = el('div'); c.appendChild(needs);
        const go = button('تأیید رسید و ثبت بیعانه', 'is-primary', 'check'); go.disabled = true;
        const actions = el('div', 'sr-actions'); actions.appendChild(go); c.appendChild(actions);
        let bankCount = 0, loaded = false;
        const seq = state.detailSeq;

        function loadLookups() {
            needs.textContent = '';
            Promise.all([lookup('/BasicData/PayTypes'), lookup('/BasicData/FundAndBanks')]).then(([p, b]) => {
                if (seq !== state.detailSeq || !document.contains(c)) return;
                fillSelect(pay, p.items, p.ok ? 'انتخاب کنید' : 'دریافت نشد');
                fillSelect(bank, b.items, b.ok ? 'انتخاب کنید' : 'دریافت نشد');
                bankCount = b.items.length;
                pay.disabled = !p.ok; bank.disabled = !b.ok; // an empty list stays usable: «ثبت سریع» can fill it
                loaded = p.ok && b.ok;
                if (!p.ok || !b.ok) {
                    const retry = button('تلاش دوباره', 'is-ghost', 'refresh'); retry.addEventListener('click', loadLookups);
                    needs.appendChild(need('danger', 'فهرست ' + (!p.ok ? 'نحوه پرداخت' : 'صندوق و بانک') + ' دریافت نشد', p.message || b.message || 'ارتباط با سرور برقرار نشد.', [retry]));
                }
                if (p.ok && !p.items.length) {
                    needs.appendChild(need('warn', 'هنوز «نحوه پرداخت» تعریف نشده', 'بدون آن بیعانه ثبت نمی‌شود. در «اطلاعات پایه»، نوع اطلاعات را «نحوه پرداخت» بگذارید، مثلاً «کارت‌به‌کارت» را اضافه کنید و بعد به همین درخواست برگردید.', goLinks('basic')));
                }
                if (b.ok && !b.items.length) {
                    needs.appendChild(need('warn', 'هنوز صندوق یا بانکی تعریف نشده', 'می‌توانید بدون انتخاب حساب تأیید کنید، اما بهتر است حسابی که پول به آن واریز شده در «اطلاعات پایه» با نوع «صندوق و بانک» تعریف شود تا گزارش‌های مالی درست باشد.', goLinks('basic')));
                }
                go.disabled = !(p.ok && p.items.length && b.ok);
            });
        }
        loadLookups();
        // An item from «ثبت سریع» answers the box that asked for it.
        [pay, bank].forEach((s) => s.addEventListener('change', () => {
            if (!loaded || !s.value) return;
            bankCount = bank.options.length - 1;
            if (pay.options.length > 1 && bankCount) needs.textContent = '';
            go.disabled = pay.options.length <= 1;
        }));
        StudioQuickAdd.decorate(c);

        go.addEventListener('click', () => {
            pay.removeAttribute('aria-invalid'); bank.removeAttribute('aria-invalid');
            if (!pay.value) { pay.setAttribute('aria-invalid', 'true'); pay.focus(); notify('warning', 'نحوه پرداخت را انتخاب کنید.'); return; }
            if (bankCount && !bank.value) { bank.setAttribute('aria-invalid', 'true'); bank.focus(); notify('warning', 'صندوق یا بانکی را که پول به آن واریز شده انتخاب کنید.'); return; }
            go.disabled = true;
            ajaxPost('/SiteRequests/Approve', {
                id: d.item.id, payTypeId: Number(pay.value), cashBankId: bank.value ? Number(bank.value) : null,
                trackingCode: toEn(track.value).trim()
            }, function (res) {
                if (res && res.success === false) { notify('error', res.message || 'تأیید انجام نشد.'); go.disabled = false; load(true); return; }
                notify('success', 'رسید تأیید و بیعانه ثبت شد.');
                closeDetail(); load(true);
            }, function (err) { notify('error', errorText(err, 'تأیید انجام نشد.')); go.disabled = false; });
        });
        return c;
    }

    function rejectForm(d) {
        const c = card('رد رسید و لغو نوبت', 'x', 'sr-action is-danger'); c.setAttribute('data-help-target', 'sr-reject');
        c.appendChild(el('p', 'sr-muted', 'نوبت لغو می‌شود و زمان آن دوباره برای رزرو آزاد می‌شود. این کار برگشت ندارد.'));
        const why = el('textarea'); why.maxLength = 300; why.rows = 3;
        why.placeholder = 'مثلاً: مبلغ واریزی کمتر از بیعانه است';
        c.appendChild(field('دلیل رد (اختیاری)', why, {
            help: 'اگر پیامک «رد رسید» در «تنظیمات وب‌سایت ← پیامک وب‌سایت» روشن باشد، همین دلیل در پیامک برای مشتری فرستاده می‌شود. روشن و خاموش‌کردن و متن آن پیامک با مدیر آتلیه است.',
            links: goLinks('settings', { hash: 'sms', text: 'تنظیم پیامک رد رسید' })
        }));
        const go = button('رد رسید و لغو نوبت', 'is-danger is-solid', 'x');
        go.addEventListener('click', () => {
            if (!window.confirm('رسید رد و نوبت لغو شود؟ این کار برگشت ندارد.')) return;
            go.disabled = true;
            ajaxPost('/SiteRequests/Reject', { id: d.item.id, reason: why.value.trim() }, function (res) {
                if (res && res.success === false) { notify('error', res.message || 'رد انجام نشد.'); go.disabled = false; load(true); return; }
                notify('success', 'رسید رد و نوبت لغو شد.');
                closeDetail(); load(true);
            }, function (err) { notify('error', errorText(err, 'رد انجام نشد.')); go.disabled = false; });
        });
        const actions = el('div', 'sr-actions'); actions.appendChild(go); c.appendChild(actions);
        return c;
    }

    function resolveForm(d) {
        const c = card('جابه‌جایی نوبت و بستن درخواست', 'calendar', 'sr-action is-warn'); c.setAttribute('data-help-target', 'sr-resolve');
        c.appendChild(guide('چه کنیم؟', [
            'با مشتری تماس بگیرید و زمان تازه را هماهنگ کنید.',
            'در «مدیریت نوبت‌دهی» نوبت این مشتری (' + toFa(d.item.date) + ' · ساعت ' + toFa(d.item.start) + ') را پیدا کنید و با «انتقال نوبت» به زمان تازه ببرید؛ اگر لغو شده، دوباره فعالش کنید.',
            'به همین درخواست برگردید و دکمهٔ زیر را بزنید.'
        ], goLinks('dashboard')));
        const go = button('نوبت جابه‌جا شد، درخواست بسته شود', 'is-primary', 'check');
        go.addEventListener('click', () => {
            go.disabled = true;
            ajaxPost('/SiteRequests/Resolve', { id: d.item.id }, function (res) {
                if (res && res.success === false) { notify('error', res.message || 'انجام نشد.'); go.disabled = false; return; }
                notify('success', 'درخواست بسته شد.');
                closeDetail(); load(true);
            }, function (err) { notify('error', errorText(err, 'انجام نشد.')); go.disabled = false; });
        });
        const actions = el('div', 'sr-actions'); actions.appendChild(go); c.appendChild(actions);
        return c;
    }

    function renderDetail(d) {
        const i = d.item;
        const s = STATUS[i.status] || STATUS.other;
        const panel = layer('جزئیات درخواست ' + i.code);
        state.detail = d;
        setHash(i.id);
        const chips = [chip(s.label, s.tone), chip(METHOD[i.paymentMethod] || METHOD.none, 'neutral', true)];
        if (i.newCustomer) chips.push(chip('مشتری جدید', 'info', true));
        if (i.hasSample) chips.push(chip('مدل انتخابی', 'info', true));
        const title = el('span', '', 'درخواست کد '); title.appendChild(codeTag(i.code));
        const back = panelHead(panel, title, chips, s.help);
        const body = el('div', 'sr-panelbody'); panel.appendChild(body);

        // what this status means / what to do now
        if (s.todo) body.appendChild(need(s.tone === 'bad' ? 'danger' : s.tone === 'warn' ? 'warn' : s.tone === 'ok' ? 'ok' : '', s.label, s.todo,
            i.status === 'confirmed' ? goLinks('dashboard') : []));
        if (d.scheduleCancelled) {
            body.appendChild(need('danger', 'نوبت این درخواست لغو شده است', 'لغو نوبت در «مدیریت نوبت‌دهی ← نوبت‌های کنسل‌شده» دیده می‌شود. اگر باید بماند، همان‌جا دوباره فعالش کنید.',
                goLinks('dashboard', { help: 'views' })));
        }

        const two = el('div', 'sr-two');
        const when = card('نوبت', 'calendar');
        when.appendChild(dl([
            ['زمان نوبت', toFa(i.date) + ' · ساعت ' + toFa(i.start), 'sr-num'], ['نوع عکاسی', i.topic, 'sr-free'], ['سالن', i.hall, 'sr-free'], ['شعبه', d.branch, 'sr-free'],
            ['روش پرداخت', METHOD[i.paymentMethod] || ''], ['مبلغ بیعانه', i.depositAmount > 0 ? money(i.depositAmount) : '', 'sr-num'], ['کد پیگیری درخواست', codeTag(i.code)]
        ]));
        const who = card('مشتری', 'user');
        who.appendChild(dl([
            ['خانواده در سامانه', i.familyTitle && window.MahyaCustomerProfileLink.node(i.familyId, i.familyTitle), 'sr-free'], ['موبایل مشتری', i.mobile ? phoneTools(i.mobile) : '']
        ].concat(personRows('کودک', d.child), personRows('ثبت‌کننده', d.parent))));
        two.append(when, who);
        body.appendChild(two);

        if (i.hasSample) {
            const sc = card('مدل انتخابی مشتری', 'image');
            sc.appendChild(el('p', 'sr-muted', 'مشتری این عکس را از نمونه‌کارهای «' + (i.topic || 'این نوع عکاسی') + '» در سایت با «همین مدل را می‌خواهم» انتخاب کرده است. برای آماده کردن صحنه و لباس به آن نگاه کنید.'));
            const holder = el('div'); sc.appendChild(holder);
            body.appendChild(sc);
            showSample(holder, i.id);
        }

        if (d.parentNameDiffers) {
            body.appendChild(need('warn', 'نام واردشده با پروندهٔ مشتری فرق دارد',
                'این شماره از قبل به نام «' + d.existingParentName + '» در سامانه ثبت است و مشتری نام دیگری وارد کرده. سامانه چیزی را عوض نکرد؛ اگر لازم است، در «مدیریت مشتریان» شماره را جستجو و پرونده را اصلاح کنید.',
                goLinks('family')));
        } else if (i.newCustomer) {
            body.appendChild(need('', 'پروندهٔ این مشتری را وب‌سایت ساخت', 'نام و شماره همان است که مشتری وارد کرده. برای تکمیل یا اصلاح پرونده، در «مدیریت مشتریان» شماره را جستجو کنید.', goLinks('family')));
        }

        if (i.hasReceipt) {
            const rc = card('رسید واریز', 'receipt');
            if (d.canApprove) {
                const checks = el('ul', 'sr-checks');
                [
                    'مبلغ واریزی با بیعانه (' + money(i.depositAmount) + ') برابر باشد.',
                    'حساب مقصد یکی از حساب‌هایی باشد که روی سایت نمایش داده می‌شود.',
                    'زمان واریز و نام واریزکننده با این درخواست جور باشد.'
                ].forEach((t) => { const li = el('li'); li.append(icon('check'), el('span', '', t)); checks.appendChild(li); });
                rc.appendChild(el('p', 'sr-muted', 'قبل از تأیید بررسی کنید:'));
                rc.appendChild(checks);
                const a = el('div', 'sr-need-actions'); a.style.marginTop = '8px';
                goLinks('settings', { hash: 'banks', text: 'دیدن حساب‌های بانکی سایت' }).forEach((l) => a.appendChild(l));
                rc.appendChild(a);
            }
            const holder = el('div'); rc.appendChild(holder);
            body.appendChild(rc);
            showReceipt(holder, i.id);
        } else if (i.paymentMethod === 'receipt' && d.canApprove) {
            body.appendChild(need('warn', 'رسیدی آپلود نشده', 'مشتری روش رسید را انتخاب کرده اما فایلی نفرستاده. پیش از تأیید با مشتری تماس بگیرید و واریز را در حساب بانک بررسی کنید.', []));
        }

        if (d.canApprove) body.appendChild(approveForm(d));
        if (d.canReject) body.appendChild(rejectForm(d));
        if (d.canResolve) body.appendChild(resolveForm(d));
        back.focus();
    }

    function openDetail(id, opener) {
        state.opener = opener || document.activeElement;
        const panel = layer('جزئیات درخواست');
        state.detail = { item: { id: id } };
        const back = panelHead(panel, 'جزئیات درخواست', [], undefined);
        const body = el('div', 'sr-panelbody'); panel.appendChild(body);
        body.appendChild(stateBox('loading', 'در حال دریافت جزئیات…'));
        back.focus();
        const seq = state.detailSeq;
        ajaxGet('/SiteRequests/Get?id=' + encodeURIComponent(id), function (res) {
            if (seq !== state.detailSeq) return;
            if (!res || res.success === false || !res.data) { detailError(body, id, (res && res.message) || 'دریافت جزئیات انجام نشد.'); return; }
            renderDetail(res.data);
        }, function (err) {
            if (seq !== state.detailSeq) return;
            detailError(body, id, errorText(err, 'دریافت جزئیات انجام نشد.'));
        });
    }
    function detailError(body, id, message) {
        body.textContent = '';
        const retry = button('تلاش دوباره', 'is-ghost', 'refresh');
        retry.addEventListener('click', () => openDetail(id, state.opener));
        const box = need('danger', 'دریافت جزئیات انجام نشد', message, [retry]); box.setAttribute('role', 'alert');
        body.appendChild(box);
    }

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || !state.detail) return;
        if (document.querySelector('.sh-drawer:not([hidden]), .sh-tip')) return; // the help drawer / tour closes first
        closeDetail();
    });

    // ---- start ----
    buildShell();
    const hash = window.location.hash.replace('#', '').split('/');
    if (VIEW[hash[0]]) state.view = hash[0];
    ajaxGet('/Setting/IsToman', function (v) { state.isToman = v === true || (v && v.data === true); }, function () {});
    load(true);
    if (/^\d+$/.test(hash[1] || '')) openDetail(Number(hash[1]), null);
})();
