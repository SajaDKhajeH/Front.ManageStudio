/*
 * SendSms V3 — presentation + safe server pagination.
 * Existing ASP.NET IDs, public global functions and API endpoints are preserved.
 * /Family/GetFamilies supports: pageIndex,pageSize,fromDate,todate,active,discoveryMethod,onlyDebtors,minInvoiceTotal,maxInvoiceTotal,tagId
 * (all filters run on the server across the entire dataset).
 */
(function (window, document) {
    'use strict';
    var $ = window.jQuery;
    if (!$ || !document.getElementById('sendSmsApp')) return;

    var defaults = {
        maxPageSize: 50,
        tagsEndpoint: '/Tag/GetAllForFamily', // GET -> [{id,title,...}] family tags.
        tagOptions: null,                     // Alternative: [{id: 1, title: 'مشتری ویژه'}, ...]
        supportedFilters: { debtor: true, invoiceRange: true, tag: true }, // GET /Family/GetFamilies: OnlyDebtors, MinInvoiceTotal, MaxInvoiceTotal, TagId
        queryKeys: { debtor: 'onlyDebtors', invoiceMin: 'minInvoiceTotal', invoiceMax: 'maxInvoiceTotal', tag: 'tagId' }
    };
    var external = window.SendSmsV3Config || {};
    var config = $.extend(true, {}, defaults, external);
    var selectedIds = new Set();
    var currentRows = [];
    var currentTotal = 0;
    var pageIndex = 0;
    var pageSize = 5;
    var loading = false;
    var submitting = false;
    var requestSerial = 0;
    var appliedSignature = '';
    var caretPos = 0;

    /* Compatibility with earlier inline code. */
    window.selectedFamily_SMS = 0;
    window.totalRecordsSMS = 0;
    window.pageIndex = 0;
    window.pageSize = 5;

    function el(id) { return document.getElementById(id); }
    function digits(value) { return String(value == null ? '' : value).replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 1776); }).replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); }); }
    function commaNumber(num) { return (Number(num) || 0).toLocaleString('fa-IR'); }
    function safeText(value) { return value == null ? '' : String(value); }
    function showListMessage(message, isError) {
        var node = el('smsListMessage'); if (!node) return;
        node.textContent = safeText(message); node.hidden = !message; node.classList.toggle('is-error', !!isError);
    }
    function showSendMessage(message, isSuccess) {
        var node = el('smsSendMessage'); if (!node) return;
        node.textContent = safeText(message); node.hidden = !message; node.classList.toggle('is-success', !!isSuccess);
    }
    function showFilterMessage(message) { var node = el('smsFilterWarning'); node.textContent = safeText(message); node.hidden = !message; }
    function notifyError(message) {
        if (typeof window.ShowError === 'function') window.ShowError(message);
        else if (window.toastr && typeof window.toastr.error === 'function') window.toastr.error(message, 'خطا');
        else window.alert(message);
    }
    function notifySuccess(message) {
        if (window.toastr && typeof window.toastr.success === 'function') window.toastr.success(message, 'موفق');
        else window.alert(message);
    }
    function formatMoneyInput(value) {
        var val = digits(value).replace(/[٬،,\s]/g, '');
        return /^\d*$/.test(val) ? val : null;
    }
    function normalizeDate(value) { return digits(value).trim().replace(/-/g, '/'); }
    function validateDate(value) { return !value || /^\d{4}\/\d{2}\/\d{2}$/.test(value); }
    function selectValue(id) { return el(id) ? el(id).value : ''; }
    function currentPageIds() { return currentRows.map(function (row) { return String(row.id); }).filter(function (id) { return id !== '' && id !== 'undefined' && id !== 'null'; }); }

    function updateSelectionUI() {
        var count = selectedIds.size;
        window.selectedFamily_SMS = count;
        $('#countSelectd, #smsSelectedSummary').text(commaNumber(count));
        var ids = currentPageIds();
        var checked = ids.filter(function (id) { return selectedIds.has(id); }).length;
        var all = el('selectAll');
        all.checked = ids.length > 0 && checked === ids.length;
        all.indeterminate = checked > 0 && checked < ids.length;
        all.disabled = ids.length === 0;
        $('#smsClearSelection').prop('disabled', count === 0);
    }
    function clearSelection() { selectedIds.clear(); $('.customer-checkbox').prop('checked', false); $('#FamilyList tr').removeClass('is-selected'); updateSelectionUI(); }
    function selectAllCustomers(input) {
        currentPageIds().forEach(function (id) { if (input.checked) selectedIds.add(id); else selectedIds.delete(id); });
        $('#FamilyList .customer-checkbox').each(function () { this.checked = selectedIds.has(String(this.dataset.id)); $(this).closest('tr').toggleClass('is-selected', this.checked); });
        updateSelectionUI();
    }
    function selectOneCustomer(input) {
        var id = String(input.dataset.id || input.id.replace(/^ch_/, ''));
        if (!id) return;
        if (input.checked) selectedIds.add(id); else selectedIds.delete(id);
        $(input).closest('tr').toggleClass('is-selected', input.checked);
        updateSelectionUI();
    }

    function currentFilters() {
        var invoiceMin = formatMoneyInput(selectValue('filter_InvoiceMin'));
        var invoiceMax = formatMoneyInput(selectValue('filter_InvoiceMax'));
        return {
            fromDate: normalizeDate(selectValue('filter_From_Date')),
            toDate: normalizeDate(selectValue('filter_To_Date')),
            discoveryMethod: selectValue('filter_Hospital'),
            onlyDebtors: el('filter_BedFamily').checked,
            invoiceMin: invoiceMin, invoiceMax: invoiceMax,
            invoiceMinPresent: !!selectValue('filter_InvoiceMin').trim(),
            invoiceMaxPresent: !!selectValue('filter_InvoiceMax').trim(),
            tagId: selectValue('filter_Tag')
        };
    }
    function validateFilters(filters) {
        if (!validateDate(filters.fromDate) || !validateDate(filters.toDate)) return 'تاریخ را به‌شکل ۱۴۰۵/۰۸/۲۲ وارد کنید.';
        if (filters.fromDate && filters.toDate && filters.fromDate > filters.toDate) return 'تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد.';
        if ((filters.invoiceMinPresent && filters.invoiceMin === null) || (filters.invoiceMaxPresent && filters.invoiceMax === null)) return 'رنج مبلغ فقط باید شامل عدد باشد.';
        if (filters.invoiceMin !== null && filters.invoiceMax !== null && filters.invoiceMin !== '' && filters.invoiceMax !== '' && Number(filters.invoiceMin) > Number(filters.invoiceMax)) return 'مبلغ شروع نباید از مبلغ پایان بیشتر باشد.';
        if (filters.onlyDebtors && !config.supportedFilters.debtor) return 'فیلتر «فقط مشتریان بدهکار» هنوز در API لیست مشتریان تأیید نشده است. برای جلوگیری از ارسال به مخاطبان اشتباه، فیلتر اعمال نشد.';
        if ((filters.invoiceMinPresent || filters.invoiceMaxPresent) && !config.supportedFilters.invoiceRange) return 'فیلتر مبلغ مجموع فاکتورهای مشتری نیازمند پشتیبانی API سرور است. لطفاً قرارداد موجود در راهنمای پکیج را متصل کنید.';
        if (filters.tagId && !config.supportedFilters.tag) return 'فیلتر تگ مشتری باید توسط API سراسری لیست مشتریان اعمال شود و در حال حاضر تأیید نشده است.';
        return '';
    }
    function buildQuery(filters) {
        var parts = new URLSearchParams();
        parts.set('pageIndex', String(pageIndex));
        parts.set('pageSize', String(pageSize));
        parts.set('fromDate', filters.fromDate);
        parts.set('todate', filters.toDate);     // Exact legacy case retained.
        parts.set('active', 'true');
        if (filters.discoveryMethod) parts.set('discoveryMethod', filters.discoveryMethod);
        if (filters.onlyDebtors && config.supportedFilters.debtor) parts.set(config.queryKeys.debtor, 'true');
        if (filters.invoiceMinPresent && config.supportedFilters.invoiceRange) parts.set(config.queryKeys.invoiceMin, filters.invoiceMin);
        if (filters.invoiceMaxPresent && config.supportedFilters.invoiceRange) parts.set(config.queryKeys.invoiceMax, filters.invoiceMax);
        if (filters.tagId && config.supportedFilters.tag) parts.set(config.queryKeys.tag, filters.tagId);
        return '?' + parts.toString();
    }
    function renderTable(rows) {
        var tbody = el('FamilyList');
        var fragment = document.createDocumentFragment();
        rows.forEach(function (row) {
            if (!row || row.id == null) return;
            var id = String(row.id);
            var tr = document.createElement('tr');
            var isChecked = selectedIds.has(id);
            if (isChecked) tr.className = 'is-selected';
            var tdCheckbox = document.createElement('td');
            var checkbox = document.createElement('input');
            checkbox.type = 'checkbox'; checkbox.id = 'ch_' + id; checkbox.className = 'customer-checkbox'; checkbox.dataset.id = id; checkbox.checked = isChecked;
            checkbox.setAttribute('aria-label', 'انتخاب ' + (row.title || 'مشتری'));
            tdCheckbox.appendChild(checkbox);
            var tdName = document.createElement('td'); tdName.textContent = safeText(row.title || 'بدون عنوان');
            tr.appendChild(tdCheckbox); tr.appendChild(tdName); fragment.appendChild(tr);
        });
        tbody.replaceChildren(fragment);
        el('smsEmptyList').hidden = rows.length > 0;
        updateSelectionUI();
    }
    function setLoading(isLoading) {
        loading = isLoading;
        $('#prevPageBtn, #nextPageBtn, #s_pageSize, #filterBtn').prop('disabled', isLoading);
        if (isLoading) showListMessage('در حال دریافت مشتریان...', false);
    }
    function refreshPagination() {
        $('#pageIndex').text(commaNumber(pageIndex + 1));
        $('#countAllTable, #lblCountAllTable').text(commaNumber(currentTotal));
        window.totalRecordsSMS = currentTotal;
        window.pageIndex = pageIndex;
        window.pageSize = pageSize;
        $('#prevPageBtn').prop('disabled', loading || pageIndex === 0);
        $('#nextPageBtn').prop('disabled', loading || (pageIndex + 1) * pageSize >= currentTotal);
    }
    function extractRows(res) {
        var payload = res && (res.data && res.items === undefined ? res.data : res);
        if (payload && payload.d) payload = payload.d;
        return {
            items: Array.isArray(payload) ? payload : (payload && Array.isArray(payload.items) ? payload.items : []),
            count: Number(payload && (payload.totalCount !== undefined ? payload.totalCount : payload.recordsTotal)) || 0
        };
    }
    function loadTableDataFamily() {
        if (loading) return;
        var requestedSize = parseInt(selectValue('s_pageSize'), 10);
        if (!requestedSize || requestedSize < 1) requestedSize = 5;
        pageSize = Math.min(requestedSize, config.maxPageSize);
        var filters = currentFilters();
        var invalid = validateFilters(filters);
        if (invalid) { showFilterMessage(invalid); return; }
        showFilterMessage('');
        var serial = ++requestSerial;
        setLoading(true);
        var url = '/Family/GetFamilies' + buildQuery(filters);
        // Keep one page in the DOM. Do not request all ~12,000 customers.
        window.ajaxGet(url, function (response) {
            if (serial !== requestSerial) return;
            var data = extractRows(response);
            currentRows = data.items.slice(0, config.maxPageSize);
            currentTotal = data.count;
            // The backend might have returned a now-invalid last page after data changed.
            if (pageIndex > 0 && currentTotal > 0 && pageIndex * pageSize >= currentTotal) {
                setLoading(false);
                pageIndex = Math.max(0, Math.ceil(currentTotal / pageSize) - 1);
                loadTableDataFamily(); return;
            }
            renderTable(currentRows);
            setLoading(false);
            showListMessage('', false);
            refreshPagination();
        }, function (error) {
            if (serial !== requestSerial) return;
            currentRows = []; currentTotal = 0;
            renderTable([]); setLoading(false); refreshPagination();
            el('smsEmptyList').hidden = true;
            showListMessage('دریافت مشتریان با خطا مواجه شد. اتصال یا پاسخ API را بررسی کنید.', true);
        });
    }
    function applyFilters() {
        var current = currentFilters();
        var error = validateFilters(current);
        if (error) { showFilterMessage(error); return; }
        var signature = JSON.stringify(current);
        if (selectedIds.size > 0 && appliedSignature && appliedSignature !== signature) {
            if (!window.confirm('با تغییر فیلتر، ' + commaNumber(selectedIds.size) + ' مشتری انتخاب‌شده پاک می‌شوند. ادامه می‌دهید؟')) return;
            clearSelection();
        }
        appliedSignature = signature;
        pageIndex = 0;
        loadTableDataFamily();
    }
    function resetFilters() {
        if (selectedIds.size > 0 && !window.confirm('فیلترها پاک شوند؟ انتخاب‌های قبلی نیز برای جلوگیری از ارسال اشتباه حذف خواهند شد.')) return;
        ['filter_From_Date', 'filter_To_Date', 'filter_InvoiceMin', 'filter_InvoiceMax'].forEach(function (id) { if (el(id)) el(id).value = ''; });
        el('filter_Hospital').value = '';
        el('filter_Tag').value = '';
        el('filter_BedFamily').checked = false;
        clearSelection();
        showFilterMessage('');
        appliedSignature = JSON.stringify(currentFilters());
        pageIndex = 0; loadTableDataFamily();
    }
    function updateCharCount() {
        var count = Array.from(el('messageText').value).length;
        el('charCount').textContent = commaNumber(count) + ' کاراکتر';
    }
    function addKeyword(keyword) {
        var messageBox = el('messageText');
        var replacement = '{{' + keyword + '}}';
        var position = (typeof caretPos === 'number' && caretPos >= 0 && caretPos <= messageBox.value.length) ? caretPos : messageBox.value.length;
        // Multiple uses of the same token are supported; the backend token names are unchanged.
        messageBox.focus();
        if (typeof messageBox.setRangeText === 'function') {
            messageBox.setSelectionRange(position, position);
            messageBox.setRangeText(replacement, position, position, 'end');
        } else messageBox.value = messageBox.value.slice(0, position) + replacement + messageBox.value.slice(position);
        caretPos = position + replacement.length;
        updateCharCount();
    }
    function sendSMS(button) {
        if (submitting) return;
        var sendToFather = el('sendToFather').checked;
        var sendToMother = el('sendToMother').checked;
        var message = el('messageText').value.trim();
        var selectedFamily = Array.from(selectedIds).map(function (id) { return /^\d+$/.test(id) ? Number(id) : null; }).filter(function (id) { return Number.isSafeInteger(id) && id > 0; });
        if (!selectedFamily.length) { showSendMessage('ابتدا حداقل یک مشتری را از لیست انتخاب کنید.', false); return; }
        if (!message) { showSendMessage('متن پیامک را وارد کنید.', false); el('messageText').focus(); return; }
        if (!sendToFather && !sendToMother) { showSendMessage('حداقل یکی از گیرندگان «آقا» یا «خانم» را مشخص کنید.', false); return; }
        if (selectedFamily.length !== selectedIds.size) { showSendMessage('برخی شناسه‌های انتخاب‌شده معتبر نیستند. لطفاً انتخاب‌ها را بررسی کنید.', false); return; }
        var recipients = (sendToFather && sendToMother) ? 'آقا و خانم' : sendToFather ? 'آقا' : 'خانم';
        if (!window.confirm('پیامک برای ' + commaNumber(selectedFamily.length) + ' مشتری انتخاب‌شده (ارسال به ' + recipients + ') ثبت شود؟')) return;
        showSendMessage('', false);
        submitting = true;
        var $btn = $(button);
        var originalHtml = $btn.html();
        $btn.prop('disabled', true).text('در حال ثبت درخواست ارسال...');
        var payload = { familyIds: selectedFamily, text: message, sendToFather: sendToFather, sendToMother: sendToMother };
        // EXISTING contract: do not rename endpoint, HTTP verb or payload property names.
        try {
            window.ajaxAuthCall('POST', '/Notification/CreateGeneral', payload, function (response) {
                submitting = false;
                $btn.prop('disabled', false).html(originalHtml);
                var result = response && response.d ? response.d : response;
                if (result && (result.success === true || result.Success === true)) {
                    clearSelection();
                    showSendMessage('درخواست ارسال پیامک با موفقیت ثبت شد.', true);
                    notifySuccess('درخواست ارسال پیامک با موفقیت ثبت شد.');
                } else {
                    var err = result && (result.message || result.Message) || 'درخواست ارسال پیامک تأیید نشد.';
                    showSendMessage(err, false);
                    notifyError(err);
                }
            }, function (error) {
                submitting = false;
                $btn.prop('disabled', false).html(originalHtml);
                showSendMessage('خطا در ثبت درخواست ارسال؛ مجدد تلاش کنید.', false);
                if (typeof window.ajaxCallErrorLog === 'function') window.ajaxCallErrorLog(error);
                else notifyError('خطا در ثبت پیامک.');
            });
        } catch (error) {
            submitting = false; $btn.prop('disabled', false).html(originalHtml);
            showSendMessage('اتصال ارسال پیامک برقرار نیست.', false);
        }
    }
    function fillDiscoveryMethods() {
        if (typeof window.ajaxGet !== 'function') return;
        window.ajaxGet('/BasicData/DiscoveryMethods', function (items) {
            var select = el('filter_Hospital');
            var list = Array.isArray(items) ? items : [];
            select.replaceChildren(new Option('همه روش‌های آشنایی', ''));
            list.forEach(function (item) { if (item && item.id != null) select.appendChild(new Option(safeText(item.title), String(item.id))); });
        }, function () { /* Optional lookup failure must not block loading customers. */ });
    }
    function populateTags(items) {
        var select = el('filter_Tag');
        var list = Array.isArray(items) ? items : [];
        select.replaceChildren(new Option('همه تگ‌ها', ''));
        list.forEach(function (item) {
            var id = item && (item.id != null ? item.id : item.tagId);
            var title = item && (item.title || item.tagTitle || item.name);
            if (id != null && title) select.appendChild(new Option(String(title), String(id)));
        });
        select.disabled = !config.supportedFilters.tag || select.options.length <= 1;
        if (!config.supportedFilters.tag) select.options[0].text = 'فیلتر تگ نیازمند اتصال API است';
        else if (select.options.length <= 1) select.options[0].text = 'تگی تعریف نشده است';
    }
    function fillTagOptions() {
        if (Array.isArray(config.tagOptions)) { populateTags(config.tagOptions); return; }
        if (config.tagsEndpoint && typeof window.ajaxGet === 'function') {
            window.ajaxGet(config.tagsEndpoint, function (response) {
                var list = Array.isArray(response) ? response : (response && (response.items || response.data || response.tags));
                populateTags(Array.isArray(list) ? list : []);
            }, function () { populateTags([]); });
        } else populateTags([]);
    }
    function initDatePickers() {
        if (!$.fn || typeof $.fn.persianDatepicker !== 'function') return;
        ['#filter_From_Date', '#filter_To_Date'].forEach(function (selector) {
            var $input = $(selector);
            if ($input.data('smsDateInitialized')) return;
            $input.persianDatepicker({format: 'YYYY/MM/DD',initialValue: false,autoClose: true,calendar: {persian: {locale: 'fa'}}});
            $input.data('smsDateInitialized', true);
        });
    }
    function init() {
        if (el('sendSmsApp').dataset.initialized === '1') return;
        el('sendSmsApp').dataset.initialized = '1';
        $('#master_PageTitle').text('ارسال پیامک');
        var $size = $('#s_pageSize');
        // Retain the server-side Pagination markup but do not expose page sizes that would render thousands of DOM nodes.
        $size.find('option').each(function () { if (Number(this.value) > config.maxPageSize) $(this).remove(); });
        if (!$size.find('option[value="50"]').length) $size.append(new Option('۵۰', '50'));
        if ($size.find('option[value="10"]').length) $size.val('10');
        var size = parseInt($size.val(), 10);
        pageSize = size > 0 ? Math.min(size, config.maxPageSize) : 5;
        el('messageText').value = '';
        fillDiscoveryMethods(); fillTagOptions(); initDatePickers();
        appliedSignature = JSON.stringify(currentFilters());
        $('#filterBtn').on('click.smsV3', applyFilters);
        $('#smsToggleFilters').on('click.smsV3', function () {
            var panel = el('smsFilterPanel');
            var opened = panel.classList.toggle('is-collapsed') === false;
            this.setAttribute('aria-expanded', String(opened));
            this.innerHTML = opened ? 'بستن فیلترها <span aria-hidden="true">⌃</span>' : 'فیلترها <span aria-hidden="true">⌄</span>';
        });
        $('#smsJumpToCompose').on('click.smsV3', function () { el('messageText').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
        $('#smsClearFilters').on('click.smsV3', resetFilters);
        $('#smsClearSelection').on('click.smsV3', clearSelection);
        $('#prevPageBtn').on('click.smsV3', function () { if (!loading && pageIndex > 0) { pageIndex--; loadTableDataFamily(); } });
        $('#nextPageBtn').on('click.smsV3', function () { if (!loading && (pageIndex + 1) * pageSize < currentTotal) { pageIndex++; loadTableDataFamily(); } });
        $('#s_pageSize').on('change.smsV3', function () { if (loading) return; pageIndex = 0; loadTableDataFamily(); });
        $('#selectAll').on('change.smsV3', function () { selectAllCustomers(this); });
        $('#FamilyList').on('change.smsV3', '.customer-checkbox', function () { selectOneCustomer(this); });
        $('.smsv3-keyword').on('click.smsV3', function () { addKeyword(this.dataset.smsKeyword); });
        $('#messageText').on('input.smsV3', function () { caretPos = this.selectionStart; updateCharCount(); }).on('click.smsV3 keyup.smsV3 select.smsV3', function () { caretPos = this.selectionStart; });
        $('.smsv3-money').on('blur.smsV3', function () {
            var value = formatMoneyInput(this.value);
            if (value !== null && value !== '') this.value = Number(value).toLocaleString('en-US');
        });
        updateCharCount(); updateSelectionUI(); loadTableDataFamily();
    }

    // Preserve names used in the old markup and by possible external scripts.
    window.addKeyword = addKeyword;
    window.updateCharCount = updateCharCount;
    window.sendSMS = sendSMS;
    window.selectAllCustomers = selectAllCustomers;
    window.selectOneCustomer = selectOneCustomer;
    window.loadTableDataFamily = loadTableDataFamily;
    window.SendSmsV3 = { load: loadTableDataFamily, applyFilters: applyFilters, clearSelection: clearSelection, getSelectedIds: function () { return Array.from(selectedIds); } };
    $(init);
})(window, document);
