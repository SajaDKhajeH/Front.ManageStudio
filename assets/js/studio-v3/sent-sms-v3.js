/* SentSms V3 - reuses original API endpoints, identifiers and helpers. No new server endpoints. */
(function (window, document, $) {
    'use strict';
    if (!$) { return; }

    let pageIndex = 0; // Existing API uses zero-based pageIndex
    let pageSize = 5;
    let totalRecordsSMSQueue = 0;
    let requestSerial = 0;
    let currentRows = [];
    let busy = false;
    let activeFilterLabels = [];
    const root = document.getElementById('sentSmsApp');
    if (!root) { return; }

    function digitsEnglish(v) {
        return String(v == null ? '' : v)
            .replace(/[۰-۹]/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c); })
            .replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); });
    }
    function persian(v) {
        const text = v == null ? '' : String(v);
        if (typeof window.convertEnglishToPersianNumbers === 'function') {
            try { return window.convertEnglishToPersianNumbers(text); } catch (err) { /* use fallback */ }
        }
        return text.replace(/[0-9]/g, function (n) { return '۰۱۲۳۴۵۶۷۸۹'[Number(n)]; });
    }
    function clean(v) { return String(v === undefined || v === null ? '' : v).trim(); }
    function showValue(v) { return clean(v) || '—'; }
    function messageText(v) { return clean(v) || 'متنی برای این پیامک ثبت نشده است.'; }
    function statusMeta(row) {
        const status = Number(row.status);
        const title = clean(row.statusText) || (status === -1 ? 'ناموفق' : status === 1 ? 'ارسال نشده' : status === 2 ? 'در انتظار ارسال' : status === 3 ? 'ارسال شده' : 'نامشخص');
        const kind = status === -1 ? 'is-failed' : status === 3 ? 'is-success' : status === 2 ? 'is-pending' : status === 1 ? 'is-unsent' : '';
        return { title, kind, retry: status === -1 };
    }
    function el(tag, cls, content) {
        const node = document.createElement(tag);
        if (cls) { node.className = cls; }
        if (content !== undefined) { node.textContent = String(content); }
        return node;
    }
    function badge(meta) { return el('span', 'ss-badge ' + meta.kind, meta.title); }
    function retryBtn(row) {
        const button = el('button', 'ss-retry', 'تلاش مجدد');
        button.type = 'button';
        button.setAttribute('aria-label', 'تلاش مجدد برای پیامک به شماره ' + clean(row.mobile));
        button.addEventListener('click', function () { retrySend(this, row.id); });
        return button;
    }
    function textContentWithExpand(text) {
        const box = el('div', 'ss-text-cell');
        const excerpt = el('div', 'ss-message-preview ss-preview-truncate', messageText(text));
        box.appendChild(excerpt);
        if (messageText(text).length > 100) {
            const expand = el('button', 'ss-expand', 'نمایش کامل متن');
            expand.type = 'button';
            expand.setAttribute('aria-expanded', 'false');
            expand.addEventListener('click', function () {
                const open = expand.getAttribute('aria-expanded') === 'true';
                expand.setAttribute('aria-expanded', String(!open));
                excerpt.classList.toggle('ss-preview-truncate', open);
                expand.textContent = open ? 'نمایش کامل متن' : 'بستن متن';
            });
            box.appendChild(expand);
        }
        return box;
    }
    function createTableRow(row) {
        const tr = el('tr');
        const mobile = el('td', 'ss-date', showValue(row.mobile));
        const textTd = el('td'); textTd.appendChild(textContentWithExpand(row.text));
        const created = el('td', 'ss-date', persian(showValue(row.creationDateTime)));
        const creator = el('td', '', showValue(row.creator));
        const statusTd = el('td'); const stat = el('div', 'ss-row-status');
        const meta = statusMeta(row); stat.appendChild(badge(meta));
        if (meta.retry && row.id !== undefined && row.id !== null) { stat.appendChild(retryBtn(row)); }
        statusTd.appendChild(stat);
        const sent = el('td', 'ss-date', persian(showValue(row.sendDateTime)));
        [mobile, textTd, created, creator, statusTd, sent].forEach(function (td) { tr.appendChild(td); });
        return tr;
    }
    function createMobileCard(row) {
        const card = el('article', 'ss-mobile-card');
        const head = el('div', 'ss-mobile-card-head');
        const mobileLabel = el('div', 'ss-mobile-card-title');
        mobileLabel.appendChild(el('span', 'ss-caption', 'شماره گیرنده'));
        mobileLabel.appendChild(el('strong', 'ss-mobile-number', showValue(row.mobile)));
        const meta = statusMeta(row);
        head.appendChild(mobileLabel); head.appendChild(badge(meta));
        card.appendChild(head);
        const message = el('div'); message.appendChild(textContentWithExpand(row.text)); card.appendChild(message);
        const info = el('div', 'ss-mobile-meta');
        function item(label, value) {
            const entry = el('div');
            entry.appendChild(el('span', 'ss-caption', label));
            entry.appendChild(el('strong', '', value));
            info.appendChild(entry);
        }
        item('زمان ثبت', persian(showValue(row.creationDateTime)));
        item('زمان ارسال', persian(showValue(row.sendDateTime)));
        item('ثبت‌کننده', showValue(row.creator));
        card.appendChild(info);
        if (meta.retry && row.id !== undefined && row.id !== null) {
            const actions = el('div', 'ss-row-status'); actions.appendChild(retryBtn(row)); card.appendChild(actions);
        }
        return card;
    }
    function clearRendered() {
        $('#dt_SMS').empty();
        $('#ssMobileCards').empty();
    }
    function renderRows(rows) {
        clearRendered();
        const desktop = document.createDocumentFragment();
        const mobile = document.createDocumentFragment();
        rows.forEach(function (row) {
            desktop.appendChild(createTableRow(row));
            mobile.appendChild(createMobileCard(row));
        });
        document.getElementById('dt_SMS').appendChild(desktop);
        document.getElementById('ssMobileCards').appendChild(mobile);
    }
    function state(loading, empty, alert, error) {
        $('#ssLoading').prop('hidden', !loading);
        $('#ssEmpty').prop('hidden', !empty);
        $('#ssTableScroller').prop('hidden', loading || empty || !!alert);
        $('#ssMobileCards').prop('hidden', loading || empty || !!alert);
        const box = $('#ssMessage');
        box.prop('hidden', !alert).toggleClass('is-error', !!error).text(alert || '');
        busy = !!loading;
        $('#filterBtn').prop('disabled', busy);
        $('#prevPageBtn').prop('disabled', busy || pageIndex <= 0);
        $('#nextPageBtn').prop('disabled', busy);
    }
    function readFilter() {
        return {
            fromDate: clean($('#filter_From_Date').val()),
            toDate: clean($('#filter_To_Date').val()),
            familyId: clean($('#selector_familyDisplay').attr('data-id')),
            familyText: clean($('#selector_familyDisplay').text()),
            creatorId: clean($('#filter_Causer').val()),
            creatorText: clean($('#filter_Causer option:selected').text()),
            onlyQueued: $('#filter_OnlyQueued').prop('checked'),
            searchText: clean($('#filterInput').val())
        };
    }
    function validateFilter(filter) {
        const a = digitsEnglish(filter.fromDate).replace(/[^0-9]/g, '');
        const b = digitsEnglish(filter.toDate).replace(/[^0-9]/g, '');
        // Calendar dates are Jalali YYYY/MM/DD; avoid comparing if values are incomplete.
        if (a.length === 8 && b.length === 8 && a > b) {
            state(false, false, 'تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد.', true);
            return false;
        }
        return true;
    }
    function buildQuery(filter) {
        // Preserve existing ASP.NET API field names and original isFailed semantics.
        const parts = [
            ['pageIndex', pageIndex],
            ['pageSize', pageSize],
            ['searchText', filter.searchText]
        ];
        if (filter.fromDate) { parts.push(['fromDate', filter.fromDate]); }
        if (filter.toDate) { parts.push(['toDate', filter.toDate]); }
        if (filter.familyId) { parts.push(['familyId', filter.familyId]); }
        if (filter.creatorId) { parts.push(['creatorId', filter.creatorId]); }
        if (filter.onlyQueued) { parts.push(['isFailed', 'true']); }
        return '?' + parts.map(function (part) { return encodeURIComponent(part[0]) + '=' + encodeURIComponent(part[1]); }).join('&');
    }
    function renderAppliedFilters(filter) {
        activeFilterLabels = [];
        if (filter.searchText) { activeFilterLabels.push('جستجو: ' + filter.searchText); }
        if (filter.fromDate) { activeFilterLabels.push('از ' + persian(filter.fromDate)); }
        if (filter.toDate) { activeFilterLabels.push('تا ' + persian(filter.toDate)); }
        if (filter.familyId) { activeFilterLabels.push('مشتری: ' + (filter.familyText || filter.familyId)); }
        if (filter.creatorId) { activeFilterLabels.push('ثبت‌کننده: ' + filter.creatorText); }
        if (filter.onlyQueued) { activeFilterLabels.push('پیامک‌های ناموفق'); }
        const place = document.getElementById('ssAppliedFilters');
        place.replaceChildren();
        if (!activeFilterLabels.length) { place.appendChild(el('span', 'ss-applied-empty', 'فیلتری اعمال نشده است')); return; }
        activeFilterLabels.forEach(function (label) { place.appendChild(el('span', 'ss-chip', label)); });
    }
    function loadTableDataSMS() {
        if (typeof window.ajaxGet !== 'function') {
            clearRendered(); state(false, false, 'ابزار ارتباط با سرور (ajaxGet) در این صفحه بارگذاری نشده است.', true); return;
        }
        const rawPageSize = parseInt($('#s_pageSize').val(), 10);
        if (Number.isFinite(rawPageSize) && rawPageSize > 0) { pageSize = Math.min(50, rawPageSize); }
        const filter = readFilter();
        if (!validateFilter(filter)) { return; }
        renderAppliedFilters(filter);
        const current = ++requestSerial;
        clearRendered();
        state(true, false, '', false);
        try {
            window.ajaxGet('/Notification/GetNotifications' + buildQuery(filter), function (res) {
                if (current !== requestSerial) { return; }
                if (!res || !Array.isArray(res.items)) {
                    clearRendered(); state(false, false, 'پاسخ دریافتی از سرور ساختار مورد انتظار را ندارد.', true);
                    return;
                }
                currentRows = res.items;
                totalRecordsSMSQueue = Number(res.totalCount) || 0;
                renderRows(currentRows);
                $('#pageIndex').text(persian(pageIndex + 1));
                $('#countAllTable').text(persian(totalRecordsSMSQueue));
                $('#ssHeaderCount').text(persian(totalRecordsSMSQueue));
                state(false, currentRows.length === 0, '', false);
                $('#prevPageBtn').prop('disabled', !res.hasPreviousPage);
                $('#nextPageBtn').prop('disabled', !res.hasNextPage);
            }, function () {
                if (current !== requestSerial) { return; }
                clearRendered();
                state(false, false, 'خطا در دریافت پیامک‌ها؛ اتصال اینترنت یا سرور را بررسی کنید و دوباره تلاش کنید.', true);
            });
        } catch (err) {
            if (current === requestSerial) { state(false, false, 'امکان فراخوانی سرویس پیامک وجود ندارد.', true); }
        }
    }
    function retrySend(button, id) {
        // RetrySend accepts an array of numeric ids exactly like the original page.
        const integer = Number(id);
        if (!Number.isSafeInteger(integer) || integer <= 0) {
            state(false, false, 'شناسه پیامک برای تلاش مجدد معتبر نیست.', true); return;
        }
        if (typeof window.ajaxAuthCall !== 'function') {
            state(false, false, 'امکان تلاش مجدد در این صفحه فراهم نیست.', true); return;
        }
        const btn = $(button);
        const initial = btn.text();
        btn.prop('disabled', true).text('در حال ارسال...');
        window.ajaxAuthCall('POST', '/Notification/RetrySend', { ids: [integer] }, function (res) {
            btn.prop('disabled', false).text(initial);
            if (res && res.success) {
                if (window.toastr && typeof window.toastr.success === 'function') { window.toastr.success('درخواست تلاش مجدد ثبت شد.'); }
                loadTableDataSMS();
            } else if (typeof window.ShowError === 'function') {
                window.ShowError(res && res.message ? res.message : 'ارسال دوباره موفق نبود.');
            } else {
                state(false, false, res && res.message ? res.message : 'ارسال دوباره موفق نبود.', true);
            }
        }, function (err) {
            btn.prop('disabled', false).text(initial);
            if (typeof window.ajaxCallErrorLog === 'function') { window.ajaxCallErrorLog(err); }
            else { state(false, false, 'ارتباط برای تلاش مجدد با مشکل مواجه شد.', true); }
        });
    }
    function resetFamily() {
        // Reuse the existing selector's clear action and normalize the visible state.
        const remove = $('#selector_familyRemoveButton');
        if (remove.length) { remove.trigger('click'); }
        $('#selector_familyDisplay').removeAttr('data-id').text('انتخاب مشتری');
        $('#selector_familysearchBox').val('');
        $('#selector_familypopupBox').hide();
    }
    function resetFilters() {
        $('#filterInput, #filter_From_Date, #filter_To_Date').val('');
        $('#filter_OnlyQueued').prop('checked', false);
        $('#filter_Causer').val('').trigger('change');
        resetFamily();
        pageIndex = 0;
        loadTableDataSMS();
    }
    function initializeDatepickers() {
        if (typeof $.fn.persianDatepicker !== 'function') { return; }
        ['filter_From_Date', 'filter_To_Date'].forEach(function (id) {
            try {
                $('#' + id).persianDatepicker({
                    format: 'YYYY/MM/DD', initialValue: false, autoClose: true,
                    calendar: { persian: { locale: 'fa' } }
                });
            } catch (err) { /* Date inputs still accept manually entered Jalali dates. */ }
        });
    }
    function attachEvents() {
        $('#filterBtn').on('click', function () { pageIndex = 0; loadTableDataSMS(); });
        $('#filterInput').on('keydown', function (event) {
            if (event.key === 'Enter') { event.preventDefault(); pageIndex = 0; loadTableDataSMS(); }
        });
        $('#nextPageBtn').on('click', function () { if (!busy) { pageIndex += 1; loadTableDataSMS(); } });
        $('#prevPageBtn').on('click', function () { if (!busy && pageIndex > 0) { pageIndex -= 1; loadTableDataSMS(); } });
        $('#s_pageSize').on('change', function () { pageIndex = 0; loadTableDataSMS(); });
        $('#ssClearFilters').on('click', resetFilters);
        $('#ssToggleFilters').on('click', function () {
            const expanded = this.getAttribute('aria-expanded') === 'true';
            this.setAttribute('aria-expanded', String(!expanded));
            $('#ssFilterFields').toggleClass('is-open', !expanded);
            this.lastChild.textContent = expanded ? ' نمایش فیلترها' : ' بستن فیلترها';
        });
    }
    function init() {
        $('#master_PageTitle').text('پیامک‌های ارسالی');
        if ($('#s_pageSize option[value="5"]').length) { $('#s_pageSize').val('5'); }
        const initialSize = parseInt($('#s_pageSize').val(), 10);
        pageSize = Number.isFinite(initialSize) && initialSize > 0 ? Math.min(50, initialSize) : 5;
        attachEvents();
        if (typeof window.fillInvoiceCreatorsCMBAsync === 'function') {
            try { window.fillInvoiceCreatorsCMBAsync('filter_Causer', false); } catch (err) { /* Display empty select. */ }
        }
        if (typeof window.setupFamilySelector === 'function') {
            try { window.setupFamilySelector('selector_family'); } catch (err) { /* Display unchanged selector. */ }
        }
        initializeDatepickers();
        loadTableDataSMS();
    }

    // Compatibility with older inline handlers / other project code.
    window.loadTableDataSMS = loadTableDataSMS;
    window.btnRetryClicked = function (button, ids) {
        const identifiers = String(ids).split(',').map(function (x) { return Number(x.trim()); });
        // Unlike the on-row button, legacy callers may retry an id collection.
        if (identifiers.length === 1) { retrySend(button, identifiers[0]); return; }
        if (identifiers.some(function (id) { return !Number.isSafeInteger(id) || id <= 0; })) { return; }
        if (typeof window.ajaxAuthCall !== 'function') { return; }
        const btn = $(button).prop('disabled', true);
        window.ajaxAuthCall('POST', '/Notification/RetrySend', { ids: identifiers }, function (res) {
            btn.prop('disabled', false);
            if (res && res.success) { loadTableDataSMS(); }
            else if (typeof window.ShowError === 'function') { window.ShowError(res && res.message); }
        }, function (err) { btn.prop('disabled', false); if (typeof window.ajaxCallErrorLog === 'function') { window.ajaxCallErrorLog(err); } });
    };
    window.selectAllSMS = function (checkbox) {
        $('.customer-checkbox').prop('checked', Boolean(checkbox && checkbox.checked));
    };
    window.sentSmsV3State = function () { return { pageIndex: pageIndex, pageSize: pageSize, totalCount: totalRecordsSMSQueue, currentRows: currentRows.length }; };
    $(init);
})(window, document, window.jQuery);
