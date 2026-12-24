/* Booking-website settings (SiteSettings.aspx), administrator only — the API (/SiteAdmin/*) enforces it again.
   Layout and look follow «میز کار من» (PersonnelProfile.aspx): header card, side menu, one card per section.
   Sections: setup checklist and on/off · payment · bank accounts · services (project types, samples, logo) · branches and halls · form paths · SMS.
   Guidance: every section says what to do here, what must come from another page (with a button that opens it), and has a «راهنما» button
   (StudioHelp, page key "sitesettings"; section keys = the keys below). Fields have a «؟» that explains them in place.
   API only through ajaxAuthCall (MasPage.Master); every API string goes in through textContent/value, never innerHTML.
   help-targets: ss-status ss-nav ss-setup ss-payment ss-banks ss-services ss-places ss-patterns ss-sms */
(function () {
    'use strict';
    const root = document.getElementById('siteSettingsApp');
    if (!root) return;
    const BASE = root.dataset.base || '/';

    const MODES = [
        { v: 0, label: 'بدون پرداخت', hint: 'نوبت بلافاصله ثبت می‌شود و مشتری پولی نمی‌دهد.' },
        { v: 2, label: 'فقط رسید کارت‌به‌کارت', hint: 'مشتری رسید واریز را آپلود می‌کند و شما تأیید می‌کنید.' },
        { v: 1, label: 'فقط درگاه پرداخت آنلاین', hint: 'مشتری از درگاه می‌پردازد و نوبت خودکار قطعی می‌شود.' },
        { v: 3, label: 'مشتری بین رسید و درگاه انتخاب کند', hint: 'هر دو روش بالا کنار هم نمایش داده می‌شوند.' }
    ];
    const MODE_NUMBER = { NoPayment: 0, Gateway: 1, Receipt: 2, Both: 3 };

    // Pages of the panel this one depends on. Plain links: the user comes back with the browser's back button.
    const PAGES = {
        basic: { href: 'BasicData.aspx', label: 'اطلاعات پایه' },
        settings: { href: 'Settings.aspx', label: 'تنظیمات مجموعه' },
        requests: { href: 'SiteRequests.aspx', label: 'درخواست‌های وب‌سایت' }
    };

    const ICONS = {
        setup: 'M5 12l5 5L20 7',
        payment: 'M3 5h18v14H3zM3 9h18M15 14h3',
        banks: 'M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18',
        services: 'M3 7h7l2 3h9v10H3zM3 7V4h7l2 3h7v3',
        places: 'M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
        patterns: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
        sms: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
        globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
        help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01',
        arrow: 'M14 5l-7 7 7 7',
        info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v6M12 7.5h.01'
    };
    function icon(name) {
        const ns = 'http://www.w3.org/2000/svg';
        const s = document.createElementNS(ns, 'svg');
        s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor');
        s.setAttribute('stroke-width', '1.8'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true');
        const p = document.createElementNS(ns, 'path'); p.setAttribute('d', ICONS[name] || ICONS.info); s.appendChild(p);
        return s;
    }

    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
    const toFa = (v) => (typeof convertEnglishToPersianNumbers === 'function' ? convertEnglishToPersianNumbers(v == null ? '' : v) : String(v == null ? '' : v));
    const toEn = (v) => (typeof convertPersianToEnglishNumbers === 'function' ? convertPersianToEnglishNumbers(String(v == null ? '' : v)) : String(v == null ? '' : v));
    const notify = (kind, text) => { if (window.toastr && window.toastr[kind]) window.toastr[kind](text); };
    const num = (v) => Number(toEn(v).replace(/[,٬\s]/g, ''));

    // One call, one answer: {success, message, data} even when the transport failed.
    function call(method, route, body) {
        return new Promise((resolve) => {
            ajaxAuthCall(method, route, body === undefined ? null : body,
                (res) => resolve(res && typeof res === 'object' && !Array.isArray(res) && 'success' in res ? res : { success: true, data: res }),
                (err) => resolve({ success: false, message: (typeof getApiErrorMessage === 'function' && getApiErrorMessage(err)) || 'ارتباط با سرور برقرار نشد.' }));
        });
    }
    function upload(form) {
        return new Promise((resolve) => {
            window.StudioAuth.ajax({
                type: 'POST', url: baseUrl + '/SiteAdmin/UploadMedia', data: form, processData: false, contentType: false,
                success: (res) => resolve(res || { success: false, message: 'پاسخی نیامد.' }),
                error: (xhr) => resolve({ success: false, message: (xhr && xhr.responseJSON && xhr.responseJSON.message) || 'آپلود انجام نشد.' })
            });
        });
    }
    async function save(promise, ok) {
        const res = await promise;
        if (res && res.success === false) { notify('error', res.message || 'ذخیره انجام نشد.'); return false; }
        if (ok) notify('success', ok);
        return true;
    }

    const state = { settings: null, payment: null, catalog: null, banks: [], sms: null, current: 'setup', seq: 0 };

    // ---- small building blocks ----
    function button(text, cls, onClick) {
        const b = el('button', 'ss-btn' + (cls ? ' ' + cls : ''), text);
        b.type = 'button';
        b.addEventListener('click', async () => { b.disabled = true; try { await onClick(b); } finally { b.disabled = false; } });
        return b;
    }
    // A link to another page of the panel, styled as a button.
    function pageLink(key, text, cls) {
        const p = PAGES[key];
        const a = el('a', 'ss-btn ' + (cls || 'is-ghost'));
        a.href = BASE + p.href;
        a.appendChild(document.createTextNode(text || p.label));
        a.appendChild(icon('arrow'));
        return a;
    }
    // Label + control + optional «؟» that opens a plain-language explanation under the field.
    function field(label, control, help) {
        const w = el('div', 'ss-field');
        const lab = el('label', 'ss-label'); lab.appendChild(el('span', '', label));
        w.appendChild(lab);
        if (help) {
            const q = el('button', 'ss-q', '؟'); q.type = 'button'; q.setAttribute('aria-label', 'توضیح: ' + label); q.setAttribute('aria-expanded', 'false');
            const note = el('div', 'ss-fieldhelp', help); note.hidden = true;
            q.addEventListener('click', () => { note.hidden = !note.hidden; q.setAttribute('aria-expanded', String(!note.hidden)); });
            lab.appendChild(q);
            w.appendChild(control); w.appendChild(note);
        } else w.appendChild(control);
        return w;
    }
    function input(type, value, extra) {
        const i = el('input');
        i.type = type; i.value = value == null ? '' : value;
        Object.assign(i, extra || {});
        return i;
    }
    function check(checkbox, text) { const l = el('label', 'ss-inline'); l.append(checkbox, el('span', '', text)); return l; }
    const unit = () => (state.settings && state.settings.isToman ? 'تومان' : 'ریال');

    // «What to do here» box: short numbered steps in the order the user must follow.
    function guide(title, steps) {
        const g = el('div', 'ss-guide');
        const head = el('div', 'ss-guide-head'); head.append(icon('info'), el('strong', '', title));
        g.appendChild(head);
        const ol = el('ol'); steps.forEach((s) => ol.appendChild(el('li', '', s))); g.appendChild(ol);
        return g;
    }
    // «This comes from another page»: what is missing, where to enter it, one button to get there.
    function need(tone, title, text, links) {
        const n = el('div', 'ss-need is-' + tone);
        const body = el('div', 'ss-need-body');
        body.appendChild(el('strong', '', title));
        if (text) body.appendChild(el('p', '', text));
        n.appendChild(body);
        const act = el('div', 'ss-need-actions'); (links || []).forEach((l) => act.appendChild(l)); n.appendChild(act);
        return n;
    }
    const note = (text) => el('p', 'ss-note', text);
    const sub = (cls) => el('div', 'ss-sub' + (cls ? ' ' + cls : ''));

    // The public picture answers only while the site is on; the panel reads its own copy with the session token.
    const urls = [];
    function showImage(img, guid) {
        ajaxAuthCall('GET', '/SiteAdmin/Media?publicId=' + encodeURIComponent(guid), null, (blob) => {
            if (!(blob instanceof Blob) || !/^image\//.test(blob.type)) return;
            const u = URL.createObjectURL(blob); urls.push(u); img.src = u;
        }, () => {}, true, true);
    }

    // ---- shell: header, menu, one card per section ----
    const SECTIONS = [
        { key: 'setup', title: 'راه‌اندازی', sub: 'چک‌لیست و روشن‌کردن وب‌سایت', render: renderChecklist },
        { key: 'payment', title: 'پرداخت و زمان‌بندی', sub: 'روش پرداخت، بیعانه و مهلت‌ها', render: renderPayment },
        { key: 'banks', title: 'حساب‌های بانکی', sub: 'مقصد پول رسیدهای کارت‌به‌کارت', render: renderBanks },
        { key: 'services', title: 'خدمات و نمونه‌کار', sub: 'نوع‌های عکاسی، لوگو و نمونه‌کار', render: renderServices },
        { key: 'places', title: 'شعبه‌ها و سالن‌ها', sub: 'شهر، نشانی و سالن‌های قابل رزرو', render: renderPlaces },
        { key: 'patterns', title: 'الگوهای فرم', sub: 'مسیرهای ثابت فرم نوبت‌گیری', render: renderPatterns },
        { key: 'sms', title: 'پیامک وب‌سایت', sub: 'متن و گیرندگان پیامک‌ها', render: renderSms }
    ];
    const ui = { head: null, nav: null, cards: {}, bodies: {}, navBtns: {} };

    function buildShell() {
        root.textContent = '';
        root.classList.add('ss-page');
        // header
        const head = el('section', 'ss-card ss-header'); head.setAttribute('data-help-target', 'ss-status');
        ui.head = head; root.appendChild(head);
        // layout
        const layout = el('div', 'ss-layout'); root.appendChild(layout);
        const nav = el('nav', 'ss-card ss-nav'); nav.setAttribute('aria-label', 'بخش‌های تنظیمات وب‌سایت'); nav.setAttribute('data-help-target', 'ss-nav');
        ui.nav = nav; layout.appendChild(nav);
        const main = el('div', 'ss-main'); layout.appendChild(main);
        SECTIONS.forEach((s) => {
            const b = el('button', 'ss-navbtn'); b.type = 'button'; b.dataset.section = s.key;
            b.append(icon(s.key), el('span', 'ss-navtext', s.title), el('span', 'ss-dot'));
            b.addEventListener('click', () => select(s.key, true));
            nav.appendChild(b); ui.navBtns[s.key] = b;
            const card = el('section', 'ss-card ss-section'); card.id = 'ss-' + s.key; card.setAttribute('data-help-target', 'ss-' + s.key);
            const top = el('div', 'ss-sechead');
            const tile = el('span', 'ss-tile'); tile.appendChild(icon(s.key));
            const t = el('div', 'ss-sectitle'); t.append(el('h2', '', s.title), el('p', 'ss-muted', s.sub));
            const help = el('button', 'ss-btn is-light ss-helpbtn'); help.type = 'button';
            help.append(icon('help'), document.createTextNode('راهنمای این بخش'));
            help.addEventListener('click', () => openHelp(s.key, help));
            top.append(tile, t, help); card.appendChild(top);
            const body = el('div', 'ss-secbody'); card.appendChild(body);
            ui.cards[s.key] = card; ui.bodies[s.key] = body; main.appendChild(card);
        });
        const first = window.location.hash.replace('#', '');
        select(SECTIONS.some((s) => s.key === first) ? first : 'setup', false);
        ui.bodies.setup.textContent = 'در حال بارگذاری…';
    }
    function openHelp(section, opener) {
        if (window.StudioHelp && typeof window.StudioHelp.open === 'function') window.StudioHelp.open(section, opener);
        else notify('warning', 'راهنما هنوز بارگذاری نشده است؛ چند لحظه بعد دوباره تلاش کنید.');
    }
    function select(key, scroll) {
        state.current = key;
        SECTIONS.forEach((s) => {
            ui.cards[s.key].hidden = s.key !== key;
            if (s.key === key) ui.navBtns[s.key].setAttribute('aria-current', 'page'); else ui.navBtns[s.key].removeAttribute('aria-current');
        });
        if (window.history && window.history.replaceState) window.history.replaceState(null, '', window.location.pathname + window.location.search + '#' + key); // keep the path: MasPage.Master has <base href="../">
        if (scroll) root.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }

    // checklist key -> the section where it is fixed (the others are fixed on another page)
    const ITEM_SECTION = { topics: 'services', payment: 'payment', deposit: 'payment', 'finalized-sms': 'sms' };
    const ITEM_PAGE = { shifts: 'basic', 'finalized-sms': 'basic', contact: 'settings' };
    const SECTION_ITEMS = { payment: ['payment', 'deposit'], services: ['topics'], places: ['shifts'], sms: ['finalized-sms'], setup: ['address', 'contact'] };

    function sectionTone(key) {
        const list = state.settings.checklist;
        if (key === 'banks') {
            const p = state.payment, mode = typeof p.paymentMode === 'number' ? p.paymentMode : (MODE_NUMBER[p.paymentMode] || 0);
            if (p.usableBankAccounts > 0) return 'ok';
            return mode === 2 || mode === 3 ? 'bad' : '';
        }
        const items = list.filter((c) => (SECTION_ITEMS[key] || []).indexOf(c.key) > -1);
        if (!items.length) return '';
        const missing = items.filter((c) => !c.done);
        if (!missing.length) return 'ok';
        return missing.some((c) => c.essential) ? 'bad' : 'warn';
    }

    // ---- header ----
    function renderHeader() {
        const s = state.settings, head = ui.head;
        head.textContent = '';
        const essential = s.checklist.filter((c) => c.essential), doneEssential = essential.filter((c) => c.done).length;
        const row = el('div', 'ss-row');
        const av = el('div', 'ss-avatar'); av.appendChild(icon('globe'));
        const t = el('div', 'ss-grow');
        t.appendChild(el('p', 'ss-muted', 'مدیریت آتلیه / وب‌سایت نوبت‌دهی'));
        t.appendChild(el('h1', '', 'تنظیمات وب‌سایت'));
        const chips = el('div', 'ss-chips');
        chips.appendChild(el('span', 'ss-chip ' + (s.enabled ? 'is-ok' : 'is-warn'), s.enabled ? 'وب‌سایت فعال است' : 'وب‌سایت هنوز فعال نیست'));
        chips.appendChild(el('span', 'ss-chip', 'موارد ضروری: ' + toFa(doneEssential) + ' از ' + toFa(essential.length)));
        t.appendChild(chips);
        const act = el('div', 'ss-row ss-headact');
        act.appendChild(pageLink('requests', 'درخواست‌های رسیده', 'is-light'));
        const help = el('button', 'ss-btn is-primary'); help.type = 'button'; help.append(icon('help'), document.createTextNode('راهنمای این صفحه'));
        help.addEventListener('click', () => openHelp(null, help)); act.appendChild(help);
        row.append(av, t, act); head.appendChild(row);
        const bar = el('div', 'ss-bar'); const fill = el('span'); fill.style.width = (essential.length ? Math.round(doneEssential * 100 / essential.length) : 100) + '%'; bar.appendChild(fill);
        head.appendChild(bar);
    }
    function renderNav() {
        SECTIONS.forEach((s) => {
            const tone = sectionTone(s.key), d = ui.navBtns[s.key].querySelector('.ss-dot');
            d.className = 'ss-dot' + (tone ? ' is-' + tone : '');
            d.title = tone === 'ok' ? 'کامل است' : tone === 'bad' ? 'نیاز به تکمیل دارد' : tone === 'warn' ? 'توصیه می‌شود کامل شود' : '';
        });
    }

    // ---- 1. checklist ----
    function renderChecklist(host) {
        const s = state.settings;
        host.textContent = '';
        host.appendChild(guide('مراحل راه‌اندازی وب‌سایت', [
            'اول از «اطلاعات پایه» نوع‌های عکاسی، شعبه‌ها، سالن‌ها، شیفت کاری و حساب بانکی را تعریف کنید.',
            'بعد در همین صفحه، از منوی کناری، پرداخت، خدمات و شعبه‌ها را برای سایت تنظیم کنید.',
            'وقتی همهٔ موارد ضروری زیر سبز شد، دکمهٔ «فعال‌کردن وب‌سایت» را بزنید.'
        ]));
        host.appendChild(el('p', 'ss-lead', s.enabled ? 'وب‌سایت فعال است و مشتریان می‌توانند نوبت بگیرند.' : 'وب‌سایت هنوز فعال نیست. موارد ضروری را کامل کنید.'));
        const list = el('div', 'ss-checks');
        s.checklist.forEach((c) => {
            const row = el('div', 'ss-check ' + (c.done ? 'is-done' : c.essential ? 'is-bad' : 'is-warn'));
            row.appendChild(el('span', 'ss-mark', c.done ? '✓' : c.essential ? '!' : '؟'));
            const text = el('div', 'ss-grow');
            text.appendChild(el('strong', '', c.title + (c.essential ? '' : ' (توصیه‌شده)')));
            if (!c.done && c.hint) text.appendChild(el('div', 'ss-muted', c.hint));
            row.appendChild(text);
            if (!c.done) {
                const target = ITEM_SECTION[c.key];
                if (ITEM_PAGE[c.key]) row.appendChild(pageLink(ITEM_PAGE[c.key], 'رفتن به ' + PAGES[ITEM_PAGE[c.key]].label));
                else if (target) { const go = el('button', 'ss-btn is-ghost', 'رفتن به این بخش'); go.type = 'button'; go.addEventListener('click', () => select(target, true)); row.appendChild(go); }
                else if (c.key === 'address') row.appendChild(el('span', 'ss-chip is-warn', 'با پشتیبانی هماهنگ کنید'));
            }
            list.appendChild(row);
        });
        host.appendChild(list);
        const actions = el('div', 'ss-actions');
        actions.appendChild(button(s.enabled ? 'غیرفعال‌کردن وب‌سایت' : 'فعال‌کردن وب‌سایت', s.enabled ? 'is-danger' : 'is-primary', async () => {
            if (s.enabled && !window.confirm('وب‌سایت غیرفعال شود؟ مشتریان دیگر نمی‌توانند نوبت بگیرند.')) return;
            if (!s.enabled && !s.canActivate) { notify('warning', 'ابتدا موارد ضروری چک‌لیست را کامل کنید.'); return; }
            if (await save(call('PUT', '/SiteAdmin/SetEnabled', { enabled: !s.enabled }), s.enabled ? 'وب‌سایت غیرفعال شد.' : 'وب‌سایت فعال شد.')) await reload();
        }));
        if (!s.enabled && !s.canActivate) actions.appendChild(el('span', 'ss-muted', 'تا کامل‌شدن موارد ضروری، فعال‌سازی ممکن نیست.'));
        host.appendChild(actions);
    }

    // ---- 2. payment ----
    function renderPayment(host) {
        const s = state.settings, p = state.payment;
        host.textContent = '';
        host.appendChild(guide('در این بخش چه کنیم؟', [
            'یکی از چهار روش پرداخت را انتخاب کنید. روشی که پیش‌نیازش کامل نیست غیرفعال است و دلیلش زیرش نوشته شده.',
            'مبلغ بیعانه و دو مهلت زمانی را وارد کنید و «ذخیره» را بزنید.',
            'برای روش «رسید» باید حساب بانکی در بخش «حساب‌های بانکی» آماده باشد.'
        ]));
        const current = typeof p.paymentMode === 'number' ? p.paymentMode : (MODE_NUMBER[p.paymentMode] || 0);
        const radios = [];
        const modes = el('div', 'ss-modes'); modes.setAttribute('role', 'radiogroup'); modes.setAttribute('aria-label', 'روش پرداخت');
        MODES.forEach((m) => {
            const usesGateway = m.v === 1 || m.v === 3, usesReceipt = m.v === 2 || m.v === 3;
            const gwBlock = usesGateway && !p.gatewayReady ? p.gatewayUnavailableReason : '';
            const rcBlock = usesReceipt && !(p.usableBankAccounts > 0) ? p.receiptUnavailableReason : '';
            const blocked = gwBlock || rcBlock;
            const r = input('radio', m.v, { name: 'ssMode', checked: m.v === current, disabled: !!blocked });
            const lab = el('label', 'ss-mode' + (blocked ? ' is-blocked' : ''));
            const txt = el('span', 'ss-modetext'); txt.append(el('strong', '', m.label), el('span', 'ss-muted', m.hint));
            lab.append(r, txt);
            modes.appendChild(lab);
            if (blocked) {
                const links = [];
                if (rcBlock) { const g = el('button', 'ss-btn is-ghost', 'تعریف حساب بانکی'); g.type = 'button'; g.addEventListener('click', () => select('banks', true)); links.push(g); }
                if (gwBlock) links.push(pageLink('settings'));
                modes.appendChild(need('warn', 'این روش فعلاً در دسترس نیست', blocked, links));
            }
            radios.push(r);
        });
        host.appendChild(modes);
        const grid = el('div', 'ss-grid is-three');
        const deposit = input('text', toFa(s.depositAmount), { inputMode: 'numeric' });
        const hold = input('text', toFa(s.holdMinutes), { inputMode: 'numeric' });
        const lead = input('text', toFa(s.minLeadMinutes), { inputMode: 'numeric' });
        grid.append(
            field('مبلغ بیعانه (' + unit() + ')', deposit, 'مبلغی که مشتری برای قطعی‌شدن نوبت می‌پردازد. برای همهٔ رزروهای وب‌سایت یکسان است. با روش «بدون پرداخت» لازم نیست.'),
            field('مهلت نگه‌داشتن زمان انتخابی (دقیقه)', hold, 'مشتری بعد از انتخاب ساعت، این‌قدر فرصت دارد پرداخت را کامل کند؛ بعد از آن ساعت دوباره آزاد می‌شود. بین ۵ تا ۱۲۰ دقیقه.'),
            field('حداقل فاصله تا نوبت (دقیقه)', lead, 'نزدیک‌ترین زمانی که مشتری می‌تواند بگیرد. مثلاً ۶۰ یعنی نوبت کمتر از یک ساعت بعد قابل رزرو نیست؛ ۰ یعنی بدون محدودیت.')
        );
        host.appendChild(grid);
        host.appendChild(note('پیامک‌های نوبت از بخش «پیامک وب‌سایت» تنظیم می‌شوند.'));
        const actions = el('div', 'ss-actions');
        actions.appendChild(button('ذخیره', 'is-primary', async () => {
            const chosen = radios.find((r) => r.checked);
            const mode = chosen ? Number(chosen.value) : current;
            if (mode !== current && !(await save(call('PUT', '/SiteAdmin/SavePaymentMode', { paymentMode: mode })))) return;
            if (await save(call('PUT', '/SiteAdmin/SaveSettings', { depositAmount: num(deposit.value), holdMinutes: num(hold.value), minLeadMinutes: num(lead.value) }), 'تنظیمات ذخیره شد.')) await reload();
        }));
        host.appendChild(actions);
    }

    // ---- 3. bank accounts ----
    function renderBanks(host) {
        host.textContent = '';
        host.appendChild(guide('در این بخش چه کنیم؟', [
            'حساب‌ها (صندوق/بانک) را اول در «اطلاعات پایه» تعریف کنید؛ اینجا فقط مشخصات واریز را کامل می‌کنید.',
            'روی «ویرایش» بزنید، نام صاحب حساب، شمارهٔ کارت و شبا را وارد کنید و «نمایش روی سایت» را روشن کنید.',
            'هر حسابی که نمایش داده شود، مشتری به همان واریز می‌کند.'
        ]));
        host.appendChild(need('danger', 'مراقب شمارهٔ کارت و شبا باشید', 'هر تغییر با نام شما، زمان و مقدار قبلی ثبت می‌شود. اگر شماره اشتباه باشد پول مشتری به حساب دیگری می‌رود؛ قبل از ذخیره دوباره بررسی کنید.', []));
        if (!state.banks.length) {
            host.appendChild(need('warn', 'هنوز صندوق یا بانکی تعریف نشده', 'ابتدا از «اطلاعات پایه» یک حساب بانکی یا صندوق اضافه کنید، بعد به همین صفحه برگردید.', [pageLink('basic')]));
        } else {
            host.appendChild(el('p', 'ss-muted', 'برای افزودن حساب تازه یا غیرفعال‌کردن حساب قدیمی، به «اطلاعات پایه» بروید.'));
        }
        state.banks.forEach((b) => {
            const row = sub('ss-bankrow');
            const info = el('div', 'ss-grow');
            info.appendChild(el('strong', '', b.title + (b.itemActive ? '' : ' (غیرفعال)')));
            const parts = b.hasDetails ? [b.ownerName, b.cardMasked, b.shebaMasked].filter(Boolean).join(' · ') : '';
            info.appendChild(el('div', 'ss-muted ss-ltr-iso', b.hasDetails ? parts : 'اطلاعات واریز ثبت نشده'));
            const tag = el('span', 'ss-chip ' + (!b.hasDetails ? 'is-warn' : b.shownOnSite ? 'is-ok' : ''), !b.hasDetails ? 'ناقص' : b.shownOnSite ? 'نمایش روی سایت' : 'مخفی');
            const ed = button('ویرایش', 'is-ghost', async () => editBank(b, row));
            row.append(info, tag, ed);
            host.appendChild(row);
        });
    }
    async function editBank(b, row) {
        const res = await call('GET', '/SiteAdmin/BankAccount?itemId=' + b.itemId);
        if (!res.success || !res.data) { notify('error', res.message || 'دریافت اطلاعات حساب انجام نشد.'); return; }
        const a = res.data;
        row.textContent = ''; row.classList.add('is-editing');
        row.appendChild(el('strong', '', a.title));
        const owner = input('text', a.ownerName, { maxLength: 59 });
        const card = input('text', toFa(a.cardNumber || ''), { inputMode: 'numeric', maxLength: 40, dir: 'ltr' });
        const sheba = input('text', a.sheba || '', { maxLength: 40, dir: 'ltr' });
        const shown = input('checkbox', '', { checked: !!a.shownOnSite });
        const grid = el('div', 'ss-grid is-two');
        grid.append(
            field('نام صاحب حساب', owner, 'همان نامی که مشتری هنگام واریز می‌بیند؛ باید با نام روی کارت یکی باشد.'),
            field('شمارهٔ کارت', card, 'شمارهٔ ۱۶ رقمی کارت. مشتری برای کارت‌به‌کارت از همین شماره استفاده می‌کند.'),
            field('شمارهٔ شبا (با IR یا بدون آن)', sheba, 'اختیاری؛ برای واریز پایا/ساتنا. ۲۴ رقم بعد از IR.'),
            check(shown, 'نمایش روی سایت')
        );
        row.appendChild(grid);
        const actions = el('div', 'ss-actions');
        actions.appendChild(button('ذخیره حساب', 'is-primary', async () => {
            const msg = 'حساب «' + a.title + '» با این مشخصات ذخیره شود؟\nکارت: ' + toEn(card.value) + '\nشبا: ' + sheba.value + '\nپول مشتریان به همین حساب می‌رود.';
            if (!window.confirm(msg)) return;
            if (await save(call('PUT', '/SiteAdmin/SaveBankAccount', { itemId: a.itemId, ownerName: owner.value.trim(), cardNumber: toEn(card.value).trim(), sheba: sheba.value.trim(), shownOnSite: shown.checked }), 'حساب ذخیره شد.')) await reload();
        }));
        actions.appendChild(button('انصراف', 'is-ghost', async () => reload()));
        row.appendChild(actions);
    }

    // ---- 4. services ----
    function patternOptions(select, selected, empty) {
        select.textContent = '';
        if (empty) { const o = el('option', '', empty); o.value = ''; select.appendChild(o); }
        state.catalog.patterns.filter((p) => p.active || String(p.id) === String(selected)).forEach((p) => {
            const o = el('option', '', p.title); o.value = p.id; select.appendChild(o);
        });
        select.value = selected == null ? '' : String(selected);
    }
    function thumbs(topicItemId, guids) {
        const box = el('div', 'ss-thumbs');
        guids.forEach((g) => {
            const t = el('div', 'ss-thumb');
            const img = el('img'); img.alt = 'نمونه‌کار'; showImage(img, g);
            const del = el('button', '', '×'); del.type = 'button'; del.setAttribute('aria-label', 'حذف نمونه‌کار');
            del.addEventListener('click', async () => { if (window.confirm('این نمونه‌کار حذف شود؟') && await save(call('DELETE', '/SiteAdmin/DeleteMedia?publicId=' + encodeURIComponent(g)))) await reload(); });
            t.append(img, del); box.appendChild(t);
        });
        return box;
    }
    function picker(label, purpose, topicItemId) {
        const f = el('input'); f.type = 'file'; f.accept = 'image/jpeg,image/png,image/webp'; f.hidden = true;
        const b = button(label, 'is-ghost', async () => f.click());
        f.addEventListener('change', async () => {
            const file = f.files && f.files[0];
            if (!file) return;
            const form = new FormData();
            form.append('Purpose', String(purpose));
            if (topicItemId) form.append('TopicItemId', String(topicItemId));
            form.append('File', file, file.name);
            if (await save(upload(form), 'تصویر ذخیره شد.')) await reload();
        });
        const w = el('span'); w.append(b, f);
        return w;
    }
    function renderServices(host) {
        host.textContent = '';
        host.appendChild(guide('در این بخش چه کنیم؟', [
            'نوع‌های عکاسی (مثل پرتره، عروسی) را در «اطلاعات پایه» به‌عنوان نوع پروژه تعریف کنید؛ اینجا فهرست‌شان می‌آید.',
            'برای هر نوع «نمایش روی سایت» را روشن، الگوی فرم را انتخاب و توضیح کوتاه برای مشتری را بنویسید، بعد «ذخیره».',
            'تا ۱۲ نمونه‌کار برای هر نوع اضافه کنید و لوگوی سایت را بگذارید.'
        ]));
        const topics = state.catalog.topics.filter((t) => t.itemActive);
        if (!topics.length) host.appendChild(need('warn', 'هنوز نوع عکاسی فعالی تعریف نشده', 'نوع‌های عکاسی از «اطلاعات پایه» می‌آیند. یک نوع پروژهٔ فعال بسازید و برگردید.', [pageLink('basic')]));
        else host.appendChild(note('هر نوعی که «نمایش روی سایت» داشته باشد روی سایت دیده می‌شود. نوع تازه را در «اطلاعات پایه» بسازید.'));
        const logo = sub();
        logo.appendChild(el('strong', '', 'لوگوی سایت'));
        logo.appendChild(el('p', 'ss-muted', 'بالای صفحهٔ سایت مشتری نشان داده می‌شود. تصویر JPG، PNG یا WebP.'));
        if (state.catalog.logo) { const t = el('div', 'ss-thumbs'); const th = el('div', 'ss-thumb'); const img = el('img'); img.alt = 'لوگو'; showImage(img, state.catalog.logo); th.appendChild(img); t.appendChild(th); logo.appendChild(t); }
        logo.appendChild(picker(state.catalog.logo ? 'تعویض لوگو' : 'انتخاب لوگو', 1, null));
        host.appendChild(logo);
        topics.forEach((t) => {
            const box = sub();
            const top = el('div', 'ss-row'); top.append(el('strong', 'ss-grow', t.title), el('span', 'ss-chip ' + (t.shown && t.patternId != null ? 'is-ok' : 'is-warn'), t.shown ? (t.patternId != null ? 'روی سایت' : 'الگو انتخاب نشده') : 'مخفی'));
            box.appendChild(top);
            const shown = input('checkbox', '', { checked: t.shown });
            const pattern = el('select'); patternOptions(pattern, t.patternId, 'الگوی فرم را انتخاب کنید');
            const patternBox = el('div'); patternBox.append(pattern, patternSummary(pattern));
            const desc = el('textarea'); desc.maxLength = 500; desc.rows = 2; desc.value = t.description || '';
            const grid = el('div', 'ss-grid');
            grid.append(check(shown, 'نمایش روی سایت'),
                field('الگوی فرم', patternBox, 'تعیین می‌کند چه اطلاعاتی از مشتری گرفته شود (مثلاً اطلاعات کودک یا فقط یک نفر). در همه شعبه‌ها و سالن‌ها همین الگو استفاده می‌شود. «پیش‌نمایش فرم» آن را همان‌طور که مشتری می‌بیند نشان می‌دهد.'),
                field('توضیح کوتاه برای مشتری', desc, 'یکی دو جمله دربارهٔ این خدمت که زیر نامش در سایت نشان داده می‌شود. حداکثر ۵۰۰ نویسه.'));
            box.appendChild(grid);
            const actions = el('div', 'ss-actions');
            actions.appendChild(button('ذخیره', 'is-primary', async () => {
                if (await save(call('PUT', '/SiteAdmin/SaveTopic', { itemId: t.itemId, shown: shown.checked, description: desc.value.trim(), patternId: pattern.value ? Number(pattern.value) : null, sortOrder: t.sortOrder }), 'ذخیره شد.')) await reload();
            }));
            box.appendChild(actions);
            if (t.patternId != null || t.shown) {
                box.appendChild(el('h3', '', 'نمونه‌کارها (حداکثر ۱۲ تصویر)'));
                box.appendChild(thumbs(t.itemId, t.samples));
                box.appendChild(picker('افزودن نمونه‌کار', 2, t.itemId));
            }
            host.appendChild(box);
        });
    }

    // ---- 5. branches and halls ----
    function renderPlaces(host) {
        host.textContent = '';
        host.appendChild(guide('در این بخش چه کنیم؟', [
            'شعبه‌ها و سالن‌ها را در «اطلاعات پایه» تعریف کنید؛ اینجا فقط شهر و نشانی شعبه را کامل می‌کنید.',
            'برای هر سالن، نوع‌های عکاسی را که می‌پذیرد روشن و در صورت نیاز طول هر نوبت را وارد کنید. فرم مشتری از الگوی نوع عکاسی می‌آید و به شعبه و سالن بستگی ندارد.',
            'شیفت و ساعت کاری سالن را در «اطلاعات پایه ← تنظیم تقویم و شیفت‌های کاری سالن» ثبت کنید؛ بدون شیفت مشتری نوبتی نمی‌بیند.'
        ]));
        host.appendChild(el('div', 'ss-need-actions ss-topactions')).appendChild(pageLink('basic', 'ثبت شیفت و سالن در اطلاعات پایه'));
        const locs = state.catalog.locations.filter((l) => l.itemActive);
        if (!locs.length) host.appendChild(need('warn', 'هنوز شعبه‌ای تعریف نشده', 'شعبه بدون شهر و آدرس روی سایت نمایش داده نمی‌شود. ابتدا شعبه و سالن را در «اطلاعات پایه» بسازید.', [pageLink('basic')]));
        locs.forEach((l) => {
            const box = sub();
            const top = el('div', 'ss-row'); top.append(el('strong', 'ss-grow', 'شعبه ' + l.title), el('span', 'ss-chip ' + (l.city && l.address ? 'is-ok' : 'is-warn'), l.city && l.address ? 'کامل' : 'شهر یا نشانی ناقص'));
            box.appendChild(top);
            const city = input('text', l.city, { maxLength: 59 });
            const addr = el('textarea'); addr.maxLength = 500; addr.rows = 2; addr.value = l.address || '';
            const grid = el('div', 'ss-grid is-two');
            grid.append(field('شهر', city, 'شعبه‌ای که شهر یا نشانی ندارد روی سایت نمایش داده نمی‌شود.'), field('نشانی', addr, 'نشانی کامل که مشتری برای رسیدن به آتلیه می‌بیند.'));
            box.appendChild(grid);
            const actions = el('div', 'ss-actions');
            actions.appendChild(button('ذخیره شعبه', 'is-primary', async () => {
                if (await save(call('PUT', '/SiteAdmin/SaveLocation', { itemId: l.itemId, city: city.value.trim(), address: addr.value.trim() }), 'شعبه ذخیره شد.')) await reload();
            }));
            box.appendChild(actions);
            const halls = state.catalog.halls.filter((h) => h.itemActive && h.locationId === l.itemId);
            if (!halls.length) box.appendChild(need('warn', 'این شعبه سالن فعال ندارد', 'یک سالن زیر این شعبه در «اطلاعات پایه» تعریف کنید تا قابل رزرو شود.', [pageLink('basic')]));
            halls.forEach((h) => box.appendChild(hallBox(h)));
            host.appendChild(box);
        });
    }
    function hallBox(h) {
        const box = sub('is-inner');
        box.appendChild(el('h3', '', 'سالن ' + h.title));
        const shownTopics = state.catalog.topics.filter((t) => t.itemActive && t.shown);
        if (!shownTopics.length) box.appendChild(need('warn', 'نوع عکاسیِ نمایش‌داده‌شده‌ای نیست', 'ابتدا در بخش «خدمات و نمونه‌کار» یک نوع عکاسی را روی سایت نمایش دهید.', []));
        shownTopics.forEach((t) => {
            const row = h.topics.find((x) => x.topicItemId === t.itemId);
            const on = input('checkbox', '', { checked: !!(row && row.active) });
            const slot = input('text', row && row.slotMinutes ? toFa(row.slotMinutes) : '', { inputMode: 'numeric', placeholder: 'مثلاً ۶۰ (خالی = طول شیفت)' });
            const grid = el('div', 'ss-grid is-two');
            grid.append(field('طول هر نوبت (دقیقه)', slot, 'سالن به بازه‌هایی با همین طول تقسیم می‌شود. اگر خالی بماند، کل شیفت یک نوبت است.'));
            const wrap = el('div', 'ss-hallrow'); wrap.append(check(on, t.title + ' در این سالن پذیرفته می‌شود'), grid);
            const actions = el('div', 'ss-actions');
            actions.appendChild(button('ذخیره', 'is-ghost', async () => {
                const minutes = slot.value.trim() ? num(slot.value) : null;
                if (await save(call('PUT', '/SiteAdmin/SaveHallTopic', { hallId: h.itemId, topicItemId: t.itemId, active: on.checked, slotMinutes: minutes }), 'ذخیره شد.')) await reload();
            }));
            wrap.appendChild(actions); box.appendChild(wrap);
        });
        return box;
    }

    // ---- 6. patterns ----
    // What each fixed path asks the customer. Mirrors the website (website/src/steps/meta.ts and FormSteps.tsx): keep the texts in step.
    // The path belongs to the photography type only; branch and hall never change it.
    const ONE_PERSON = [
        { title: 'جنسیت', help: 'جنسیت شخصی که عکاسی برای او انجام می‌شود را انتخاب کنید.', choices: ['آقا', 'خانم'] },
        { title: 'نام و نام خانوادگی', help: 'نام و نام خانوادگی را وارد کنید.', name: true },
        { title: 'تاریخ تولد', help: 'تاریخ تولد را به شمسی انتخاب کنید.', birth: true }
    ];
    const ONE_PERSON_ASKS = ['آقا یا خانم', 'نام و نام خانوادگی', 'تاریخ تولد'];
    const FLOWS = {
        child: {
            about: 'هم اطلاعات کودک و هم اطلاعات یکی از والدین گرفته می‌شود.',
            asks: ['نام کودک', 'تاریخ تولد کودک', 'دختر یا پسر', 'پدر یا مادر', 'نام والد', 'تاریخ تولد والد'],
            child: true,
            steps: [
                { title: 'نام کودک', help: 'نام و نام خانوادگی کودک را وارد کنید.', name: true },
                { title: 'تاریخ تولد کودک', help: 'تاریخ تولد را به شمسی انتخاب کنید.', birth: true },
                { title: 'جنسیت کودک', choices: ['پسر', 'دختر'] },
                { title: 'پدر یا مادر', help: 'مشخصات یکی از والدین برای ثبت نوبت کافی است.', choices: ['پدر', 'مادر'] },
                { title: 'نام و نام خانوادگی والد', help: 'نام و نام خانوادگی پدر یا مادر را وارد کنید.', name: true },
                { title: 'تاریخ تولد والد', help: 'تاریخ تولد را به شمسی انتخاب کنید.', birth: true }
            ]
        },
        family: { about: 'فقط اطلاعات یک نفر از خانواده (آقا یا خانم) گرفته می‌شود.', asks: ONE_PERSON_ASKS, steps: ONE_PERSON },
        maternity: { about: 'مثل خانوادگی: فقط اطلاعات یک نفر (آقا یا خانم) گرفته می‌شود.', asks: ONE_PERSON_ASKS, steps: ONE_PERSON },
        portrait: { about: 'اطلاعات همان شخصی که عکاسی برای او انجام می‌شود گرفته می‌شود.', asks: ONE_PERSON_ASKS, steps: ONE_PERSON }
    };
    const MOBILE_STEP = { title: 'شماره همراه', help: 'کد تأیید به همین شماره ارسال می‌شود.', mobile: true, common: true };
    const patternById = (id) => state.catalog.patterns.find((p) => String(p.id) === String(id));

    // The path's own questions as a numbered strip, between the steps every path shares.
    function flowStrip(key) {
        const flow = FLOWS[key];
        const ol = el('ol', 'ss-flow');
        ol.setAttribute('aria-label', 'مراحل فرم');
        ol.appendChild(el('li', 'is-common', 'نوع عکاسی تا ساعت'));
        flow.asks.forEach((a) => ol.appendChild(el('li', 'is-own', a)));
        ol.appendChild(el('li', 'is-common', 'موبایل و پرداخت'));
        return ol;
    }
    function noChildBadge(flow) {
        return el('span', 'ss-chip ' + (flow.child ? 'is-warn' : 'is-ok'), flow.child ? 'اطلاعات کودک گرفته می‌شود' : 'اطلاعات کودک گرفته نمی‌شود');
    }

    // Under a type's pattern select: what the chosen path asks, and a preview. Follows the select before it is saved.
    function patternSummary(select) {
        const box = el('div', 'ss-patsum');
        const draw = () => {
            box.textContent = '';
            const p = patternById(select.value);
            const flow = p && FLOWS[p.key];
            if (!flow) { box.appendChild(el('span', 'ss-muted', 'بدون الگو، این نوع روی سایت نمایش داده نمی‌شود.')); return; }
            const line = el('div', 'ss-patsum-line');
            line.append(noChildBadge(flow), el('span', 'ss-muted', 'از مشتری: ' + flow.asks.join('، ')));
            box.append(line, button('پیش‌نمایش فرم', 'is-light is-small', async () => openPreview(p)));
        };
        select.addEventListener('change', draw);
        draw();
        return box;
    }

    // A phone-sized walk through the path, built like the website's steps. Nothing is saved or sent.
    let dialog = null;
    function openPreview(p) {
        const flow = FLOWS[p.key];
        const steps = flow.steps.concat([MOBILE_STEP]);
        if (dialog) dialog.remove();
        dialog = el('dialog', 'ss-preview');
        dialog.setAttribute('aria-labelledby', 'ssPreviewTitle');
        const head = el('div', 'ss-preview-head');
        const h = el('h3', '', 'پیش‌نمایش فرم «' + p.title + '»'); h.id = 'ssPreviewTitle';
        const close = el('button', 'ss-preview-close', '×'); close.type = 'button'; close.setAttribute('aria-label', 'بستن پیش‌نمایش');
        close.addEventListener('click', () => dialog.close());
        head.append(h, close);
        const intro = el('p', 'ss-muted', 'مشتری پیش از این مراحل نوع عکاسی، شعبه، سالن، تاریخ و ساعت را انتخاب کرده است. این فقط نمایش است و چیزی ثبت نمی‌شود.');

        const body = el('div', 'ss-preview-body');
        const list = el('ol', 'ss-preview-steps');
        const phone = el('div', 'ss-phone');
        body.append(list, phone);
        dialog.append(head, intro, body);
        root.appendChild(dialog);
        dialog.addEventListener('close', () => { dialog.remove(); dialog = null; });
        dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

        let at = 0;
        const items = steps.map((st, i) => {
            const b = el('button', '', st.title); b.type = 'button';
            if (st.common) b.appendChild(el('small', '', 'مشترک همه الگوها'));
            b.addEventListener('click', () => show(i));
            const li = el('li', st.common ? 'is-common' : ''); li.appendChild(b); list.appendChild(li);
            return b;
        });

        function show(i) {
            at = i;
            const st = steps[i];
            items.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
            phone.textContent = '';
            const top = el('div', 'ss-phone-top', 'مرحله ' + toFa(i + 1) + ' از ' + toFa(steps.length));
            const bar = el('div', 'ss-phone-bar'); const fill = el('span'); fill.style.width = Math.round(((i + 1) / steps.length) * 100) + '%'; bar.appendChild(fill);
            phone.append(top, bar, el('h4', '', st.title));
            if (st.help) phone.appendChild(el('p', 'ss-phone-help', st.help));
            const form = el('div', 'ss-phone-form');
            const next = () => { if (at < steps.length - 1) show(at + 1); };
            if (st.choices) {
                st.choices.forEach((c) => { const b = el('button', 'ss-phone-choice', c); b.type = 'button'; b.addEventListener('click', next); form.appendChild(b); });
            } else if (st.name) {
                form.append(fakeField('نام'), fakeField('نام خانوادگی'));
            } else if (st.birth) {
                const row = el('div', 'ss-phone-birth');
                row.append(fakeField('روز', '۱'), fakeField('ماه', 'فروردین'), fakeField('سال', '۱۴۰۰'));
                form.appendChild(row);
            } else if (st.mobile) {
                const f = fakeField('شماره همراه', '۰۹۱۲۰۰۰۰۰۰۰'); f.querySelector('input').dir = 'ltr'; form.appendChild(f);
            }
            phone.appendChild(form);
            const nav = el('div', 'ss-phone-nav');
            const back = el('button', 'ss-btn', 'مرحله قبل'); back.type = 'button'; back.disabled = i === 0; back.addEventListener('click', () => show(at - 1));
            nav.appendChild(back);
            if (!st.choices) {
                const go = el('button', 'ss-btn is-primary', i === steps.length - 1 ? 'دریافت کد' : 'ادامه'); go.type = 'button';
                go.disabled = i === steps.length - 1; go.addEventListener('click', next);
                nav.appendChild(go);
            }
            phone.appendChild(nav);
            if (st.mobile) phone.appendChild(el('p', 'ss-phone-help', 'بعد از این: کد تأیید و پرداخت، مثل همه الگوها.'));
        }
        function fakeField(label, placeholder) {
            const l = el('label', 'ss-phone-field');
            const i = el('input'); i.type = 'text'; i.placeholder = placeholder || ''; i.setAttribute('aria-label', label);
            l.append(el('span', '', label), i);
            return l;
        }
        show(0);
        dialog.showModal();
        items[0].focus();
    }

    function renderPatterns(host) {
        host.textContent = '';
        host.appendChild(guide('در این بخش چه کنیم؟', [
            'هر نوع عکاسی یکی از این چهار الگو را دارد (در بخش «خدمات و نمونه‌کار»). الگو فقط تعیین می‌کند چه اطلاعاتی از مشتری گرفته شود؛ شعبه و سالن آن را عوض نمی‌کنند.',
            'برای دیدن فرم همان‌طور که مشتری می‌بیند، «پیش‌نمایش فرم» را بزنید.',
            'در صورت نیاز نام نمایشی الگو را عوض کنید. فقط الگویی را غیرفعال کنید که مطمئنید استفاده نمی‌شود.'
        ]));
        state.catalog.patterns.forEach((p) => {
            const flow = FLOWS[p.key];
            const box = sub('ss-pattern');
            const top = el('div', 'ss-row');
            top.append(el('strong', 'ss-grow', p.title), noChildBadge(flow || {}), el('span', 'ss-chip ' + (p.active ? 'is-ok' : 'is-warn'), p.active ? 'فعال' : 'غیرفعال'));
            if (flow) top.appendChild(button('پیش‌نمایش فرم', 'is-light is-small', async () => openPreview(p)));
            box.appendChild(top);
            if (flow) {
                box.appendChild(el('p', 'ss-muted', flow.about + (flow.child ? '' : ' در پرونده، آقا به‌عنوان پدر و خانم به‌عنوان مادر خانواده ثبت می‌شود.')));
                box.appendChild(flowStrip(p.key));
            }

            const users = state.catalog.topics.filter((t) => t.itemActive && String(t.patternId) === String(p.id));
            const used = el('div', 'ss-keys');
            used.appendChild(el('span', 'ss-muted', users.length ? 'نوع‌های عکاسی با این الگو:' : 'هنوز هیچ نوع عکاسی از این الگو استفاده نمی‌کند.'));
            users.forEach((t) => used.appendChild(el('span', 'ss-chip', t.title + (t.shown ? '' : ' (مخفی)'))));
            box.appendChild(used);
            if (!p.active && users.length) box.appendChild(need('warn', 'این الگو غیرفعال است', 'نوع‌های عکاسی بالا تا وقتی الگو فعال نشود یا الگوی دیگری نگیرند روی سایت نمایش داده نمی‌شوند.', []));

            const row = el('div', 'ss-patternrow is-edit');
            const title = input('text', p.title, { maxLength: 59 });
            const on = input('checkbox', '', { checked: p.active });
            row.append(field('نام نمایشی', title, 'نامی که شما و مشتری برای این الگو می‌بینید. مسیر فرم با تغییر نام عوض نمی‌شود.'), check(on, 'فعال'),
                button('ذخیره', 'is-ghost', async () => {
                    if (on.checked === false && users.length && !window.confirm('با غیرفعال‌کردن این الگو، ' + toFa(users.length) + ' نوع عکاسی از سایت برداشته می‌شود. ادامه می‌دهید؟')) return;
                    if (await save(call('PUT', '/SiteAdmin/SavePattern', { id: p.id, title: title.value.trim(), active: on.checked }), 'ذخیره شد.')) await reload();
                }));
            box.appendChild(row);
            host.appendChild(box);
        });
    }

    // ---- 7. SMS ----
    function renderSms(host) {
        host.textContent = '';
        host.appendChild(guide('در این بخش چه کنیم؟', [
            'برای هر رویداد، روشن/خاموش بودن و متن پیامک را تعیین کنید. کلیدهای داخل {{ }} خودکار با اطلاعات نوبت پر می‌شوند.',
            'شمارهٔ منشی یا مسئول را برای دریافت خبر «درخواست جدید» بنویسید.',
            'پیامک «قطعی شدن نوبت» از «اطلاعات پایه ← تنظیمات پیام‌های هر نوع پروژه» روشن می‌شود، نه از این صفحه.'
        ]));
        host.appendChild(note('این پیامک‌ها هنگام ثبت رزرو صف می‌شوند و بعد ارسال می‌شوند؛ خرابی پیامک نوبت را خراب نمی‌کند.'));
        const missing = state.settings.checklist.find((c) => c.key === 'finalized-sms' && !c.done);
        if (missing) host.appendChild(need('warn', 'پیامک «قطعی شدن نوبت» برای بعضی نوع‌ها خاموش است', missing.hint, [pageLink('basic')]));
        const sms = state.sms;
        const rows = [];
        sms.messages.forEach((m) => {
            const box = sub();
            const on = input('checkbox', '', { checked: m.enabled });
            box.appendChild(check(on, m.title + ' — به ' + m.audience));
            const text = el('textarea'); text.rows = 3; text.maxLength = 500; text.value = m.text;
            box.appendChild(field('متن پیامک', text, 'کلیدهای نمایش‌داده‌شده زیر را همان‌طور که هستند (با {{ }}) در متن بگذارید تا هنگام ارسال جایگزین شوند.'));
            const keys = el('div', 'ss-keys'); keys.appendChild(el('span', 'ss-muted', 'کلیدها: '));
            m.placeholders.forEach((p) => {
                const k = el('button', 'ss-key', '{{' + p + '}}'); k.type = 'button'; k.title = 'افزودن به متن';
                k.addEventListener('click', () => { const pos = text.selectionStart == null ? text.value.length : text.selectionStart; text.value = text.value.slice(0, pos) + '{{' + p + '}}' + text.value.slice(pos); text.focus(); });
                keys.appendChild(k);
            });
            box.appendChild(keys);
            const actions = el('div', 'ss-actions'); actions.appendChild(button('بازگشت به متن پیش‌فرض', 'is-ghost', async () => { text.value = m.defaultText; })); box.appendChild(actions);
            host.appendChild(box);
            rows.push({ kind: m.kind, on, text });
        });
        const nums = el('textarea'); nums.rows = 2; nums.value = toFa(sms.staffNumbers);
        nums.placeholder = 'مثلاً ۰۹۱۲۱۲۳۴۵۶۷ (هر شماره در یک خط)';
        const box = sub();
        box.appendChild(field('شماره‌های دریافت «درخواست جدید» (حداکثر ۵ شماره)', nums, 'وقتی مشتری درخواستی ثبت می‌کند، به این شماره‌ها پیامک می‌رسد. معمولاً موبایل منشی؛ هر شماره در یک خط.'));
        host.appendChild(box);
        const actions = el('div', 'ss-actions');
        actions.appendChild(button('ذخیره پیامک‌ها', 'is-primary', async () => {
            const body = { messages: rows.map((r) => ({ kind: r.kind, text: r.text.value.trim(), enabled: r.on.checked })), staffNumbers: toEn(nums.value) };
            if (await save(call('PUT', '/SiteAdmin/SaveSmsSettings', body), 'پیامک‌ها ذخیره شد.')) await reload();
        }));
        host.appendChild(actions);
    }

    // ---- load and paint ----
    function paint() {
        urls.splice(0).forEach((u) => URL.revokeObjectURL(u));
        renderHeader(); renderNav();
        SECTIONS.forEach((s) => s.render(ui.bodies[s.key]));
    }
    async function reload() {
        const my = ++state.seq;
        const [s, p, c, b, m] = await Promise.all([call('GET', '/SiteAdmin/Settings'), call('GET', '/SiteAdmin/PaymentSettings'), call('GET', '/SiteAdmin/Catalog'), call('GET', '/SiteAdmin/BankAccounts'), call('GET', '/SiteAdmin/SmsSettings')]);
        if (my !== state.seq) return;
        const failed = [s, p, c, b, m].find((x) => !x.success);
        if (failed) {
            const host = ui.bodies[state.current] || ui.bodies.setup;
            host.textContent = '';
            const box = el('div', 'ss-need is-danger'); box.setAttribute('role', 'alert');
            const body = el('div', 'ss-need-body'); body.append(el('strong', '', 'دریافت تنظیمات انجام نشد'), el('p', '', failed.message || 'دوباره تلاش کنید.'));
            const retry = el('button', 'ss-btn is-ghost', 'تلاش دوباره'); retry.type = 'button'; retry.addEventListener('click', () => { host.textContent = 'در حال بارگذاری…'; reload(); });
            box.append(body, retry); host.appendChild(box);
            return;
        }
        state.settings = s.data; state.payment = p.data; state.catalog = c.data; state.banks = Array.isArray(b.data) ? b.data : []; state.sms = m.data;
        paint();
    }
    buildShell();
    reload();
})();
