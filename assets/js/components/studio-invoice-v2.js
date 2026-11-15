/* Scoped invoice UX adapter. No API endpoints, original IDs, or original
   calculation functions are replaced here.
   IMPORTANT: backend MUST independently validate permission-based discounts. */
(function () {
    'use strict';
    var modal = document.getElementById('kt_modal_add_factor');
    if (!modal) return;
    var tbody = modal.querySelector('#itemTableBody');
    var note = modal.querySelector('.invoice-v2-empty-note');
    function syncEmpty() {
        if (note && tbody) note.style.display = tbody.children.length ? 'none' : 'block';
    }
    if (tbody && typeof MutationObserver !== 'undefined') {
        new MutationObserver(syncEmpty).observe(tbody, { childList: true });
    }
    syncEmpty();

    function parseNumber(raw) {
        if (typeof raw === 'number') return raw;
        var s = String(raw == null ? '' : raw)
            .replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 1776); })
            .replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 1632); })
            .replace(/[,\s]/g, '');
        return Number(s || 0);
    }
    function message(text) {
        if (typeof toastr !== 'undefined' && typeof toastr.warning === 'function') {
            toastr.warning(text, 'تخفیف فاکتور');
        } else { alert(text); }
    }
    function loginRole() {
        try {
            var raw = typeof getLocalStorage === 'function'
                ? getLocalStorage('login') : localStorage.getItem('login');
            return JSON.parse(raw || '{}').role || '';
        } catch (_) { return ''; }
    }
    // Optional: fill from the REAL authenticated user permission on server side.
    // Example: window.StudioInvoiceDiscountPolicy = { maxPercent: 10, maxAmount: 350000 };
    // Never treat this client-side policy as the sole security check.
    window.invoiceV2ValidateDiscount = function () {
        var type = modal.querySelector('input[name="discountType"]:checked');
        if (!type) return true;
        var isPercent = type.value === 'percent';
        var input = modal.querySelector(isPercent ? '#factor_discountPercent' : '#factor_discountAmount');
        var value = parseNumber(input && input.value);
        var total = parseNumber(modal.querySelector('#totalAmount')?.textContent);
        if (!Number.isFinite(value) || value < 0 || (isPercent && value > 100)) {
            message('مقدار تخفیف باید بین صفر و محدوده مجاز باشد.'); return false;
        }
        if (!isPercent && value > total) {
            message('تخفیف مبلغی نمی‌تواند از جمع اقلام بیشتر باشد.'); return false;
        }
        var policy = window.StudioInvoiceDiscountPolicy;
        var role = loginRole();
        var hasPercentCap = !!policy && policy.maxPercent != null && Number.isFinite(Number(policy.maxPercent));
        var hasAmountCap = !!policy && policy.maxAmount != null && Number.isFinite(Number(policy.maxAmount));
        if (role === 'Secretary' && value > 0 && !hasPercentCap && !hasAmountCap) {
            message('سقف تخفیف منشی از تنظیمات دسترسی دریافت نشده است؛ برای اعمال تخفیف ابتدا آن را مشخص کنید.');
            return false;
        }
        var requestedAmount = isPercent ? total * value / 100 : value;
        if (hasPercentCap && requestedAmount > total * Number(policy.maxPercent) / 100 + 0.001) {
            message('تخفیف واردشده بیشتر از سقف درصدی مجاز شماست.'); return false;
        }
        if (hasAmountCap && requestedAmount > Number(policy.maxAmount) + 0.001) {
            message('تخفیف واردشده بیشتر از سقف مبلغی مجاز شماست.'); return false;
        }
        return true;
    };

    modal.addEventListener('shown.bs.modal', function () {
        syncEmpty();
    });
})();
