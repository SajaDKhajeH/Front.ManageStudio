/* QueueSMS V3 — UI layer only. Existing WebForms IDs and API endpoints remain unchanged. */
let pageIndex = 0;
let pageSize = 5;
var totalRecordsSMSQueue = 0;
var selectedSMSs = 0;

(function () {
    'use strict';
    const byId = (id) => document.getElementById(id);
    const selectedIds = new Set();
    let visibleIds = [];
    let requestVersion = 0;
    let loading = false;
    let deleting = false;
    const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
    const toPersian = (value) => String(value == null ? '' : value).replace(/[0-9]/g, d => persianDigits[Number(d)]);
    const toLatin = (value) => String(value == null ? '' : value)
        .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
        .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    const deleteSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg>';

    function showLoading(value) {
        loading = !!value;
        byId('qsmsLoading').hidden = !loading;
        byId('filterBtn').disabled = loading || deleting;
        byId('qsmsResetFilters').disabled = loading || deleting;
        if (loading) {
            byId('qsmsEmpty').hidden = true;
            byId('qsmsError').hidden = true;
            byId('qsmsTableWrap').hidden = true;
            byId('qsmsMobileCards').hidden = true;
        }
    }
    function errorState(message) {
        byId('qsmsErrorText').textContent = message;
        byId('qsmsError').hidden = false;
        byId('qsmsEmpty').hidden = true;
        byId('qsmsTableWrap').hidden = true;
        byId('qsmsMobileCards').hidden = true;
        showLoading(false);
    }
    function showFeedback(message, kind) {
        if (window.toastr && typeof window.toastr[kind] === 'function') window.toastr[kind](message, kind === 'success' ? 'موفق' : 'خطا');
        else if (kind === 'error' && typeof window.ShowError === 'function') window.ShowError(message);
    }
    function updateSelectionUi() {
        selectedSMSs = selectedIds.size;
        byId('qsmsSelectedCount').textContent = toPersian(selectedSMSs);
        byId('qsmsDeleteSelected').disabled = !selectedIds.size || deleting || loading;
        const all = byId('selectAll');
        const matched = visibleIds.filter(id => selectedIds.has(id)).length;
        all.checked = visibleIds.length > 0 && matched === visibleIds.length;
        all.indeterminate = matched > 0 && matched < visibleIds.length;
        all.disabled = visibleIds.length === 0 || loading || deleting;
        byId('queueSmsApp').querySelectorAll('.customer-checkbox[data-sms-id]').forEach(cb => {
            cb.checked = selectedIds.has(cb.getAttribute('data-sms-id'));
            cb.disabled = deleting;
        });
    }
    function clearSelection() {
        selectedIds.clear();
        updateSelectionUi();
    }
    function updatePagination(total, hasPrevious, hasNext) {
        byId('pageIndex').textContent = toPersian(pageIndex + 1);
        byId('countAllTable').textContent = toPersian(total);
        byId('qsmsHeaderCount').textContent = toPersian(total);
        byId('prevPageBtn').disabled = !hasPrevious || deleting || loading;
        byId('nextPageBtn').disabled = !hasNext || deleting || loading;
    }
    function dateRangeValid() {
        const from = toLatin(byId('filter_From_Date').value).trim();
        const to = toLatin(byId('filter_To_Date').value).trim();
        const shamsiKey = value => {
            const match = value.match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/);
            return match ? match[1] + match[2].padStart(2, '0') + match[3].padStart(2, '0') : null;
        };
        const a = shamsiKey(from), b = shamsiKey(to);
        if (a && b && a > b) {
            showFeedback('تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد.', 'error');
            return false;
        }
        return true;
    }
    function updateAppliedFilters() {
        const labels = [];
        const text = byId('filterInput').value.trim();
        const from = byId('filter_From_Date').value.trim();
        const to = byId('filter_To_Date').value.trim();
        const selectedType = byId('filter_typeId');
        if (text) labels.push('جستجو: ' + text);
        if (from) labels.push('از تاریخ ' + from);
        if (to) labels.push('تا تاریخ ' + to);
        if (selectedType.value && selectedType.value !== '0') labels.push('نوع پیامک: ' + selectedType.options[selectedType.selectedIndex].text);
        byId('qsmsFilterState').textContent = labels.length ? 'فیلترهای اعمال‌شده: ' + labels.join('  ·  ') : 'فیلتری اعمال نشده است';
    }
    function makeCheckbox(rowId, mobile) {
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.className = 'customer-checkbox'; // Legacy class retained.
        input.setAttribute('data-sms-id', rowId);
        input.setAttribute('aria-label', 'انتخاب پیامک');
        if (!mobile) input.id = 'ch_' + rowId; // Original checkbox ID retained.
        input.checked = selectedIds.has(rowId);
        return input;
    }
    function makeDeleteButton(rowId) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'qsms-delete-icon btnDataTable btnDataTable-delete';
        button.setAttribute('title', 'حذف پیامک از صف');
        button.setAttribute('aria-label', 'حذف پیامک از صف');
        button.setAttribute('data-delete-sms-id', rowId);
        button.innerHTML = deleteSvg;
        return button;
    }
    function renderTable(items) {
        const body = byId('dt_SMS');
        const mobile = byId('qsmsMobileCards');
        body.replaceChildren();
        mobile.replaceChildren();
        visibleIds = [];
        items.forEach(row => {
            const id = String(row.id == null ? '' : row.id).trim();
            if (!/^\d+$/.test(id)) return; // Deleting requires a valid existing ID.
            visibleIds.push(id);
            const title = String(row.title == null || row.title === '' ? 'بدون عنوان' : row.title);
            const date = row.sendAtDate == null || row.sendAtDate === '' ? '—' : toPersian(row.sendAtDate);
            const tr = document.createElement('tr');
            const selectionCell = document.createElement('td');
            selectionCell.appendChild(makeCheckbox(id, false));
            const titleCell = document.createElement('td');
            titleCell.className = 'qsms-row-title';
            titleCell.textContent = title;
            const dateCell = document.createElement('td');
            dateCell.className = 'qsms-row-date';
            dateCell.textContent = date;
            const operationCell = document.createElement('td');
            operationCell.appendChild(makeDeleteButton(id));
            tr.append(selectionCell, titleCell, dateCell, operationCell);
            body.appendChild(tr);

            const card = document.createElement('article');
            card.className = 'qsms-mobile-card';
            const cardHead = document.createElement('div');
            cardHead.className = 'qsms-mobile-card-head';
            const titleNode = document.createElement('strong');
            titleNode.className = 'qsms-mobile-title';
            titleNode.textContent = title;
            const cardSelection = document.createElement('label');
            cardSelection.className = 'qsms-mobile-select';
            cardSelection.appendChild(makeCheckbox(id, true));
            cardHead.append(titleNode, cardSelection);
            const cardBody = document.createElement('div');
            cardBody.className = 'qsms-mobile-card-body';
            const dateLabel = document.createElement('span');
            dateLabel.textContent = 'تاریخ ارسال';
            const dateValue = document.createElement('b');
            dateValue.textContent = date;
            cardBody.append(dateLabel, dateValue);
            const cardFoot = document.createElement('div');
            cardFoot.className = 'qsms-mobile-footer';
            cardFoot.appendChild(makeDeleteButton(id));
            card.append(cardHead, cardBody, cardFoot);
            mobile.appendChild(card);
        });
        updateSelectionUi();
    }
    function receiveResult(res, requestId) {
        if (requestId !== requestVersion) return;
        if (!res || !Array.isArray(res.items)) {
            errorState('پاسخ سرویس صف پیامک معتبر نیست. لطفاً دوباره تلاش کنید.');
            updatePagination(0, false, false);
            return;
        }
        const total = Number(res.totalCount);
        totalRecordsSMSQueue = Number.isFinite(total) && total >= 0 ? total : res.items.length;
        // Keep a non-empty page index from drifting beyond the current data after deletion.
        const finalPage = Math.max(0, Math.ceil(totalRecordsSMSQueue / Math.max(1, pageSize)) - 1);
        if (pageIndex > finalPage) {
            pageIndex = finalPage;
            showLoading(false);
            loadTableDataSMS();
            return;
        }
        renderTable(res.items);
        showLoading(false);
        updateSelectionUi();
        const hasPrevious = typeof res.hasPreviousPage === 'boolean' ? res.hasPreviousPage : pageIndex > 0;
        const hasNext = typeof res.hasNextPage === 'boolean' ? res.hasNextPage : (pageIndex + 1) * pageSize < totalRecordsSMSQueue;
        updatePagination(totalRecordsSMSQueue, hasPrevious, hasNext);
        const isEmpty = res.items.length === 0;
        byId('qsmsEmpty').hidden = !isEmpty;
        byId('qsmsTableWrap').hidden = isEmpty;
        byId('qsmsMobileCards').hidden = isEmpty;
        byId('qsmsError').hidden = true;
    }

    window.loadTableDataSMS = function () {
        if (deleting || !dateRangeValid()) return;
        const requestedSize = Number(byId('s_pageSize').value);
        if (Number.isFinite(requestedSize) && requestedSize > 0) pageSize = requestedSize;
        const params = new URLSearchParams();
        params.set('pageIndex', String(pageIndex));
        params.set('pageSize', String(pageSize));
        params.set('searchText', byId('filterInput').value.trim()); // Existing API searchText parameter.
        const typeId = byId('filter_typeId').value;
        if (typeId && typeId !== '0') params.set('notificationTemplateId', typeId);
        const from = byId('filter_From_Date').value.trim();
        const to = byId('filter_To_Date').value.trim();
        if (from) params.set('fromDate', from);
        if (to) params.set('toDate', to);
        const requestId = ++requestVersion;
        selectedIds.clear();
        visibleIds = [];
        updateSelectionUi();
        byId('dt_SMS').replaceChildren();
        byId('qsmsMobileCards').replaceChildren();
        showLoading(true);
        updatePagination(totalRecordsSMSQueue, false, false);
        updateAppliedFilters();
        ajaxGet('/NotificationSchedule/GetNotificationSchedules?' + params.toString(), function (res) {
            receiveResult(res, requestId);
        }, function () {
            if (requestId !== requestVersion) return;
            errorState('دریافت پیامک‌های صف با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
            updatePagination(0, false, false);
        });
    };
    window.fillNotificationTemplates = function () {
        const select = byId('filter_typeId');
        const previousValue = select.value;
        ajaxGet('/NotificationTemplate/GetAllForNotificationSchedule', function (templates) {
            if (!Array.isArray(templates)) return;
            select.replaceChildren(new Option('همه انواع پیامک', '0'));
            templates.forEach(template => {
                if (template && template.id != null) select.add(new Option(String(template.title || 'بدون عنوان'), String(template.id)));
            });
            if ([...select.options].some(option => option.value === previousValue)) select.value = previousValue;
        }, function () {
            // Failure to load template names must not hide the current SMS queue.
        });
    };
    window.selectAllSMS = function (checkbox) {
        visibleIds.forEach(id => checkbox.checked ? selectedIds.add(id) : selectedIds.delete(id));
        updateSelectionUi();
    };
    function finishDeleting(succeeded, failed) {
        deleting = false;
        if (succeeded > 0) showFeedback(toPersian(succeeded) + ' پیامک از صف حذف شد.', 'success');
        if (failed > 0) showFeedback('حذف ' + toPersian(failed) + ' پیامک انجام نشد.', 'error');
        clearSelection();
        loadTableDataSMS();
    }
    window.deleteNotificationSchedule = function (id) {
        const smsId = String(id);
        if (deleting || loading || !/^\d+$/.test(smsId)) return;
        if (!confirm('این پیامک از صف ارسال حذف شود؟')) return;
        deleting = true;
        updateSelectionUi();
        ajaxDelete('/NotificationSchedule/Delete?id=' + encodeURIComponent(smsId), function (res) {
            if (res && res.success) finishDeleting(1, 0);
            else {
                deleting = false;
                updateSelectionUi();
                showFeedback((res && res.message) || 'حذف پیامک انجام نشد.', 'error');
            }
        }, function (err) {
            deleting = false;
            updateSelectionUi();
            if (typeof window.ajaxCallErrorLog === 'function') window.ajaxCallErrorLog(err);
            else showFeedback('خطا در ارتباط با سرویس حذف پیامک.', 'error');
        });
    };
    window.deleteAllNotificationSchedule = function () {
        if (deleting || loading) return;
        const ids = [...selectedIds].filter(id => visibleIds.includes(id));
        if (!ids.length) {
            showFeedback('لطفاً ابتدا پیامک موردنظر را انتخاب کنید.', 'error');
            return;
        }
        if (!confirm('آیا از حذف ' + toPersian(ids.length) + ' پیامک انتخاب‌شده از صف ارسال اطمینان دارید؟')) return;
        deleting = true;
        updateSelectionUi();
        let completed = 0;
        let succeeded = 0;
        let failed = 0;
        ids.forEach(id => {
            ajaxDelete('/NotificationSchedule/Delete?id=' + encodeURIComponent(id), function (res) {
                if (res && res.success) succeeded++;
                else failed++;
                if (++completed === ids.length) finishDeleting(succeeded, failed);
            }, function (err) {
                failed++;
                if (typeof window.ajaxCallErrorLog === 'function') window.ajaxCallErrorLog(err);
                if (++completed === ids.length) finishDeleting(succeeded, failed);
            });
        });
    };

    document.addEventListener('DOMContentLoaded', function () {
        if (!byId('queueSmsApp')) return;
        $('#master_PageTitle').text('صف پیامک');
        if ([...byId('s_pageSize').options].some(o => o.value === '5')) byId('s_pageSize').value = '5';
        byId('filterBtn').addEventListener('click', function () { pageIndex = 0; loadTableDataSMS(); });
        byId('filterInput').addEventListener('keydown', function (event) {
            if (event.key === 'Enter') { event.preventDefault(); pageIndex = 0; loadTableDataSMS(); }
        });
        byId('qsmsResetFilters').addEventListener('click', function () {
            byId('filterInput').value = '';
            byId('filter_From_Date').value = '';
            byId('filter_To_Date').value = '';
            byId('filter_typeId').value = '0';
            pageIndex = 0;
            loadTableDataSMS();
        });
        byId('qsmsRetryBtn').addEventListener('click', loadTableDataSMS);
        byId('prevPageBtn').addEventListener('click', function () {
            if (pageIndex > 0) { pageIndex--; loadTableDataSMS(); }
        });
        byId('nextPageBtn').addEventListener('click', function () {
            pageIndex++;
            loadTableDataSMS();
        });
        byId('s_pageSize').addEventListener('change', function () { pageIndex = 0; loadTableDataSMS(); });
        byId('queueSmsApp').addEventListener('change', function (event) {
            const checkbox = event.target.closest('.customer-checkbox[data-sms-id]');
            if (!checkbox) return;
            const id = checkbox.getAttribute('data-sms-id');
            if (checkbox.checked) selectedIds.add(id);
            else selectedIds.delete(id);
            updateSelectionUi();
        });
        byId('queueSmsApp').addEventListener('click', function (event) {
            const btn = event.target.closest('[data-delete-sms-id]');
            if (btn) deleteNotificationSchedule(btn.getAttribute('data-delete-sms-id'));
        });
        if (window.jQuery && $.fn && typeof $.fn.persianDatepicker === 'function') {
            ['filter_From_Date', 'filter_To_Date'].forEach(id => {
                $('#' + id).persianDatepicker({
                    format: 'YYYY/MM/DD',
                    initialValue: false,
                    autoClose: true,
                    calendar: { persian: { locale: 'fa' } }
                });
            });
        }
        fillNotificationTemplates();
        loadTableDataSMS();
    });
})();
