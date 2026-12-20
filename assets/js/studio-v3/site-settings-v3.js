/* Booking-website settings (SiteSettings.aspx), administrator only — the API (/SiteAdmin/*) enforces it again.
   Sections: setup checklist and on/off · payment · bank accounts · services (project types, samples, logo) · branches and halls · form paths.
   API only through ajaxAuthCall (MasPage.Master); every API string goes in through textContent/value, never innerHTML. */
(function () {
    'use strict';
    const root = document.getElementById('siteSettingsApp');
    if (!root) return;

    const MODES = [
        { v: 0, label: 'بدون پرداخت (نوبت بلافاصله ثبت می‌شود)' },
        { v: 2, label: 'فقط آپلود رسید کارت به کارت' },
        { v: 1, label: 'فقط درگاه پرداخت آنلاین' },
        { v: 3, label: 'مشتری بین رسید و درگاه انتخاب کند' }
    ];
    const MODE_NUMBER = { NoPayment: 0, Gateway: 1, Receipt: 2, Both: 3 };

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

    const state = { settings: null, payment: null, catalog: null, banks: [], sms: null };

    function field(label, input) { const w = el('label', 'ss-field', label); w.appendChild(input); return w; }
    function input(type, value, extra) {
        const i = el('input');
        i.type = type; i.value = value == null ? '' : value;
        Object.assign(i, extra || {});
        return i;
    }
    function button(text, cls, onClick) {
        const b = el('button', 'sr-btn' + (cls ? ' ' + cls : ''), text);
        b.type = 'button';
        b.addEventListener('click', async () => { b.disabled = true; try { await onClick(b); } finally { b.disabled = false; } });
        return b;
    }
    const unit = () => (state.settings && state.settings.isToman ? 'تومان' : 'ریال');
    // The public picture answers only while the site is on; the panel reads its own copy with the session token.
    const urls = [];
    function showImage(img, guid) {
        ajaxAuthCall('GET', '/SiteAdmin/Media?publicId=' + encodeURIComponent(guid), null, (blob) => {
            if (!(blob instanceof Blob) || !/^image\//.test(blob.type)) return;
            const u = URL.createObjectURL(blob); urls.push(u); img.src = u;
        }, () => {}, true, true);
    }

    // ---- 1. checklist ----
    function renderChecklist(host) {
        const s = state.settings;
        host.textContent = '';
        host.appendChild(el('h2', '', 'راه‌اندازی وب‌سایت'));
        host.appendChild(el('p', 'ss-hint', s.enabled ? 'وب‌سایت فعال است و مشتریان می‌توانند نوبت بگیرند.' : 'وب‌سایت هنوز فعال نیست. موارد ضروری را کامل کنید.'));
        s.checklist.forEach((c) => {
            const row = el('div', 'ss-check ' + (c.done ? 'is-done' : c.essential ? '' : 'is-warn'));
            row.appendChild(el('span', 'ss-mark', c.done ? '✓' : c.essential ? '!' : '؟'));
            const text = el('div');
            text.appendChild(el('strong', '', c.title + (c.essential ? '' : ' (توصیه‌شده)')));
            if (!c.done && c.hint) text.appendChild(el('div', 'ss-hint', c.hint));
            row.appendChild(text);
            host.appendChild(row);
        });
        const actions = el('div', 'ss-actions');
        actions.appendChild(button(s.enabled ? 'غیرفعال‌کردن وب‌سایت' : 'فعال‌کردن وب‌سایت', s.enabled ? 'is-danger' : '', async () => {
            if (s.enabled && !window.confirm('وب‌سایت غیرفعال شود؟ مشتریان دیگر نمی‌توانند نوبت بگیرند.')) return;
            if (!s.enabled && !s.canActivate) { notify('warning', 'ابتدا موارد ضروری چک‌لیست را کامل کنید.'); return; }
            if (await save(call('PUT', '/SiteAdmin/SetEnabled', { enabled: !s.enabled }), s.enabled ? 'وب‌سایت غیرفعال شد.' : 'وب‌سایت فعال شد.')) await reload();
        }));
        host.appendChild(actions);
    }

    // ---- 2. payment ----
    function renderPayment(host) {
        const s = state.settings, p = state.payment;
        host.textContent = '';
        host.appendChild(el('h2', '', 'پرداخت و زمان‌بندی'));
        const current = typeof p.paymentMode === 'number' ? p.paymentMode : (MODE_NUMBER[p.paymentMode] || 0);
        const radios = [];
        MODES.forEach((m) => {
            const usesGateway = m.v === 1 || m.v === 3, usesReceipt = m.v === 2 || m.v === 3;
            const blocked = (usesGateway && !p.gatewayReady ? p.gatewayUnavailableReason : '') || (usesReceipt && !(p.usableBankAccounts > 0) ? p.receiptUnavailableReason : '');
            const lab = el('label', 'ss-inline');
            const r = input('radio', m.v, { name: 'ssMode', checked: m.v === current, disabled: !!blocked });
            lab.append(r, el('span', '', m.label));
            host.appendChild(lab);
            if (blocked) host.appendChild(el('div', 'ss-hint', blocked));
            radios.push(r);
        });
        const grid = el('div', 'ss-grid is-two');
        const deposit = input('text', toFa(s.depositAmount), { inputMode: 'numeric' });
        const hold = input('text', toFa(s.holdMinutes), { inputMode: 'numeric' });
        const lead = input('text', toFa(s.minLeadMinutes), { inputMode: 'numeric' });
        grid.append(field('مبلغ بیعانه (' + unit() + ')', deposit), field('مهلت نگه‌داشتن زمان انتخابی (دقیقه)', hold),
            field('حداقل فاصله تا نوبت (دقیقه)', lead));
        host.appendChild(grid);
        host.appendChild(el('p', 'ss-hint', 'مبلغ بیعانه برای همه رزروهای وب‌سایت یکسان است. پیامک‌های نوبت از بخش پیامک آتلیه تنظیم می‌شوند.'));
        host.appendChild(button('ذخیره', '', async () => {
            const chosen = radios.find((r) => r.checked);
            const mode = chosen ? Number(chosen.value) : current;
            if (mode !== current && !(await save(call('PUT', '/SiteAdmin/SavePaymentMode', { paymentMode: mode })))) return;
            if (await save(call('PUT', '/SiteAdmin/SaveSettings', { depositAmount: num(deposit.value), holdMinutes: num(hold.value), minLeadMinutes: num(lead.value) }), 'تنظیمات ذخیره شد.')) await reload();
        }));
    }

    // ---- 3. bank accounts ----
    function renderBanks(host) {
        host.textContent = '';
        host.appendChild(el('h2', '', 'حساب‌های بانکی برای دریافت رسید'));
        host.appendChild(el('p', 'ss-hint', 'شماره کارت و شبا فقط توسط مدیر تغییر می‌کند و هر تغییر با نام، زمان و مقدار قبلی ثبت می‌شود. تغییر نادرست یعنی پول مشتری به حساب دیگری می‌رود؛ قبل از ذخیره دوباره بررسی کنید.'));
        if (!state.banks.length) host.appendChild(el('p', 'ss-hint', 'هنوز صندوق یا بانکی تعریف نشده؛ ابتدا از «اطلاعات پایه» اضافه کنید.'));
        state.banks.forEach((b) => {
            const row = el('div', 'ss-sub');
            row.appendChild(el('strong', '', b.title + (b.itemActive ? '' : ' (غیرفعال)')));
            row.appendChild(el('div', 'ss-hint', b.hasDetails ? [b.ownerName, b.cardMasked, b.shebaMasked].filter(Boolean).join(' · ') + (b.shownOnSite ? ' · نمایش روی سایت' : ' · مخفی') : 'اطلاعاتی ثبت نشده'));
            row.appendChild(button('ویرایش', 'is-ghost', async () => editBank(b, row)));
            host.appendChild(row);
        });
    }
    async function editBank(b, row) {
        const res = await call('GET', '/SiteAdmin/BankAccount?itemId=' + b.itemId);
        if (!res.success || !res.data) { notify('error', res.message || 'دریافت اطلاعات حساب انجام نشد.'); return; }
        const a = res.data;
        row.textContent = '';
        row.appendChild(el('strong', '', a.title));
        const owner = input('text', a.ownerName, { maxLength: 59 });
        const card = input('text', toFa(a.cardNumber || ''), { inputMode: 'numeric', maxLength: 40, dir: 'ltr' });
        const sheba = input('text', a.sheba || '', { maxLength: 40, dir: 'ltr' });
        const shown = input('checkbox', '', { checked: !!a.shownOnSite });
        const grid = el('div', 'ss-grid');
        const lab = el('label', 'ss-inline'); lab.append(shown, el('span', '', 'نمایش روی سایت'));
        grid.append(field('نام صاحب حساب', owner), field('شماره کارت', card), field('شماره شبا (با IR یا بدون آن)', sheba), lab);
        row.appendChild(grid);
        const actions = el('div', 'ss-actions');
        actions.appendChild(button('ذخیره حساب', '', async () => {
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
            del.addEventListener('click', async () => { if (window.confirm('این نمونه‌کار حذف شود؟') && await save(call('DELETE', '/SiteAdmin/DeleteMedia?publicId=' + g))) await reload(); });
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
        host.appendChild(el('h2', '', 'خدمات و نمونه‌کار'));
        host.appendChild(el('p', 'ss-hint', 'هر نوع عکاسی که روشن شود روی سایت نمایش داده می‌شود. نوع‌های جدید را در «اطلاعات پایه» تعریف کنید.'));
        const logo = el('div', 'ss-sub');
        logo.appendChild(el('strong', '', 'لوگوی سایت'));
        if (state.catalog.logo) { const t = el('div', 'ss-thumbs'); const th = el('div', 'ss-thumb'); const img = el('img'); img.alt = 'لوگو'; showImage(img, state.catalog.logo); th.appendChild(img); t.appendChild(th); logo.appendChild(t); }
        logo.appendChild(picker(state.catalog.logo ? 'تعویض لوگو' : 'انتخاب لوگو', 1, null));
        host.appendChild(logo);
        state.catalog.topics.filter((t) => t.itemActive).forEach((t) => {
            const box = el('div', 'ss-sub');
            box.appendChild(el('strong', '', t.title));
            const shown = input('checkbox', '', { checked: t.shown });
            const lab = el('label', 'ss-inline'); lab.append(shown, el('span', '', 'نمایش روی سایت'));
            const pattern = el('select'); patternOptions(pattern, t.patternId, 'الگوی فرم را انتخاب کنید');
            const desc = el('textarea'); desc.maxLength = 500; desc.rows = 2; desc.value = t.description || '';
            const grid = el('div', 'ss-grid');
            grid.append(lab, field('الگوی فرم', pattern), field('توضیح کوتاه برای مشتری', desc));
            box.appendChild(grid);
            box.appendChild(button('ذخیره', '', async () => {
                if (await save(call('PUT', '/SiteAdmin/SaveTopic', { itemId: t.itemId, shown: shown.checked, description: desc.value.trim(), patternId: pattern.value ? Number(pattern.value) : null, sortOrder: t.sortOrder }), 'ذخیره شد.')) await reload();
            }));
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
        host.appendChild(el('h2', '', 'شعبه‌ها و سالن‌ها'));
        host.appendChild(el('p', 'ss-hint', 'شعبه بدون شهر و آدرس روی سایت نمایش داده نمی‌شود. هر سالن را برای هر نوع عکاسی که می‌پذیرد روشن کنید؛ شیفت‌های کاری سالن در «ساعات کاری» ثبت می‌شود.'));
        state.catalog.locations.filter((l) => l.itemActive).forEach((l) => {
            const box = el('div', 'ss-sub');
            box.appendChild(el('strong', '', 'شعبه ' + l.title));
            const city = input('text', l.city, { maxLength: 59 });
            const addr = el('textarea'); addr.maxLength = 500; addr.rows = 2; addr.value = l.address || '';
            const grid = el('div', 'ss-grid is-two'); grid.append(field('شهر', city), field('نشانی', addr));
            box.appendChild(grid);
            box.appendChild(button('ذخیره شعبه', '', async () => {
                if (await save(call('PUT', '/SiteAdmin/SaveLocation', { itemId: l.itemId, city: city.value.trim(), address: addr.value.trim() }), 'شعبه ذخیره شد.')) await reload();
            }));
            state.catalog.halls.filter((h) => h.itemActive && h.locationId === l.itemId).forEach((h) => box.appendChild(hallBox(h)));
            host.appendChild(box);
        });
    }
    function hallBox(h) {
        const box = el('div', 'ss-sub');
        box.appendChild(el('h3', '', 'سالن ' + h.title));
        const shownTopics = state.catalog.topics.filter((t) => t.itemActive && t.shown);
        if (!shownTopics.length) box.appendChild(el('p', 'ss-hint', 'ابتدا یک نوع عکاسی را روی سایت نمایش دهید.'));
        shownTopics.forEach((t) => {
            const row = h.topics.find((x) => x.topicItemId === t.itemId);
            const on = input('checkbox', '', { checked: !!(row && row.active) });
            const lab = el('label', 'ss-inline'); lab.append(on, el('span', '', t.title));
            const override = el('select'); patternOptions(override, row && row.patternOverrideId, 'الگوی خود نوع عکاسی');
            const slot = input('text', row && row.slotMinutes ? toFa(row.slotMinutes) : '', { inputMode: 'numeric', placeholder: 'مثلاً ۶۰ (خالی = طول شیفت)' });
            const grid = el('div', 'ss-grid is-two'); grid.append(field('الگوی اختصاصی این سالن', override), field('طول هر نوبت (دقیقه)', slot));
            const wrap = el('div'); wrap.append(lab, grid, button('ذخیره', 'is-ghost', async () => {
                const minutes = slot.value.trim() ? num(slot.value) : null;
                if (await save(call('PUT', '/SiteAdmin/SaveHallTopic', { hallId: h.itemId, topicItemId: t.itemId, active: on.checked, patternOverrideId: override.value ? Number(override.value) : null, slotMinutes: minutes }), 'ذخیره شد.')) await reload();
            }));
            box.appendChild(wrap);
        });
        return box;
    }

    // ---- 6. patterns ----
    function renderPatterns(host) {
        host.textContent = '';
        host.appendChild(el('h2', '', 'الگوهای فرم'));
        host.appendChild(el('p', 'ss-hint', 'چهار مسیر ثابت فرم وجود دارد؛ فقط نام نمایشی و فعال‌بودن آنها قابل تغییر است. غیرفعال‌کردن یک الگو، نوع‌ها و سالن‌هایی را که از آن استفاده می‌کنند از سایت برمی‌دارد.'));
        state.catalog.patterns.forEach((p) => {
            const row = el('div', 'ss-sub');
            const title = input('text', p.title, { maxLength: 59 });
            const on = input('checkbox', '', { checked: p.active });
            const lab = el('label', 'ss-inline'); lab.append(on, el('span', '', 'فعال'));
            row.append(field('مسیر «' + p.key + '»', title), lab, button('ذخیره', 'is-ghost', async () => {
                if (await save(call('PUT', '/SiteAdmin/SavePattern', { id: p.id, title: title.value.trim(), active: on.checked }), 'ذخیره شد.')) await reload();
            }));
            host.appendChild(row);
        });
    }

    // ---- 7. SMS ----
    function renderSms(host) {
        host.textContent = '';
        host.appendChild(el('h2', '', 'پیامک وب‌سایت'));
        host.appendChild(el('p', 'ss-hint', 'این پیامک‌ها هنگام ثبت رزرو صف می‌شوند و بعد ارسال می‌شوند؛ خرابی پیامک نوبت را خراب نمی‌کند. پیامک «قطعی شدن نوبت» پس از تأیید پرداخت از تنظیمات پیام‌های هر نوع پروژه در «اطلاعات پایه» می‌آید.'));
        const sms = state.sms;
        const rows = [];
        sms.messages.forEach((m) => {
            const box = el('div', 'ss-sub');
            const on = input('checkbox', '', { checked: m.enabled });
            const lab = el('label', 'ss-inline'); lab.append(on, el('span', '', m.title + ' — به ' + m.audience));
            const text = el('textarea'); text.rows = 3; text.maxLength = 500; text.value = m.text;
            box.append(lab, field('متن پیامک', text));
            box.appendChild(el('div', 'ss-hint', 'کلیدها: ' + m.placeholders.map((p) => '{{' + p + '}}').join(' ، ')));
            const reset = button('بازگشت به متن پیش‌فرض', 'is-ghost', async () => { text.value = m.defaultText; });
            box.appendChild(reset);
            host.appendChild(box);
            rows.push({ kind: m.kind, on, text });
        });
        const nums = el('textarea'); nums.rows = 2; nums.value = toFa(sms.staffNumbers);
        nums.placeholder = 'مثلاً ۰۹۱۲۱۲۳۴۵۶۷ (هر شماره در یک خط)';
        const box = el('div', 'ss-sub');
        box.appendChild(field('شماره‌های دریافت «درخواست جدید» (مثلاً منشی؛ حداکثر ۵ شماره)', nums));
        host.appendChild(box);
        host.appendChild(button('ذخیره پیامک‌ها', '', async () => {
            const body = { messages: rows.map((r) => ({ kind: r.kind, text: r.text.value.trim(), enabled: r.on.checked })), staffNumbers: toEn(nums.value) };
            if (await save(call('PUT', '/SiteAdmin/SaveSmsSettings', body), 'پیامک‌ها ذخیره شد.')) await reload();
        }));
    }

    // ---- shell ----
    const hosts = {};
    ['checklist', 'payment', 'banks', 'services', 'places', 'patterns', 'sms'].forEach((k) => {
        const c = el('section', 'ss-card'); c.id = 'ss-' + k; hosts[k] = c; root.appendChild(c);
    });
    hosts.checklist.textContent = 'در حال بارگذاری…';

    function paint() {
        urls.splice(0).forEach((u) => URL.revokeObjectURL(u));
        renderChecklist(hosts.checklist); renderPayment(hosts.payment); renderBanks(hosts.banks); renderServices(hosts.services);
        renderPlaces(hosts.places); renderPatterns(hosts.patterns); renderSms(hosts.sms);
    }
    async function reload() {
        const [s, p, c, b, m] = await Promise.all([call('GET', '/SiteAdmin/Settings'), call('GET', '/SiteAdmin/PaymentSettings'), call('GET', '/SiteAdmin/Catalog'), call('GET', '/SiteAdmin/BankAccounts'), call('GET', '/SiteAdmin/SmsSettings')]);
        const failed = [s, p, c, b, m].find((x) => !x.success);
        if (failed) { hosts.checklist.textContent = failed.message || 'دریافت تنظیمات انجام نشد.'; return; }
        state.settings = s.data; state.payment = p.data; state.catalog = c.data; state.banks = Array.isArray(b.data) ? b.data : []; state.sms = m.data;
        paint();
    }
    reload();
})();
