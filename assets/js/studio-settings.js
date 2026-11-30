/* Studio Settings UI — no fake persistence. API routes intentionally configured externally. */
(function () {
    'use strict';

    var root = document.getElementById('studioSettingsRoot');
    if (!root) return;

    var config = window.StudioSettingsConfig || {};
    var sectionNames = { child: 'اطلاعات کودک', mother: 'اطلاعات مادر', father: 'اطلاعات پدر' };
    var defaults = {
        financial: {
            depositWhenNoDebtAmount: null,
            invoiceTaxEnabled: true,
            invoiceTaxRatePercent: 10,
            defaultPaymentTab: 'online'
        },
        appointment: {
            defaultDurationMinutes: 15,
            requireDepositToBook: true
        },
        customerRegistration: { sectionOrder: ['child', 'mother', 'father'] }
    };

    var savedState = clone(defaults);
    var sectionOrder = ['child', 'mother', 'father'];
    var serverVersion = null;
    var busy = false;
    var loaded = false;
    var connected = !!(config.readEndpoint && config.saveEndpoint);
    var toastTimer = null;
    // True only if existing StudioSettings API explicitly supports the new boolean.
    var loyaltyFlagSupported = false;
    function demoLoyalty() { return !!(window.StudioLoyaltyConfig && window.StudioLoyaltyConfig.demo === true); }
    function loyaltyFeature() { return window.StudioLoyaltyFeature || null; }


    function clone(value) { return JSON.parse(JSON.stringify(value)); }
    function byId(id) { return document.getElementById(id); }
    function normalizeDigits(value) {
        return String(value == null ? '' : value)
            .replace(/[۰-۹]/g, function (n) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(n); })
            .replace(/[٠-٩]/g, function (n) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(n); })
            .replace(/[,٬،\s]/g, '').replace(/٫/g, '.');
    }
    function parsedMoney(value) {
        var txt = normalizeDigits(value);
        if (!txt) return null;
        if (!/^\d+$/.test(txt)) return NaN;
        var n = Number(txt);
        return Number.isSafeInteger(n) ? n : NaN;
    }
    function parsedPercent(value) {
        var txt = normalizeDigits(value);
        if (!/^\d+(\.\d{1,2})?$/.test(txt)) return NaN;
        return Number(txt);
    }
    function currentState() {
        var result = {
            financial: {
                depositWhenNoDebtAmount: parsedMoney(byId('ssDepositAmount').value),
                invoiceTaxEnabled: byId('ssTaxEnabled').checked,
                invoiceTaxRatePercent: parsedPercent(byId('ssTaxRate').value),
                defaultPaymentTab: byId('ssPaymentOnline').checked ? 'online' : 'inPerson'
            },
            appointment: {
                defaultDurationMinutes: Number(byId('ssDefaultDuration').value),
                requireDepositToBook: byId('ssRequireDeposit').checked
            },
            customerRegistration: { sectionOrder: sectionOrder.slice() }
        };
        if (loyaltyFlagSupported && !demoLoyalty()) result.loyaltyClubEnabled = !!byId('ssLoyaltyEnabled').checked;
        return result;
    }
    function validate(settings) {
        var f = settings.financial;
        if (f.depositWhenNoDebtAmount !== null && (!Number.isSafeInteger(f.depositWhenNoDebtAmount) || f.depositWhenNoDebtAmount < 0)) {
            return 'مبلغ بیعانه باید یک عدد صحیح و نامنفی باشد.';
        }
        if (!Number.isFinite(f.invoiceTaxRatePercent) || f.invoiceTaxRatePercent < 0 || f.invoiceTaxRatePercent > 100) {
            return 'درصد مالیات باید عددی بین ۰ تا ۱۰۰، با حداکثر دو رقم اعشار باشد.';
        }
        if (f.defaultPaymentTab !== 'online' && f.defaultPaymentTab !== 'inPerson') return 'تب پیش‌فرض پرداخت معتبر نیست.';
        if (!Array.from(byId('ssDefaultDuration').options).some(function(o) { return Number(o.value) === settings.appointment.defaultDurationMinutes; })) {
            return 'مدت زمان پیش‌فرض باید یکی از گزینه‌های مجاز باشد.';
        }
        var order = settings.customerRegistration.sectionOrder;
        if (order.length !== 3 || new Set(order).size !== 3 || !order.every(function (x) { return Object.prototype.hasOwnProperty.call(sectionNames, x); })) {
            return 'ترتیب فرم‌های ثبت مشتری معتبر نیست.';
        }
        return null;
    }
    function fillForm(settings) {
        var f = settings.financial, a = settings.appointment;
        byId('ssDepositAmount').value = f.depositWhenNoDebtAmount == null ? '' : String(f.depositWhenNoDebtAmount);
        byId('ssTaxEnabled').checked = !!f.invoiceTaxEnabled;
        byId('ssTaxRate').value = String(f.invoiceTaxRatePercent);
        byId('ssPaymentOnline').checked = f.defaultPaymentTab === 'online';
        byId('ssPaymentInPerson').checked = f.defaultPaymentTab === 'inPerson';
        byId('ssDefaultDuration').value = String(a.defaultDurationMinutes);
        byId('ssRequireDeposit').checked = !!a.requireDepositToBook;
        sectionOrder = settings.customerRegistration.sectionOrder.slice();
        if (demoLoyalty()) {
            loyaltyFlagSupported = false;
            byId('ssLoyaltyEnabled').disabled = false;
            byId('ssLoyaltyEnabled').checked = !!(loyaltyFeature() && loyaltyFeature().isEnabled());
            byId('ssLoyaltyDemoApply').hidden = false;
            byId('ssLoyaltySupportMessage').textContent = 'پیش‌نمایش: این کلید فقط همین نشست مرورگر را تغییر می‌دهد و در دیتابیس ذخیره نمی‌شود.';
        } else {
            loyaltyFlagSupported = typeof settings.loyaltyClubEnabled === 'boolean';
            byId('ssLoyaltyEnabled').disabled = !loyaltyFlagSupported;
            byId('ssLoyaltyEnabled').checked = loyaltyFlagSupported ? settings.loyaltyClubEnabled : false;
            byId('ssLoyaltyDemoApply').hidden = true;
            byId('ssLoyaltySupportMessage').textContent = loyaltyFlagSupported
                ? 'این گزینه همراه تنظیمات مجموعه در API ذخیره می‌شود.'
                : 'API فعلی فیلد loyaltyClubEnabled ندارد؛ فعال‌سازی واقعی تا توسعه بک‌اند در دسترس نیست.';
        }
        byId('ssLoyaltyEnabledLabel').textContent = byId('ssLoyaltyEnabled').checked ? 'فعال' : 'غیرفعال';
        renderOrder();
        updateToggleLabels();
        updateSaveStatus();
    }
    function updateToggleLabels() {
        var tax = byId('ssTaxEnabled').checked;
        byId('ssTaxEnabledLabel').textContent = tax ? 'فعال' : 'غیرفعال';
        byId('ssTaxEnabled').closest('.ss-switch-row').classList.toggle('ss-off', !tax);
        byId('ssTaxRate').disabled = !tax;
        var deposit = byId('ssRequireDeposit').checked;
        byId('ssRequireDepositLabel').textContent = deposit ? 'فعال' : 'غیرفعال';
        byId('ssRequireDeposit').closest('.ss-switch-row').classList.toggle('ss-off', !deposit);
    }
    function renderOrder() {
        var list = byId('ssSectionOrder'), preview = byId('ssAccordionPreview');
        list.textContent = '';
        preview.textContent = '';
        sectionOrder.forEach(function (key, index) {
            var row = document.createElement('div'); row.className = 'ss-sort-item';
            var number = document.createElement('span'); number.className = 'ss-order-number'; number.textContent = String(index + 1);
            var name = document.createElement('span'); name.className = 'ss-order-name'; name.textContent = sectionNames[key];
            row.appendChild(number); row.appendChild(name);
            if (index === 0) { var tag = document.createElement('span'); tag.className = 'ss-order-first'; tag.textContent = 'باز در شروع'; row.appendChild(tag); }
            var buttons = document.createElement('div'); buttons.className = 'ss-order-buttons';
            [['up', '↑', index === 0, 'انتقال ' + sectionNames[key] + ' به بالا'], ['down', '↓', index === 2, 'انتقال ' + sectionNames[key] + ' به پایین']].forEach(function (def) {
                var button = document.createElement('button');
                button.type = 'button'; button.textContent = def[1]; button.disabled = def[2]; button.title = def[3]; button.setAttribute('aria-label', def[3]);
                button.dataset.move = def[0]; button.dataset.index = String(index);
                buttons.appendChild(button);
            });
            row.appendChild(buttons); list.appendChild(row);
            var previewRow = document.createElement('div'); previewRow.className = 'ss-preview-row' + (index === 0 ? ' is-open' : '');
            var previewName = document.createElement('span'); previewName.textContent = sectionNames[key] + (index === 0 ? ' — باز' : ' — بسته');
            var chevron = document.createElement('span'); chevron.className = 'ss-p-chevron'; chevron.textContent = index === 0 ? '⌃' : '⌄';
            previewRow.appendChild(previewName); previewRow.appendChild(chevron); preview.appendChild(previewRow);
        });
    }
    function updateSaveStatus() {
        var dirty = JSON.stringify(currentState()) !== JSON.stringify(savedState);
        byId('ssDirtyBadge').hidden = !dirty;
        byId('ssReset').disabled = busy || !dirty;
        byId('ssSave').disabled = !connected || !loaded || busy || !dirty;
        byId('ssSaveBottom').disabled = !connected || !loaded || busy || !dirty;
    }
    function message(text, type) {
        var box = byId('ssSystemMessage'); box.className = 'ss-alert ss-alert-' + (type || 'info');
        byId('ssSystemMessageText').textContent = text;
    }
    function toast(text, isError) {
        var box = byId('ssToast'); clearTimeout(toastTimer);
        box.textContent = text; box.classList.toggle('is-error', !!isError); box.hidden = false;
        toastTimer = setTimeout(function () { box.hidden = true; }, 4600);
    }
    // CLAUDE.md: the API is called only through MasPage.Master's ajaxAuthCall (backend base URL, bearer token, 401 → logout).
    // A raw fetch of a relative path hit the frontend site instead of Studio.Api.
    async function request(method, endpoint, payload) {
        var res;
        try {
            res = await ajaxAuthCall(method, endpoint, payload === undefined ? null : payload);
        } catch (err) {
            throw new Error(getApiErrorMessage(err) || ('خطای سرور: ' + ((err && err.status) || 'ارتباط برقرار نشد')));
        }
        if (!res || res.success !== true) throw new Error((res && res.message) || 'پاسخ API قابل پردازش نیست.');
        return res;
    }
    function validIncoming(data) {
        if (!data || !data.financial || !data.appointment || !data.customerRegistration) return false;
        if (typeof data.financial.invoiceTaxEnabled !== 'boolean' || typeof data.appointment.requireDepositToBook !== 'boolean') return false;
        if (!['online', 'inPerson'].includes(data.financial.defaultPaymentTab)) return false;
        if (!Array.isArray(data.customerRegistration.sectionOrder)) return false;
        if (!Number.isFinite(data.financial.invoiceTaxRatePercent) || !Number.isFinite(data.appointment.defaultDurationMinutes)) return false;
        return true;
    }
    async function load() {
        if (!connected) {
            savedState = clone(defaults); loaded = false; fillForm(savedState);
            message('حالت پیش‌نمایش: صفحه قابل بررسی است، اما هنوز به API تنظیمات مجموعه متصل نشده و هیچ تغییری ذخیره نمی‌شود.', 'info');
            return;
        }
        busy = true; updateSaveStatus();
        message('در حال دریافت تنظیمات ذخیره‌شده از سرور...', 'info');
        try {
            var result = await request('GET', config.readEndpoint);
            var data = result.data && result.data.settings;
            if (!validIncoming(data)) throw new Error('ساختار تنظیمات دریافتی با قرارداد صفحه مطابقت ندارد.');
            savedState = clone(data); serverVersion = result.data.version == null ? null : result.data.version;
            loaded = true; fillForm(savedState);
            message('تنظیمات مجموعه بارگذاری شد. تغییرات پس از ذخیره موفق در سرور اعمال می‌شوند.', 'success');
        } catch (e) {
            loaded = false; message('دریافت تنظیمات ناموفق بود: ' + e.message + '؛ ذخیره برای جلوگیری از بازنویسی اطلاعات غیرفعال است.', 'error');
            toast('دریافت تنظیمات انجام نشد.', true);
        } finally { busy = false; updateSaveStatus(); }
    }
    async function save() {
        if (!connected || !loaded || busy) return;
        var settings = currentState();
        var validationError = validate(settings);
        if (validationError) { toast(validationError, true); return; }
        busy = true; updateSaveStatus();
        message('در حال ذخیره امن تنظیمات روی سرور...', 'info');
        try {
            var result = await request('PUT', config.saveEndpoint, { settings: settings, version: serverVersion });
            var data = result.data && result.data.settings;
            if (!validIncoming(data)) throw new Error('پاسخ ذخیره‌سازی کامل نیست؛ برای جلوگیری از اختلاف، صفحه را مجدداً بارگذاری کنید.');
            if (loyaltyFlagSupported && data.loyaltyClubEnabled !== settings.loyaltyClubEnabled) {
                throw new Error('سرور تغییر فعال‌سازی باشگاه را تأیید نکرد؛ وضعیت را دوباره دریافت کنید.');
            }
            savedState = clone(data); serverVersion = result.data.version == null ? null : result.data.version;
            fillForm(savedState);
            if (loyaltyFlagSupported && loyaltyFeature()) loyaltyFeature().refresh();
            message('تنظیمات با موفقیت روی سرور ذخیره شد.', 'success');
            toast('تنظیمات ذخیره شد.');
        } catch (e) { message('ذخیره انجام نشد: ' + e.message, 'error'); toast(e.message || 'خطا در ذخیره', true); }
        finally { busy = false; updateSaveStatus(); }
    }
    function onFieldChanged() {
        updateToggleLabels();
        byId('ssLoyaltyEnabledLabel').textContent = byId('ssLoyaltyEnabled').checked ? 'فعال' : 'غیرفعال';
        updateSaveStatus();
    }
    byId('ssLoyaltyDemoApply').addEventListener('click', function () {
        if (!demoLoyalty() || !loyaltyFeature()) return;
        loyaltyFeature().setDemoEnabled(byId('ssLoyaltyEnabled').checked);
        toast('حالت آزمایشی باشگاه تغییر کرد؛ داده واقعی تغییر نکرده است.');
    });
    ['ssDepositAmount', 'ssTaxEnabled', 'ssTaxRate', 'ssPaymentOnline', 'ssPaymentInPerson', 'ssDefaultDuration', 'ssRequireDeposit', 'ssLoyaltyEnabled'].forEach(function (id) {
        var el = byId(id); el.addEventListener('input', onFieldChanged); el.addEventListener('change', onFieldChanged);
    });
    byId('ssSectionOrder').addEventListener('click', function (e) {
        var button = e.target.closest('button[data-move]'); if (!button || button.disabled) return;
        var i = Number(button.dataset.index); var target = button.dataset.move === 'up' ? i - 1 : i + 1;
        if (target < 0 || target >= sectionOrder.length) return;
        var temp = sectionOrder[i]; sectionOrder[i] = sectionOrder[target]; sectionOrder[target] = temp;
        renderOrder(); updateSaveStatus();
        var newFocus = byId('ssSectionOrder').querySelector('button[data-index="' + target + '"][data-move="' + button.dataset.move + '"]');
        if (newFocus && !newFocus.disabled) newFocus.focus();
    });
    byId('ssReset').addEventListener('click', function () { if (!busy) { fillForm(savedState); toast('تغییرات ذخیره‌نشده کنار گذاشته شدند.'); } });
    byId('ssSave').addEventListener('click', save);
    byId('ssSaveBottom').addEventListener('click', save);
    root.querySelectorAll('[data-ss-nav]').forEach(function (link) {
        link.addEventListener('click', function (e) {
            // The master has a <base> element; do not navigate to a hash URL.
            e.preventDefault();
            var targetId = link.getAttribute('aria-controls') || (link.getAttribute('href') || '').replace(/^#/, '');
            var target = byId(targetId);
            if (!target || !root.contains(target)) return;
            root.querySelectorAll('[data-ss-nav]').forEach(function (l) {
                l.classList.remove('is-active');
                l.removeAttribute('aria-current');
            });
            link.classList.add('is-active');
            link.setAttribute('aria-current', 'location');
            var header = byId('kt_header');
            var margin = 24;
            if (header) {
                var position = window.getComputedStyle(header).position;
                if (position === 'fixed' || position === 'sticky') {
                    margin = Math.max(margin, Math.ceil(header.getBoundingClientRect().bottom) + 12);
                }
            }
            target.style.scrollMarginTop = margin + 'px';
            var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start', inline: 'nearest' });
        });
    });
    window.addEventListener('beforeunload', function (e) {
        if (connected && loaded && !busy && JSON.stringify(currentState()) !== JSON.stringify(savedState)) {
            e.preventDefault(); e.returnValue = '';
        }
    });
    fillForm(savedState); load();
})();
