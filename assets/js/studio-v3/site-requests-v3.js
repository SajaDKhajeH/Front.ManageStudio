/* Booking-website requests inbox (SiteRequests.aspx) — GET /SiteRequests/List|Get|Receipt, POST Approve|Reject|Resolve.
   API only through ajaxGet/ajaxPost/ajaxAuthCall (MasPage.Master). Every API string goes in through textContent, never innerHTML:
   a customer can type anything as a name. The server checks access again on every call; this page only shows what it allows. */
(function () {
    'use strict';
    const root = document.getElementById('siteRequestsApp');
    if (!root) return;

    const PAGE_SIZE = 20;
    const VIEWS = [
        { key: 'unreviewed', label: 'بررسی‌نشده' },
        { key: 'payment', label: 'در انتظار پرداخت' },
        { key: 'confirmed', label: 'تأییدشده' },
        { key: 'closed', label: 'رد یا منقضی' },
        { key: 'all', label: 'همه' }
    ];
    const STATUS = {
        review: { label: 'منتظر بررسی رسید', cls: 'is-warn' },
        reschedule: { label: 'پرداخت شده، زمان باید عوض شود', cls: 'is-bad' },
        payment: { label: 'در انتظار پرداخت آنلاین', cls: '' },
        confirmed: { label: 'تأییدشده', cls: 'is-gateway' },
        rejected: { label: 'ردشده', cls: 'is-bad' },
        expired: { label: 'منقضی', cls: 'is-bad' },
        other: { label: 'نامشخص', cls: '' }
    };
    const METHOD = { receipt: { label: 'رسید', cls: 'is-receipt' }, gateway: { label: 'درگاه', cls: 'is-gateway' }, none: { label: 'بدون پرداخت', cls: 'is-none' } };
    const GENDER = { male: 'آقا / پسر', female: 'خانم / دختر' };

    const el = (tag, cls, text) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text != null) node.textContent = text;
        return node;
    };
    const toFa = (v) => (typeof convertEnglishToPersianNumbers === 'function' ? convertEnglishToPersianNumbers(v == null ? '' : v) : String(v == null ? '' : v));
    const toEn = (v) => (typeof convertPersianToEnglishNumbers === 'function' ? convertPersianToEnglishNumbers(String(v == null ? '' : v)) : String(v == null ? '' : v));
    const notify = (kind, text) => { if (window.toastr && window.toastr[kind]) window.toastr[kind](text); };
    const money = (n) => toFa(Number(n || 0).toLocaleString('en-US')) + ' ' + (state.isToman ? 'تومان' : 'ریال');
    const errorText = (err, fallback) => (typeof getApiErrorMessage === 'function' && getApiErrorMessage(err)) || fallback;

    const state = { view: 'unreviewed', items: [], page: 0, hasNext: false, unreviewed: 0, serial: 0, isToman: false, detail: null, receiptUrl: null };

    // ---- shell ----
    const head = el('div', 'sr-head');
    head.appendChild(el('h1', '', 'درخواست‌های وب‌سایت'));
    const refresh = el('button', 'sr-btn is-ghost', 'بارگذاری دوباره');
    refresh.type = 'button';
    refresh.addEventListener('click', () => load(true));
    head.appendChild(refresh);
    const tabs = el('div', 'sr-tabs');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', 'فیلتر درخواست‌ها');
    const list = el('div', 'sr-list');
    list.setAttribute('aria-live', 'polite');
    const more = el('button', 'sr-btn is-ghost sr-more', 'نمایش بیشتر');
    more.type = 'button';
    more.hidden = true;
    more.addEventListener('click', () => { state.page += 1; load(false); });
    root.append(head, tabs, list, more);

    function renderTabs() {
        tabs.textContent = '';
        VIEWS.forEach((v) => {
            const b = el('button', 'sr-tab', v.label);
            b.type = 'button';
            b.setAttribute('aria-pressed', v.key === state.view ? 'true' : 'false');
            if (v.key === 'unreviewed' && state.unreviewed > 0) b.appendChild(el('span', 'sr-count', toFa(state.unreviewed)));
            b.addEventListener('click', () => { state.view = v.key; load(true); });
            tabs.appendChild(b);
        });
    }

    function badge(text, cls) { return el('span', 'sr-badge' + (cls ? ' ' + cls : ''), text); }

    function card(item) {
        const b = el('button', 'sr-card');
        b.type = 'button';
        const first = el('div', 'sr-row');
        first.appendChild(el('span', 'sr-title', toFa(item.date) + ' · ' + toFa(item.start)));
        const m = METHOD[item.paymentMethod] || METHOD.none;
        first.appendChild(badge(m.label, m.cls));
        const s = STATUS[item.status] || STATUS.other;
        first.appendChild(badge(s.label, s.cls));
        if (item.newCustomer) first.appendChild(badge('مشتری جدید', ''));
        const second = el('div', 'sr-row');
        second.appendChild(el('span', '', (item.familyTitle || 'بدون نام') + ' · ' + toFa(item.mobile)));
        const third = el('div', 'sr-row sr-muted');
        third.appendChild(el('span', '', [item.topic, item.hall].filter(Boolean).join(' · ')));
        if (item.depositAmount > 0) third.appendChild(el('span', '', 'بیعانه: ' + money(item.depositAmount)));
        third.appendChild(el('span', '', 'کد ' + toFa(item.code)));
        b.append(first, second, third);
        b.addEventListener('click', () => openDetail(item.id));
        return b;
    }

    function stateMessage(text) {
        list.textContent = '';
        list.appendChild(el('div', 'sr-state', text));
        more.hidden = true;
    }

    function load(reset) {
        if (reset) { state.page = 0; state.items = []; }
        const serial = ++state.serial;
        renderTabs();
        if (reset) stateMessage('در حال بارگذاری…');
        ajaxGet('/SiteRequests/List?view=' + encodeURIComponent(state.view) + '&pageIndex=' + state.page + '&pageSize=' + PAGE_SIZE, function (res) {
            if (serial !== state.serial) return; // an older answer arriving late
            if (!res || res.success === false || !res.data) { stateMessage((res && res.message) || 'دریافت فهرست انجام نشد.'); return; }
            state.items = state.items.concat(res.data.items || []);
            state.hasNext = !!res.data.hasNextPage;
            state.unreviewed = res.data.unreviewed || 0;
            renderTabs();
            list.textContent = '';
            if (!state.items.length) { stateMessage(state.view === 'unreviewed' ? 'درخواستی برای بررسی نیست.' : 'موردی پیدا نشد.'); return; }
            state.items.forEach((i) => list.appendChild(card(i)));
            more.hidden = !state.hasNext;
        }, function (err) {
            if (serial !== state.serial) return;
            stateMessage(errorText(err, 'دریافت فهرست انجام نشد.'));
        });
    }

    // ---- detail ----
    function closeDetail() {
        const open = document.getElementById('siteRequestDetail');
        if (open) open.remove();
        if (state.receiptUrl) { URL.revokeObjectURL(state.receiptUrl); state.receiptUrl = null; }
        document.body.classList.remove('disable-scroll');
        state.detail = null;
    }

    function dl(rows) {
        const box = el('dl', 'sr-dl');
        rows.forEach(([k, v]) => {
            if (v == null || v === '') return;
            box.append(el('dt', '', k), el('dd', '', v));
        });
        return box;
    }

    function personRows(title, p) {
        if (!p) return [];
        return [[title, [p.firstName, p.lastName].filter(Boolean).join(' ')],
            [title + ' — تاریخ تولد', toFa(p.birthDate)],
            [title + ' — جنسیت', GENDER[p.gender] || ''],
            [title + ' — موبایل', p.mobile ? toFa(p.mobile) : '']];
    }

    function showReceipt(host, id) {
        const wait = el('div', 'sr-muted', 'در حال دریافت رسید…');
        host.appendChild(wait);
        ajaxAuthCall('GET', '/SiteRequests/Receipt?id=' + encodeURIComponent(id), null, function (blob) {
            wait.remove();
            if (!state.detail || state.detail.item.id !== id) return;
            state.receiptUrl = URL.createObjectURL(blob);
            if (/^image\//.test(blob.type)) {
                const img = el('img', 'sr-receipt');
                img.alt = 'تصویر رسید واریز';
                img.src = state.receiptUrl;
                host.appendChild(img);
            } else {
                const a = el('a', 'sr-btn is-ghost', 'باز کردن فایل رسید');
                a.href = state.receiptUrl;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                host.appendChild(a);
            }
        }, function (err) {
            wait.textContent = errorText(err, 'دریافت رسید انجام نشد.');
        }, true, true);
    }

    function select(id, label, options) {
        const wrap = el('label', '', label);
        const s = el('select');
        s.id = id;
        options.forEach((o) => { const opt = el('option', '', o.title); opt.value = o.id; s.appendChild(opt); });
        wrap.appendChild(s);
        return { wrap, input: s };
    }

    function approveForm(d) {
        const form = el('div', 'sr-form');
        form.appendChild(el('strong', '', 'ثبت بیعانه و تأیید'));
        form.appendChild(el('div', 'sr-muted', 'مبلغ ' + money(d.item.depositAmount) + ' با همان مسیر معمول بیعانه ثبت می‌شود.'));
        const payHolder = el('div');
        const bankHolder = el('div');
        form.append(payHolder, bankHolder);
        let payInput = null, bankInput = null;
        ajaxGet('/BasicData/PayTypes', function (items) {
            const s = select('srPayType', 'نحوه پرداخت', Array.isArray(items) ? items : []);
            payInput = s.input; payHolder.appendChild(s.wrap);
        });
        ajaxGet('/BasicData/FundAndBanks', function (items) {
            const s = select('srBank', 'صندوق یا بانک', Array.isArray(items) ? items : []);
            bankInput = s.input; bankHolder.appendChild(s.wrap);
        });
        const trackWrap = el('label', '', 'کد پیگیری بانکی (اختیاری)');
        const track = el('input');
        track.maxLength = 59;
        track.inputMode = 'numeric';
        trackWrap.appendChild(track);
        const go = el('button', 'sr-btn', 'تأیید رسید و ثبت بیعانه');
        go.type = 'button';
        go.addEventListener('click', () => {
            if (!payInput) { notify('warning', 'فهرست نحوه پرداخت هنوز نیامده است.'); return; }
            go.disabled = true;
            ajaxPost('/SiteRequests/Approve', {
                id: d.item.id, payTypeId: Number(payInput.value), cashBankId: bankInput && bankInput.value ? Number(bankInput.value) : null,
                trackingCode: toEn(track.value).trim()
            }, function (res) {
                if (res && res.success === false) { notify('error', res.message || 'تأیید انجام نشد.'); go.disabled = false; load(true); return; }
                notify('success', 'رسید تأیید و بیعانه ثبت شد.');
                closeDetail(); load(true);
            }, function (err) { notify('error', errorText(err, 'تأیید انجام نشد.')); go.disabled = false; });
        });
        form.append(trackWrap, go);
        return form;
    }

    function rejectForm(d) {
        const form = el('div', 'sr-form');
        form.appendChild(el('strong', '', 'رد رسید'));
        form.appendChild(el('div', 'sr-muted', 'نوبت لغو می‌شود و زمان آن دوباره آزاد می‌شود. اگر پیامک «رد رسید» در تنظیمات وب‌سایت روشن باشد، دلیل زیر در همان پیامک برای مشتری می‌رود.'));
        const why = el('textarea');
        why.maxLength = 300;
        why.rows = 3;
        why.placeholder = 'دلیل (اختیاری؛ در پیامک مشتری هم می‌آید)';
        const go = el('button', 'sr-btn is-danger', 'رد رسید و لغو نوبت');
        go.type = 'button';
        go.addEventListener('click', () => {
            if (!window.confirm('رسید رد و نوبت لغو شود؟')) return;
            go.disabled = true;
            ajaxPost('/SiteRequests/Reject', { id: d.item.id, reason: why.value.trim() }, function (res) {
                if (res && res.success === false) { notify('error', res.message || 'رد انجام نشد.'); go.disabled = false; load(true); return; }
                notify('success', 'رسید رد و نوبت لغو شد.');
                closeDetail(); load(true);
            }, function (err) { notify('error', errorText(err, 'رد انجام نشد.')); go.disabled = false; });
        });
        form.append(why, go);
        return form;
    }

    function resolveForm(d) {
        const form = el('div', 'sr-form');
        form.appendChild(el('div', 'sr-note', 'مشتری پرداخت کرده اما زمان انتخابی دیگر آزاد نبود. با مشتری هماهنگ کنید، نوبت را از صفحه نوبت‌ها در زمان جدید فعال یا جابه‌جا کنید و بعد این درخواست را ببندید.'));
        const go = el('button', 'sr-btn', 'نوبت جابه‌جا شد، درخواست بسته شود');
        go.type = 'button';
        go.addEventListener('click', () => {
            go.disabled = true;
            ajaxPost('/SiteRequests/Resolve', { id: d.item.id }, function (res) {
                if (res && res.success === false) { notify('error', res.message || 'انجام نشد.'); go.disabled = false; return; }
                notify('success', 'درخواست بسته شد.');
                closeDetail(); load(true);
            }, function (err) { notify('error', errorText(err, 'انجام نشد.')); go.disabled = false; });
        });
        form.appendChild(go);
        return form;
    }

    function renderDetail(d) {
        closeDetail();
        state.detail = d;
        const layer = el('div', 'sr-detail');
        layer.id = 'siteRequestDetail';
        layer.setAttribute('role', 'dialog');
        layer.setAttribute('aria-modal', 'true');
        layer.setAttribute('aria-label', 'جزئیات درخواست');
        const body = el('div', 'sr-detail-body');
        const back = el('button', 'sr-btn is-ghost', 'بازگشت به فهرست');
        back.type = 'button';
        back.addEventListener('click', closeDetail);
        const i = d.item;
        const s = STATUS[i.status] || STATUS.other;
        const m = METHOD[i.paymentMethod] || METHOD.none;
        const badges = el('div', 'sr-row');
        badges.append(badge(s.label, s.cls), badge(m.label, m.cls));
        if (i.newCustomer) badges.appendChild(badge('مشتری جدید', ''));
        body.append(back, el('h2', '', 'درخواست ' + toFa(i.code)), badges);
        body.appendChild(dl([
            ['زمان نوبت', toFa(i.date) + ' · ' + toFa(i.start)], ['نوع عکاسی', i.topic], ['سالن', i.hall], ['شعبه', d.branch],
            ['مبلغ بیعانه', i.depositAmount > 0 ? money(i.depositAmount) : ''], ['موبایل مشتری', toFa(i.mobile)], ['خانواده در سامانه', i.familyTitle]
        ].concat(personRows('کودک', d.child), personRows('ثبت‌کننده', d.parent))));
        if (d.parentNameDiffers) {
            body.appendChild(el('div', 'sr-note', 'این شماره از قبل در سامانه به نام «' + d.existingParentName
                + '» ثبت است و مشتری نام دیگری وارد کرده. چیزی عوض نشد؛ اگر لازم بود خودتان پرونده را اصلاح کنید.'));
        }
        if (d.scheduleCancelled) body.appendChild(el('div', 'sr-note', 'نوبت این درخواست لغو شده است.'));
        if (i.hasReceipt) { const holder = el('div'); body.append(el('h3', '', 'رسید واریز'), holder); showReceipt(holder, i.id); }
        if (d.canApprove) body.appendChild(approveForm(d));
        if (d.canReject) body.appendChild(rejectForm(d));
        if (d.canResolve) body.appendChild(resolveForm(d));
        layer.appendChild(body);
        document.body.appendChild(layer);
        document.body.classList.add('disable-scroll');
        back.focus();
    }

    function openDetail(id) {
        ajaxGet('/SiteRequests/Get?id=' + encodeURIComponent(id), function (res) {
            if (!res || res.success === false || !res.data) { notify('error', (res && res.message) || 'دریافت جزئیات انجام نشد.'); return; }
            renderDetail(res.data);
        }, function (err) { notify('error', errorText(err, 'دریافت جزئیات انجام نشد.')); });
    }

    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state.detail) closeDetail(); });

    ajaxGet('/Setting/IsToman', function (v) { state.isToman = v === true || (v && v.data === true); }, function () {});
    load(true);
})();
