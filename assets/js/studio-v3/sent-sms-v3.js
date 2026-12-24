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
    const selectedIds = new Set();
    let deleting = false;
    let retrying = false;
    let lastFilter = null;
    let retryAllPlan = null;
    let retryAllSerial = 0;
    // DELETE /Notification/Delete?id= (NotificationController): soft-deletes a failed/unsent history row only.
    // Never use NotificationSchedule/Delete here: its IDs belong to the SMS queue.
    const deleteRoute = '/Notification/Delete';
    const locked = () => busy || deleting || retrying;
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
        // 0 = canceled (e.g. the appointment changed): neither deletable nor retryable.
        const title = clean(row.statusText) || (status === -1 ? 'ناموفق' : status === 0 ? 'لغو شده' : status === 1 ? 'ارسال نشده' : status === 2 ? 'در انتظار ارسال' : status === 3 ? 'ارسال شده' : 'نامشخص');
        const kind = status === -1 ? 'is-failed' : status === 3 ? 'is-success' : status === 2 ? 'is-pending' : (status === 1 || status === 0) ? 'is-unsent' : '';
        return { title, kind, retry: status === -1 };
    }
    function el(tag, cls, content) {
        const node = document.createElement(tag);
        if (cls) { node.className = cls; }
        if (content !== undefined) { node.textContent = String(content); }
        return node;
    }
    function eligibleId(row) {
        if (!row || (Number(row.status) !== -1 && Number(row.status) !== 1)) return null;
        const raw = clean(row.id);
        const id = Number(raw);
        return /^\d+$/.test(raw) && Number.isSafeInteger(id) && id > 0 ? id : null;
    }
    function visibleEligibleIds() {
        return [...new Set(currentRows.map(eligibleId).filter(id => id !== null))];
    }
    function selectionCheckbox(row) {
        const id = eligibleId(row);
        if (id === null) return null;
        const input = el('input', 'ss-row-checkbox customer-checkbox');
        input.type = 'checkbox'; input.dataset.smsId = String(id);
        input.setAttribute('aria-label', 'انتخاب پیامک به شماره ' + clean(row.mobile));
        input.checked = selectedIds.has(id);
        input.addEventListener('change', function () {
            if (locked() || !visibleEligibleIds().includes(id)) { updateSelection(); return; }
            if (input.checked) selectedIds.add(id); else selectedIds.delete(id);
            updateSelection();
        });
        return input;
    }
    function updateSelection() {
        const ids = visibleEligibleIds();
        const allowed = new Set(ids);
        for (const id of selectedIds) if (!allowed.has(id)) selectedIds.delete(id);
        const all = document.getElementById('ssSelectAll');
        const blocked = locked();
        all.checked = ids.length > 0 && selectedIds.size === ids.length;
        all.indeterminate = selectedIds.size > 0 && selectedIds.size < ids.length;
        all.disabled = blocked || !ids.length;
        document.getElementById('ssSelectedCount').textContent = persian(selectedIds.size);
        const del = document.getElementById('ssDeleteSelected');
        del.disabled = blocked || !selectedIds.size;
        document.getElementById('ssRetrySelected').disabled = blocked || !selectedFailedIds().length;
        root.querySelectorAll('.ss-row-checkbox').forEach(cb => {
            cb.checked = selectedIds.has(Number(cb.dataset.smsId)); cb.disabled = blocked;
        });
        root.querySelectorAll('.ss-retry').forEach(btn => { btn.disabled = blocked; });
        $('#filterBtn, #ssClearFilters, #s_pageSize, #ssRetryAll').prop('disabled', blocked);
        if (blocked) $('#prevPageBtn, #nextPageBtn').prop('disabled', true);
    }
    function selectedFailedIds() {
        return currentRows.filter(function (r) { return Number(r.status) === -1; })
            .map(eligibleId).filter(function (id) { return id !== null && selectedIds.has(id); });
    }
    async function retrySelected() {
        if (locked()) return;
        const ids = [...new Set(selectedFailedIds())];
        if (!ids.length) return;
        if (typeof window.ajaxAuthCall !== 'function') { feedback('امکان تلاش مجدد در این صفحه فراهم نیست.', true); return; }
        const skipped = selectedIds.size - ids.length;
        if (!window.confirm('تعداد ' + persian(ids.length) + ' پیامک ناموفقِ انتخاب‌شده دوباره ارسال می‌شود.' +
            (skipped > 0 ? '\n' + persian(skipped) + ' پیامک انتخاب‌شده ناموفق نیست و ارسال نمی‌شود.' : '') + '\nادامه می‌دهید؟')) return;
        retrying = true; updateSelection();
        let ok = 0, fail = 0, firstError = '';
        for (let i = 0; i < ids.length; i += 50) {
            feedback('در حال ارسال مجدد: ' + persian(Math.min(i, ids.length)) + ' از ' + persian(ids.length), false);
            const r = await postRetryChunk(ids.slice(i, i + 50));
            ok += r.ok; fail += r.fail; if (r.message && !firstError) firstError = clean(r.message);
        }
        retrying = false; selectedIds.clear();
        feedback(persian(ok) + ' پیامک ارسال شد.' + (fail ? ' ارسال ' + persian(fail) + ' پیامک انجام نشد.' + (firstError ? ' ' + firstError : '') : ''), fail > 0);
        if (ok && window.toastr && typeof window.toastr.success === 'function') window.toastr.success(persian(ok) + ' پیامک ارسال شد.');
        loadTableDataSMS();
    }
    function selectVisible(checked) {
        if (locked()) return;
        selectedIds.clear();
        if (checked) visibleEligibleIds().forEach(id => selectedIds.add(id));
        updateSelection();
    }
    function feedback(message, error) {
        $('#ssDeleteFeedback').prop('hidden', false).toggleClass('is-error', !!error).text(message);
    }
    function deleteOne(id) {
        return new Promise(resolve => {
            try {
                const request = window.ajaxDelete(deleteRoute + '?id=' + encodeURIComponent(id),
                    res => resolve({ok: !!(res && res.success), message: res && res.message}),
                    err => resolve({ok: false, message: err && (err.status === 404 || err.status === 405) ? 'مسیر حذف پیامک در بک‌اند در دسترس نیست.' : 'خطا در ارتباط با سرویس حذف.'}));
                if (request && typeof request.catch === 'function') request.catch(() => resolve({ok: false, message: 'خطا در ارتباط با سرویس حذف.'}));
            } catch (_) { resolve({ok: false, message: 'امکان فراخوانی سرویس حذف وجود ندارد.'}); }
        });
    }
    async function deleteSelected() {
        if (locked()) return;
        const ids = visibleEligibleIds().filter(id => selectedIds.has(id));
        if (!ids.length) return;
        if (typeof window.ajaxDelete !== 'function') { feedback('سرویس حذف در این صفحه در دسترس نیست.', true); return; }
        if (!window.confirm('آیا از حذف ' + persian(ids.length) + ' پیامک انتخاب‌شده اطمینان دارید؟\nاین عملیات قابل بازگشت نیست.')) return;
        deleting = true; updateSelection();
        let succeeded = 0, failed = 0, firstError = '';
        for (const id of ids) {
            feedback('در حال حذف پیامک‌ها: ' + persian(succeeded + failed) + ' از ' + persian(ids.length), false);
            const result = await deleteOne(id);
            if (result.ok) succeeded++;
            else { failed++; if (!firstError) firstError = clean(result.message); }
        }
        deleting = false; selectedIds.clear();
        feedback(persian(succeeded) + ' پیامک حذف شد.' + (failed ? ' حذف ' + persian(failed) + ' پیامک انجام نشد.' + (firstError ? ' ' + firstError : '') : ''), failed > 0);
        if (succeeded && window.toastr && typeof window.toastr.success === 'function') window.toastr.success(persian(succeeded) + ' پیامک حذف شد.');
        loadTableDataSMS();
    }
    function badge(meta) { return el('span', 'ss-badge ' + meta.kind, meta.title); }
    function retryBtn(row) {
        const button = el('button', 'ss-retry', 'تلاش مجدد');
        button.type = 'button';
        button.setAttribute('aria-label', 'تلاش مجدد برای پیامک به شماره ' + clean(row.mobile));
        button.addEventListener('click', function () { retrySend(this, row.id); });
        return button;
    }
    // Not an .ss-retry: reading the error stays available while the page is locked.
    function errorBtn(row) {
        const button = el('button', 'ss-error-view');
        button.type = 'button';
        button.title = 'مشاهده متن خطا';
        button.setAttribute('aria-label', 'مشاهده متن خطای پیامک به شماره ' + clean(row.mobile));
        button.setAttribute('aria-haspopup', 'dialog');
        // Static markup only; API data never goes through innerHTML.
        button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
        button.addEventListener('click', function () { openError(row, button); });
        return button;
    }
    let errorOpener = null;
    function openError(row, opener) {
        errorOpener = opener;
        document.getElementById('ssErrorMobile').textContent = 'شماره گیرنده: ' + showValue(row.mobile);
        document.getElementById('ssErrorText').textContent = clean(row.failedText) || 'متن خطایی برای این پیامک ثبت نشده است.';
        document.getElementById('ssErrorModal').hidden = false;
        document.getElementById('ssErrorClose').focus();
    }
    function closeError() {
        const modal = document.getElementById('ssErrorModal');
        if (modal.hidden) return;
        modal.hidden = true;
        if (errorOpener && errorOpener.isConnected) errorOpener.focus();
        errorOpener = null;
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
        const selection = el('td', 'ss-selection-cell');
        const checkbox = selectionCheckbox(row);
        if (checkbox) selection.appendChild(checkbox);
        else { const dash = el('span', 'ss-not-selectable', '—'); dash.title = 'این پیامک قابل حذف نیست'; selection.appendChild(dash); }
        const mobile = el('td', 'ss-date', showValue(row.mobile));
        const textTd = el('td'); textTd.appendChild(textContentWithExpand(row.text));
        const created = el('td', 'ss-date', persian(showValue(row.creationDateTime)));
        const creator = el('td', '', showValue(row.creator));
        const statusTd = el('td'); const stat = el('div', 'ss-row-status');
        const meta = statusMeta(row); stat.appendChild(badge(meta));
        if (meta.retry) { stat.appendChild(errorBtn(row)); }
        if (meta.retry && row.id !== undefined && row.id !== null) { stat.appendChild(retryBtn(row)); }
        statusTd.appendChild(stat);
        const sent = el('td', 'ss-date', persian(showValue(row.sendDateTime)));
        [selection, mobile, textTd, created, creator, statusTd, sent].forEach(function (td) { tr.appendChild(td); });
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
        const checkbox = selectionCheckbox(row);
        if (checkbox) { const label = el('label', 'ss-mobile-select'); label.append(checkbox, el('span', '', 'انتخاب')); head.appendChild(label); }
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
        if (meta.retry) {
            const actions = el('div', 'ss-row-status'); actions.appendChild(errorBtn(row));
            if (row.id !== undefined && row.id !== null) { actions.appendChild(retryBtn(row)); }
            card.appendChild(actions);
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
        updateSelection();
    }
    function readFilter() {
        return {
            fromDate: clean($('#filter_From_Date').val()),
            toDate: clean($('#filter_To_Date').val()),
            familyId: (function () { const id = clean($('#selector_familyDisplay').attr('data-id')); return id === '0' ? '' : id; })(),
            familyText: clean($('#selector_familyDisplay').attr('data-family-title') || $('#selector_familyDisplay').val()),
            familyTyped: clean($('#selector_familyDisplay').val()),
            creatorId: clean($('#filter_Causer').val()),
            creatorText: clean($('#filter_Causer option:selected').text()),
            onlyQueued: $('#filter_OnlyQueued').prop('checked'),
            searchText: clean($('#filterInput').val())
        };
    }
    function validateFilter(filter) {
        if (filter.familyTyped && !filter.familyId) {
            state(false, false, 'مشتری را جستجو کنید (Enter) و از فهرست نتایج انتخاب کنید، یا کادر مشتری را خالی بگذارید.', true);
            return false;
        }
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
        if (deleting || retrying) return;
        selectedIds.clear(); currentRows = []; updateSelection();
        if (typeof window.ajaxGet !== 'function') {
            clearRendered(); state(false, false, 'ابزار ارتباط با سرور (ajaxGet) در این صفحه بارگذاری نشده است.', true); return;
        }
        const rawPageSize = parseInt($('#s_pageSize').val(), 10);
        if (Number.isFinite(rawPageSize) && rawPageSize > 0) { pageSize = Math.min(50, rawPageSize); }
        const filter = readFilter();
        if (!validateFilter(filter)) { return; }
        renderAppliedFilters(filter);
        lastFilter = filter;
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
                const lastPage = Math.max(0, Math.ceil(totalRecordsSMSQueue / pageSize) - 1);
                if (pageIndex > lastPage) { pageIndex = lastPage; loadTableDataSMS(); return; }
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
        if (locked()) return;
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
        retrying = true; selectedIds.clear(); updateSelection();
        btn.prop('disabled', true).text('در حال ارسال...');
        window.ajaxAuthCall('POST', '/Notification/RetrySend', { ids: [integer] }, function (res) {
            retrying = false; btn.prop('disabled', false).text(initial);
            if (res && res.success) {
                if (window.toastr && typeof window.toastr.success === 'function') { window.toastr.success('درخواست تلاش مجدد ثبت شد.'); }
                loadTableDataSMS();
            } else if (typeof window.ShowError === 'function') {
                window.ShowError(res && res.message ? res.message : 'ارسال دوباره موفق نبود.');
            } else {
                state(false, false, res && res.message ? res.message : 'ارسال دوباره موفق نبود.', true);
            }
            if (!(res && res.success)) loadTableDataSMS();
        }, function (err) {
            retrying = false; btn.prop('disabled', false).text(initial);
            if (typeof window.ajaxCallErrorLog === 'function') { window.ajaxCallErrorLog(err); }
            else { state(false, false, 'ارتباط برای تلاش مجدد با مشکل مواجه شد.', true); }
            loadTableDataSMS();
        });
    }

    // ---- Retry all failed SMS (current filters) -------------------------------------------
    // No bulk endpoint exists: collect failed ids page by page via GetNotifications (isFailed=true),
    // show a summary, then POST /Notification/RetrySend in chunks.
    const RETRY_PAGE = 100, RETRY_MAX_PAGES = 50, RETRY_CHUNK = 50;
    function fetchFailedPage(filter, index) {
        return new Promise(function (resolve, reject) {
            const f = Object.assign({}, filter, { onlyQueued: true });
            const saveIndex = pageIndex, saveSize = pageSize;
            pageIndex = index; pageSize = RETRY_PAGE;
            const query = buildQuery(f);
            pageIndex = saveIndex; pageSize = saveSize;
            window.ajaxGet('/Notification/GetNotifications' + query, resolve, reject);
        });
    }
    function setModal(open) { document.getElementById('ssRetryModal').hidden = !open; }
    function modalBody() { const b = document.getElementById('ssRetryBody'); b.replaceChildren(); return b; }
    function closeRetryAll() { retryAllSerial++; retryAllPlan = null; setModal(false); }
    function sumItem(label, value) {
        const d = el('div', 'ss-sum-item'); d.appendChild(el('span', '', label)); d.appendChild(el('strong', '', value)); return d;
    }
    function renderPlan(plan) {
        const body = modalBody();
        if (!plan.ids.length) {
            body.appendChild(el('p', '', 'پیامک ناموفقی مطابق فیلترهای فعلی وجود ندارد.'));
            $('#ssRetryConfirm').prop('disabled', true); return;
        }
        body.appendChild(el('p', '', 'پیامک‌های ناموفقِ مطابق فیلترهای فعلی دوباره ارسال می‌شوند:'));
        const grid = el('div', 'ss-sum-grid');
        grid.appendChild(sumItem('تعداد پیامک', persian(plan.ids.length)));
        grid.appendChild(sumItem('تعداد شماره گیرنده', persian(plan.mobiles.size)));
        body.appendChild(grid);
        if (activeFilterLabels.length) { body.appendChild(el('div', 'ss-caption', 'فیلترها: ' + activeFilterLabels.join(' | '))); }
        const creators = Array.from(plan.creators.entries()).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);
        if (creators.length) {
            body.appendChild(el('div', 'ss-caption', 'به تفکیک ثبت‌کننده:'));
            const ul = el('ul', 'ss-sum-list');
            creators.forEach(function (c) { ul.appendChild(el('li', '', c[0] + ': ' + persian(c[1]))); });
            body.appendChild(ul);
        }
        body.appendChild(el('div', 'ss-caption', 'نمونه پیامک‌ها:'));
        const sample = el('ul', 'ss-sum-list');
        plan.sample.forEach(function (r) { sample.appendChild(el('li', '', showValue(r.mobile) + ' — ' + messageText(r.text))); });
        body.appendChild(sample);
        if (plan.truncated) { body.appendChild(el('div', 'ss-sum-note', 'فقط ' + persian(plan.ids.length) + ' پیامک اول بارگذاری شد؛ پس از ارسال، دوباره اجرا کنید.')); }
        body.appendChild(el('div', 'ss-sum-note', 'پیامک‌هایی که دیگر معتبر نباشند (مثلاً نوبت لغوشده) توسط سرور ارسال نمی‌شوند.'));
        $('#ssRetryConfirm').prop('disabled', false);
    }
    async function openRetryAll() {
        if (locked()) return;
        if (typeof window.ajaxGet !== 'function' || typeof window.ajaxAuthCall !== 'function') { state(false, false, 'ابزار ارتباط با سرور در این صفحه بارگذاری نشده است.', true); return; }
        const filter = readFilter();
        if (!validateFilter(filter)) return;
        const serial = ++retryAllSerial;
        retryAllPlan = null;
        setModal(true);
        $('#ssRetryConfirm').prop('disabled', true);
        const loading = modalBody(); loading.appendChild(el('p', '', 'در حال بررسی پیامک‌های ناموفق...'));
        const plan = { ids: [], mobiles: new Set(), creators: new Map(), sample: [], truncated: false };
        try {
            for (let i = 0; i < RETRY_MAX_PAGES; i++) {
                const res = await fetchFailedPage(filter, i);
                if (serial !== retryAllSerial) return;
                if (!res || !Array.isArray(res.items)) throw new Error('bad response');
                res.items.forEach(function (r) {
                    const id = eligibleId(r);
                    if (id === null || Number(r.status) !== -1 || plan.ids.includes(id)) return;
                    plan.ids.push(id); plan.mobiles.add(clean(r.mobile));
                    const c = showValue(r.creator); plan.creators.set(c, (plan.creators.get(c) || 0) + 1);
                    if (plan.sample.length < 5) plan.sample.push(r);
                });
                if (!res.hasNextPage) break;
                if (i === RETRY_MAX_PAGES - 1) plan.truncated = true;
            }
        } catch (err) {
            if (serial !== retryAllSerial) return;
            const b = modalBody(); b.appendChild(el('p', 'ss-sum-error', 'دریافت فهرست پیامک‌های ناموفق انجام نشد. دوباره تلاش کنید.'));
            return;
        }
        retryAllPlan = plan;
        renderPlan(plan);
    }
    function postRetryChunk(ids) {
        return new Promise(function (resolve) {
            window.ajaxAuthCall('POST', '/Notification/RetrySend', { ids: ids }, function (res) {
                if (res && res.success && Array.isArray(res.data)) {
                    const ok = res.data.filter(function (x) { return x && x.success; }).length;
                    resolve({ ok: ok, fail: ids.length - ok });
                } else { resolve({ ok: 0, fail: ids.length, message: res && res.message }); }
            }, function () { resolve({ ok: 0, fail: ids.length, message: 'خطا در ارتباط با سرور.' }); });
        });
    }
    async function confirmRetryAll() {
        const plan = retryAllPlan;
        if (!plan || !plan.ids.length || retrying) return;
        retrying = true; updateSelection();
        $('#ssRetryConfirm, #ssRetryCancel').prop('disabled', true);
        let ok = 0, fail = 0, firstError = '';
        for (let i = 0; i < plan.ids.length; i += RETRY_CHUNK) {
            const b = modalBody(); b.appendChild(el('p', '', 'در حال ارسال: ' + persian(Math.min(i, plan.ids.length)) + ' از ' + persian(plan.ids.length)));
            const r = await postRetryChunk(plan.ids.slice(i, i + RETRY_CHUNK));
            ok += r.ok; fail += r.fail; if (r.message && !firstError) firstError = clean(r.message);
        }
        retrying = false; retryAllPlan = null;
        const b = modalBody();
        b.appendChild(el('p', '', persian(ok) + ' پیامک با موفقیت ارسال شد.'));
        if (fail) { b.appendChild(el('p', 'ss-sum-error', persian(fail) + ' پیامک ارسال نشد.' + (firstError ? ' ' + firstError : ''))); }
        $('#ssRetryCancel').prop('disabled', false);
        loadTableDataSMS();
    }
    function resetFamily() {
        // Reuse the existing selector's clear action and normalize the visible state.
        const remove = $('#selector_familyRemoveButton');
        if (remove.length) { remove.trigger('click'); }
        $('#selector_familyDisplay').val('').attr('data-id', '').attr('data-family-title', '');
        $('#selector_familypopupBox').hide();
    }
    function resetFilters() {
        if (locked()) return;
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
        $('#ssSelectAll').on('change', function () { selectVisible(this.checked); });
        $('#ssDeleteSelected').on('click', deleteSelected);
        $('#ssRetrySelected').on('click', retrySelected);
        $('#filterBtn').on('click', function () { if (!locked()) { pageIndex = 0; loadTableDataSMS(); } });
        $('#filterInput').on('keydown', function (event) {
            if (event.key === 'Enter') { event.preventDefault(); if (!locked()) { pageIndex = 0; loadTableDataSMS(); } }
        });
        $('#nextPageBtn').on('click', function () { if (!locked()) { pageIndex += 1; loadTableDataSMS(); } });
        $('#prevPageBtn').on('click', function () { if (!locked() && pageIndex > 0) { pageIndex -= 1; loadTableDataSMS(); } });
        $('#s_pageSize').on('change', function () { if (!locked()) { pageIndex = 0; loadTableDataSMS(); } });
        $('#ssClearFilters').on('click', resetFilters);
        $('#ssRetryAll').on('click', openRetryAll);
        $('#ssRetryCancel').on('click', closeRetryAll);
        $('#ssRetryConfirm').on('click', confirmRetryAll);
        $('#ssRetryModal').on('click', function (e) { if (e.target === this && !retrying) closeRetryAll(); });
        $(document).on('keydown', function (e) { if (e.key === 'Escape' && !retrying && !document.getElementById('ssRetryModal').hidden) closeRetryAll(); });
        $('#ssErrorClose').on('click', closeError);
        $('#ssErrorModal').on('click', function (e) { if (e.target === this) closeError(); });
        $(document).on('keydown', function (e) { if (e.key === 'Escape') closeError(); });
        $('#ssToggleFilters').on('click', function () {
            const expanded = this.getAttribute('aria-expanded') === 'true';
            this.setAttribute('aria-expanded', String(!expanded));
            $('#ssFilterFields').toggleClass('is-open', !expanded);
            this.lastChild.textContent = expanded ? ' نمایش فیلترها' : ' بستن فیلترها';
        });
    }
    function init() {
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
        if (locked()) return;
        const identifiers = String(ids).split(',').map(function (x) { return Number(x.trim()); });
        // Unlike the on-row button, legacy callers may retry an id collection.
        if (identifiers.length === 1) { retrySend(button, identifiers[0]); return; }
        if (identifiers.some(function (id) { return !Number.isSafeInteger(id) || id <= 0; })) { return; }
        if (typeof window.ajaxAuthCall !== 'function') { return; }
        retrying = true; selectedIds.clear(); updateSelection();
        const btn = $(button).prop('disabled', true);
        window.ajaxAuthCall('POST', '/Notification/RetrySend', { ids: identifiers }, function (res) {
            retrying = false; btn.prop('disabled', false);
            if (res && res.success) { loadTableDataSMS(); }
            else { if (typeof window.ShowError === 'function') window.ShowError(res && res.message); loadTableDataSMS(); }
        }, function (err) { retrying = false; btn.prop('disabled', false); if (typeof window.ajaxCallErrorLog === 'function') { window.ajaxCallErrorLog(err); } loadTableDataSMS(); });
    };
    window.selectAllSMS = function (checkbox) {
        selectVisible(Boolean(checkbox && checkbox.checked));
    };
    window.sentSmsV3State = function () { return { pageIndex: pageIndex, pageSize: pageSize, totalCount: totalRecordsSMSQueue, currentRows: currentRows.length }; };
    $(init);
})(window, document, window.jQuery);
