/* Shared customer filter for Photo, Video and Album kanbans.
 * Keeps existing selector IDs and the existing GET /Family/GetAllFamilies API.
 * Intentionally DOES NOT call setupFamilySelector/openNewFamilyPopup: no quick-create.
 */
(function (window, document) {
    'use strict';

    function element(id) { return document.getElementById(id); }
    function normalizeNumbers(text) {
        return String(text || '')
            .replace(/[۰-۹]/g, function (ch) { return String(ch.charCodeAt(0) - 1776); })
            .replace(/[٠-٩]/g, function (ch) { return String(ch.charCodeAt(0) - 1632); });
    }

    window.setupProcessFamilyFilter = function (selectorId, initialCustomerId) {
        var holder = element('div_' + selectorId);
        var input = element(selectorId + 'Display');
        var button = element(selectorId + 'Button');
        var clear = element(selectorId + 'RemoveButton');
        var popup = element(selectorId + 'popupBox');
        var list = element(selectorId + 'List');
        var legacySearch = element(selectorId + 'searchBox');
        if (!holder || !input || !button || !clear || !popup || !list) {
            console.error('Customer filter elements are missing:', selectorId);
            return;
        }
        if (holder.dataset.processFamilyReady === '1') return;
        holder.dataset.processFamilyReady = '1';

        var requestVersion = 0;
        var debounceTimer;
        var currentId = initialCustomerId && String(initialCustomerId) !== '0' ? String(initialCustomerId) : '';
        input.setAttribute('data-id', currentId);
        input.setAttribute('data-family-title', '');
        input.value = '';
        input.placeholder = 'نام یا شماره موبایل مشتری...';
        input.setAttribute('aria-controls', list.id);
        input.setAttribute('aria-expanded', 'false');
        input.setAttribute('aria-autocomplete', 'list');
        if (legacySearch) legacySearch.value = '';
        popup.style.display = 'none';

        function refreshClear() { clear.hidden = !input.getAttribute('data-id'); }
        function hideResults() {
            popup.style.display = 'none';
            input.setAttribute('aria-expanded', 'false');
        }
        function showResults() {
            popup.style.display = 'block';
            input.setAttribute('aria-expanded', 'true');
        }
        function addStatus(text) {
            list.replaceChildren();
            var li = document.createElement('li');
            li.className = 'family-search-status';
            li.setAttribute('role', 'status');
            li.textContent = text;
            list.appendChild(li);
        }
        function clearSelection() {
            input.setAttribute('data-id', '');
            input.setAttribute('data-family-title', '');
            refreshClear();
        }
        function selectCustomer(id, title) {
            input.value = title;
            input.setAttribute('data-id', id);
            input.setAttribute('data-family-title', title);
            if (legacySearch) legacySearch.value = title;
            refreshClear();
            hideResults();
            list.replaceChildren();
        }
        function getFamilies(searchText, idToResolve) {
            window.clearTimeout(debounceTimer);
            var search = String(searchText || '').trim();
            var resolveId = String(idToResolve || '');
            var isResolving = !!resolveId;
            if (!search && !isResolving) {
                hideResults();
                input.focus();
                return;
            }
            var version = ++requestVersion;
            if (!isResolving) {
                addStatus('در حال جستجوی مشتریان...');
                showResults();
            }
            if (typeof window.ajaxGet !== 'function') {
                if (!isResolving) addStatus('امکان ارتباط با سرویس جستجوی مشتری وجود ندارد.');
                return;
            }
            var route = '/Family/GetAllFamilies?search=' + encodeURIComponent(normalizeNumbers(search)) +
                '&filterFamilyId=' + encodeURIComponent(resolveId || '0');
            window.ajaxGet(route, function (response) {
                if (version !== requestVersion || !holder.isConnected) return;
                var customers = Array.isArray(response) ? response :
                    (response && Array.isArray(response.data) ? response.data : []);
                if (isResolving) {
                    var item = customers.find(function (x) { return String(x.id) === resolveId; });
                    if (item && input.getAttribute('data-id') === resolveId) {
                        selectCustomer(resolveId, String(item.familyTitle || item.title || 'مشتری انتخاب‌شده'));
                    }
                    return;
                }
                list.replaceChildren();
                if (!customers.length) {
                    addStatus('مشتری‌ای با این مشخصات یافت نشد.');
                    showResults();
                    return;
                }
                customers.forEach(function (customer) {
                    if (customer == null || customer.id == null) return;
                    var row = document.createElement('li');
                    var title = String(customer.familyTitle || customer.title || 'بدون عنوان');
                    row.textContent = String(customer.title || title);
                    row.setAttribute('role', 'option');
                    row.tabIndex = 0;
                    row.setAttribute('data-id', String(customer.id));
                    row.setAttribute('data-family-title', title);
                    list.appendChild(row);
                });
                if (!list.children.length) addStatus('مشتری‌ای یافت نشد.');
                showResults();
            }, function () {
                if (version !== requestVersion || !holder.isConnected) return;
                if (!isResolving) { addStatus('خطا در دریافت مشتریان. دوباره جستجو کنید.'); showResults(); }
            });
        }

        button.type = 'button';
        button.addEventListener('click', function (event) {
            event.preventDefault();
            getFamilies(input.value);
        });
        input.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' && !event.isComposing) {
                event.preventDefault();
                event.stopPropagation();
                getFamilies(input.value);
            } else if (event.key === 'Escape') {
                hideResults();
            } else if (event.key === 'ArrowDown' && popup.style.display !== 'none') {
                var first = list.querySelector('li[data-id]');
                if (first) { event.preventDefault(); first.focus(); }
            }
        });
        input.addEventListener('input', function () {
            ++requestVersion;
            clearSelection();
            hideResults();
            if (legacySearch) legacySearch.value = input.value;
            window.clearTimeout(debounceTimer);
            var term = input.value.trim();
            if (term.length >= 2) {
                debounceTimer = window.setTimeout(function () { getFamilies(term); }, 450);
            }
        });
        list.addEventListener('click', function (event) {
            var row = event.target.closest('li[data-id]');
            if (row && list.contains(row)) selectCustomer(row.getAttribute('data-id'), row.getAttribute('data-family-title') || row.textContent);
        });
        list.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' && event.target.matches('li[data-id]')) {
                event.preventDefault();
                selectCustomer(event.target.getAttribute('data-id'), event.target.getAttribute('data-family-title') || event.target.textContent);
            }
        });
        clear.type = 'button';
        clear.addEventListener('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            ++requestVersion;
            window.clearTimeout(debounceTimer);
            input.value = '';
            if (legacySearch) legacySearch.value = '';
            clearSelection();
            hideResults();
            list.replaceChildren();
            input.focus();
        });
        document.addEventListener('click', function (event) {
            if (!holder.contains(event.target)) hideResults();
        });
        refreshClear();
        if (currentId) getFamilies('', currentId);
    };
})(window, document);
