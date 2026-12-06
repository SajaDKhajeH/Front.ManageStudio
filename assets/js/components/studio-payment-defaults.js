/* Independent payment defaults for the shared staff payment modal. */
(function (global) {
    'use strict';
    var modal = document.getElementById('m_SetPaidPrice');
    if (!modal) return;
    var active = null;
    var fields = [
        { id: 'pay_PaidType', key: 'payTypeId', route: '/BasicData/PayTypes', placeholder: 'انتخاب روش پرداخت' },
        { id: 'pay_Cash_A_Bank', key: 'cashBankId', route: '/BasicData/FundAndBanks', placeholder: 'انتخاب حساب مقصد' }
    ];
    function isCurrent(context) { return active === context; }
    function resetField(field, disabled) {
        var select = document.getElementById(field.id);
        select.textContent = '';
        select.add(new Option(field.placeholder, ''));
        select.disabled = disabled;
        return select;
    }
    function notifyChange(select) { select.dispatchEvent(new Event('change', { bubbles: true })); }
    function begin(isScheduleDeposit) {
        var context = {
            key: isScheduleDeposit ? 'depositPaymentDefaults' : 'debtPaymentDefaults',
            defaults: Promise.resolve().then(function () { return global.getFormDefaultsAsync(); }).catch(function () { return null; }),
            started: false,
            tabTouched: false
        };
        active = context;
        fields.forEach(function (field) { resetField(field, true); });
        fill();
        return context;
    }
    function resolveTab(defaults, context) {
        var profile = defaults && context && defaults[context.key];
        var preferred = profile && profile.defaultPaymentTab;
        if (preferred === 'online' || preferred === 'inPerson') return preferred;
        return defaults && defaults.defaultPaymentTab === 'online' ? 'online' : 'inPerson';
    }
    function hasProfile(profile) {
        return !!profile && Object.prototype.hasOwnProperty.call(profile, 'payTypeId') && Object.prototype.hasOwnProperty.call(profile, 'cashBankId');
    }
    async function fillField(field, context) {
        try {
            var results = await Promise.all([global.ajaxGet(field.route), context.defaults]);
            if (!isCurrent(context)) return;
            var items = results[0], defaults = results[1];
            if (!Array.isArray(items)) throw new Error('Invalid lookup response');
            var profile = defaults && defaults[context.key];
            var supported = hasProfile(profile);
            var select = resetField(field, false);
            // Older backends retain the original first-option behaviour. New profiles allow manual selection.
            if (!supported && items.length) select.textContent = '';
            items.forEach(function (item) {
                if (item && item.id != null && typeof item.title === 'string') select.add(new Option(item.title, String(item.id)));
            });
            if (supported) {
                var wanted = profile[field.key];
                select.value = wanted != null && Array.from(select.options).some(function (option) { return option.value !== '' && option.value === String(wanted); }) ? String(wanted) : '';
            }
            notifyChange(select); // retain existing cheque handling and select change listeners
        } catch (error) {
            if (!isCurrent(context)) return;
            notifyChange(resetField(field, false));
            if (typeof global.ajaxCallErrorLog === 'function') global.ajaxCallErrorLog(error);
        }
    }
    function fill() {
        if (!active) return false; // legacy paths are unchanged
        if (!active.started) {
            active.started = true;
            var context = active;
            fields.forEach(function (field) { fillField(field, context); });
        }
        return true;
    }
    ['payInPerson', 'payOnline'].forEach(function (id) {
        var tab = document.getElementById(id);
        if (tab) tab.addEventListener('change', function (event) { if (active && event.isTrusted) active.tabTouched = true; });
    });
    modal.addEventListener('hide.bs.modal', function () {
        active = null;
        fields.forEach(function (field) { document.getElementById(field.id).disabled = false; });
    });
    global.StudioPaymentDefaults = { begin: begin, fill: fill, isCurrent: isCurrent, resolveTab: resolveTab };
})(window);
