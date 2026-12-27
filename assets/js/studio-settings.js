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
    var sortLists = {};
    // True only if existing StudioSettings API explicitly supports the new boolean.
    var loyaltyFlagSupported = false;
    var surveyFlagSupported = false;
    var paymentProfiles = [
        { key: 'depositPaymentDefaults', type: 'ssDepositPayType', account: 'ssDepositCashBank', clear: 'ssDepositClearDefaults', online: 'ssDepositOnline', inPerson: 'ssDepositInPerson' },
        { key: 'debtPaymentDefaults', type: 'ssDebtPayType', account: 'ssDebtCashBank', clear: 'ssDebtClearDefaults', online: 'ssDebtOnline', inPerson: 'ssDebtInPerson' }
    ];
    var paymentLookups = { payTypeId: [], cashBankId: [] };
    var paymentLookupsReady = false;
    var paymentLookupError = false;
    var paymentDefaultsSupported = false;
    var paymentFieldsEditable = false;
    var paymentTabsSupported = false;
    var depositReminderSupported = false;
    var depositReminderIds = ['ssDepositReminderEnabled', 'ssDepositRemindHours', 'ssDepositCancelHours'];
    var bookingMethods = [], bookingMethodsReady = false;
    var bookingEditable = false, roleEditable = false, roleLookupReady = false, roleLookupError = false;
    var teamRoles = [], teamRoleDraft = null;
    var projectSections = [
        { key: 'team', id: 'ssShowProjectTeam', title: 'تیم اجرایی' },
        { key: 'photo', id: 'ssShowProjectPhoto', title: 'عکس‌ها' },
        { key: 'video', id: 'ssShowProjectVideo', title: 'فیلم‌ها' },
        { key: 'album', id: 'ssShowProjectAlbum', title: 'اطلاعات آلبوم' },
        { key: 'equipment', id: 'ssShowProjectEquipment', title: 'تجهیزات استفاده شده' }
    ];
    var minimumPhotoEditable = false, projectVisibilityEditable = false;
    var projectTimeLockEditable = false;
    // Same role names as TEAM_FRONT_INFO in project-registration.js. IDs and titles are from the existing API.
    var teamRoleKeys = ['Photographer','Videographer','Editor','Designer','Secretary','Helishot','Crane'];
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
    function hasOwn(obj, key) { return !!obj && Object.prototype.hasOwnProperty.call(obj, key); }
    function validDefaultId(id) { return id === null || (typeof id === 'number' && Number.isSafeInteger(id)) || (typeof id === 'string' && id.trim() !== ''); }
    function validPaymentProfile(profile) {
        return !!profile && typeof profile === 'object' && hasOwn(profile, 'payTypeId') && hasOwn(profile, 'cashBankId') && validDefaultId(profile.payTypeId) && validDefaultId(profile.cashBankId);
    }
    function supportsPaymentDefaults(financial) {
        return paymentProfiles.every(function (profile) { return validPaymentProfile(financial && financial[profile.key]); });
    }
    function validPaymentTab(value) { return value === 'online' || value === 'inPerson'; }
    function supportsPaymentTabs(financial) {
        return supportsPaymentDefaults(financial) && paymentProfiles.every(function (profile) { return validPaymentTab(financial[profile.key].defaultPaymentTab); });
    }
    function sameId(a, b) { return a == null || b == null ? a == null && b == null : String(a) === String(b); }
    function optionValue(id, list, previous) {
        var value = byId(id).value;
        if (value === '') return null;
        if (previous != null && sameId(previous, value)) return previous;
        var item = list.find(function (x) { return String(x.id) === value; });
        return item ? item.id : previous; // keep an old unavailable ID unless the manager explicitly changes it
    }
    function fillProfileSelect(id, items, value) {
        var select = byId(id);
        select.textContent = '';
        select.add(new Option('بدون پیش‌فرض (انتخاب دستی)', ''));
        items.forEach(function (item) { select.add(new Option(String(item.title), String(item.id))); });
        if (value != null && !items.some(function (item) { return sameId(item.id, value); })) {
            var missing = new Option('مقدار قبلی (در فهرست فعلی موجود نیست)', String(value));
            missing.disabled = true;
            select.add(missing);
        }
        select.value = value == null ? '' : String(value);
    }
    function updatePaymentProfilesUI(financial, preserveTabs) {
        paymentDefaultsSupported = supportsPaymentDefaults(financial);
        paymentTabsSupported = supportsPaymentTabs(financial);
        paymentFieldsEditable = paymentDefaultsSupported && paymentLookupsReady && loaded;
        paymentProfiles.forEach(function (profile) {
            var value = validPaymentProfile(financial[profile.key]) ? financial[profile.key] : { payTypeId: null, cashBankId: null };
            var tab = validPaymentTab(value.defaultPaymentTab) ? value.defaultPaymentTab : financial.defaultPaymentTab;
            if (!preserveTabs) {
                byId(profile.online).checked = tab === 'online';
                byId(profile.inPerson).checked = tab === 'inPerson';
            }
            [profile.online, profile.inPerson].forEach(function (id) { byId(id).disabled = !paymentTabsSupported || !loaded || busy; });
            fillProfileSelect(profile.type, paymentLookups.payTypeId, value.payTypeId);
            fillProfileSelect(profile.account, paymentLookups.cashBankId, value.cashBankId);
            [profile.type, profile.account, profile.clear].forEach(function (id) { byId(id).disabled = !paymentFieldsEditable; });
        });
        var text, type = 'info';
        if (!loaded) text = 'پیش‌فرض‌ها پس از اتصال موفق به API تنظیمات مجموعه قابل ذخیره هستند.';
        else if (!paymentDefaultsSupported) text = 'API فعلی هنوز پیش‌فرض مستقل بیعانه و بدهی را برنمی‌گرداند. پس از تکمیل بک‌اند، این تنظیمات قابل تغییر می‌شوند؛ سایر تنظیمات همچنان قابل ذخیره‌اند.';
        else if (paymentLookupError) { text = 'دریافت نوع پرداخت یا صندوق / بانک ناموفق بود. پیش‌فرض‌های ذخیره‌شده حفظ شده‌اند؛ صفحه را دوباره بارگذاری کنید.'; type = 'error'; }
        else if (!paymentLookupsReady) text = 'در حال دریافت نوع پرداخت و صندوق / بانک...';
        else if (!paymentTabsSupported) text = 'روش و حساب هر بخش قابل تنظیم است؛ تب فعال فعلاً از مقدار مشترک قبلی پیروی می‌کند تا API از تب‌های مستقل پشتیبانی کند.';
        else { text = 'تب فعال، نوع پرداخت و حساب مقصد هر دو بخش مستقل‌اند؛ پس از ذخیره، در پنجره پرداخت بعدی اعمال می‌شوند.'; type = 'success'; }
        byId('ssPaymentDefaultsStatus').className = 'ss-alert ss-alert-' + type;
        byId('ssPaymentDefaultsStatusText').textContent = text;
    }
    async function loadPaymentLookups() {
        try {
            var lists = await Promise.all([ajaxGet('/BasicData/PayTypes'), ajaxGet('/BasicData/FundAndBanks')]);
            if (!lists.every(function (list) { return Array.isArray(list) && list.every(function (item) { return item && validDefaultId(item.id) && item.id != null && typeof item.title === 'string'; }); })) throw new Error('Invalid lookup response');
            paymentLookups.payTypeId = lists[0]; paymentLookups.cashBankId = lists[1]; paymentLookupsReady = true;
        } catch (_) { paymentLookupError = true; }
        updatePaymentProfilesUI(savedState.financial, true); updateSaveStatus();
    }
    function validLookupList(items) {
        return Array.isArray(items) && items.every(function (item) { return item && item.id != null && validDefaultId(item.id) && typeof item.title === 'string'; }) && new Set(items.map(function (item) { return String(item.id); })).size === items.length;
    }
    function validRoleOrder(order) {
        return Array.isArray(order) && order.every(function (id) { return id != null && validDefaultId(id); }) && new Set(order.map(String)).size === order.length;
    }
    function supportsMinimumPhoto(settings) {
        return !!settings.appointment && typeof settings.appointment.showMinimumPhotoCount === 'boolean';
    }
    function supportsProjectVisibility(settings) {
        var flags = settings.projectRegistration && settings.projectRegistration.visibleTimeSections;
        return !!flags && projectSections.every(function (s) { return hasOwn(flags, s.key) && typeof flags[s.key] === 'boolean'; });
    }
    // Optional setting: only an explicit boolean from the server enables editing.
    function supportsProjectTimeLock(settings) {
        return !!(settings && settings.projectRegistration && typeof settings.projectRegistration.lockScheduleLinkedTimeFields === 'boolean');
    }
    function updateProjectTimeLockLabel() {
        var input = byId('ssLockScheduleLinkedTimeFields');
        byId('ssLockScheduleLinkedTimeFieldsLabel').textContent = input.checked ? 'فعال' : 'غیرفعال';
        input.closest('.ss-switch-row').classList.toggle('ss-off', !input.checked);
    }
    function fillProjectTimeLock(settings) {
        projectTimeLockEditable = loaded && supportsProjectTimeLock(settings);
        byId('ssLockScheduleLinkedTimeFields').checked = supportsProjectTimeLock(settings) && settings.projectRegistration.lockScheduleLinkedTimeFields;
        byId('ssProjectTimeLockStatus').textContent = projectTimeLockEditable
            ? 'پیش‌فرض: خاموش. پس از ذخیره، در ثبت و ویرایش تایم‌های متصل به نوبت اعمال می‌شود.'
            : !loaded ? 'پیش‌فرض: خاموش؛ در انتظار دریافت تنظیمات.'
            : 'API تنظیمات هنوز از این گزینه پشتیبانی نمی‌کند؛ امکان تغییر و ذخیره آن وجود ندارد.';
        updateProjectTimeLockLabel();
    }

    function updateVisibilityLabels() {
        var min = byId('ssShowMinimumPhotoCount');
        byId('ssShowMinimumPhotoCountLabel').textContent = min.checked ? 'نمایش' : 'مخفی';
        min.closest('.ss-switch-row').classList.toggle('ss-off', !min.checked);
        var preview = byId('ssProjectVisibilityPreview'), count = 0;
        preview.textContent = '';
        projectSections.forEach(function (section) {
            var input = byId(section.id);
            byId(section.id + 'Label').textContent = input.checked ? 'نمایش' : 'مخفی';
            input.closest('.ss-switch-row').classList.toggle('ss-off', !input.checked);
            if (input.checked) { var chip = document.createElement('span'); chip.textContent = section.title; preview.appendChild(chip); count++; }
        });
        if (!count) { var empty = document.createElement('span'); empty.textContent = 'هیچ‌یک از بخش‌های اختیاری نمایش داده نمی‌شود.'; preview.appendChild(empty); }
        byId('ssVisibleSectionCount').textContent = count.toLocaleString('fa-IR') + ' از ۵ بخش';
    }
    function fillVisibility(settings) {
        minimumPhotoEditable = loaded && supportsMinimumPhoto(settings);
        projectVisibilityEditable = loaded && supportsProjectVisibility(settings);
        byId('ssShowMinimumPhotoCount').checked = supportsMinimumPhoto(settings) ? settings.appointment.showMinimumPhotoCount : false;
        var flags = settings.projectRegistration && settings.projectRegistration.visibleTimeSections;
        projectSections.forEach(function (section) { byId(section.id).checked = flags && typeof flags[section.key] === 'boolean' ? flags[section.key] : true; });
        byId('ssMinimumPhotoStatus').textContent = minimumPhotoEditable ? 'پس از ذخیره، در باز شدن بعدی مدال نوبت اعمال می‌شود.' : !loaded ? 'پیش‌فرض: مخفی؛ در انتظار دریافت تنظیمات.' : 'API تنظیمات هنوز از این گزینه پشتیبانی نمی‌کند؛ پیش‌فرض مخفی است.';
        var status = byId('ssProjectVisibilityStatus');
        status.className = 'ss-alert ss-alert-' + (projectVisibilityEditable ? 'success' : 'info');
        status.textContent = projectVisibilityEditable ? 'این گزینه‌ها مستقل از فعال بودن بخش‌ها در هر تایم هستند.' : !loaded ? 'پیش‌فرض: نمایش همه بخش‌ها؛ در انتظار دریافت تنظیمات.' : 'برای ذخیره این گزینه‌ها، API باید از هر پنج تنظیم نمایش پشتیبانی کند. سایر تنظیمات قابل ذخیره هستند.';
        updateVisibilityLabels();
    }
    function sameVisibility(a, b) {
        return supportsProjectVisibility(a) && supportsProjectVisibility(b) && projectSections.every(function (s) { return a.projectRegistration.visibleTimeSections[s.key] === b.projectRegistration.visibleTimeSections[s.key]; });
    }
    function supportsBooking(settings) { return hasOwn(settings.appointment, 'defaultBookingMethodId') && validDefaultId(settings.appointment.defaultBookingMethodId); }
    function supportsRoles(settings) { return !!settings.projectRegistration && validRoleOrder(settings.projectRegistration.teamRoleOrder); }
    function setBookingLookups(data) {
        window.MahyaExecutionSettings?.setCatalog(data);
        bookingMethodsReady = validLookupList(data && data.bookingMethods);
        bookingMethods = bookingMethodsReady ? data.bookingMethods : [];
    }
    function effectiveRoles(order) {
        var ranked = new Map((order || []).map(function (id, index) { return [String(id), index]; }));
        return teamRoles.slice().sort(function (a,b) { return (ranked.has(String(a.id)) ? ranked.get(String(a.id)) : Number.MAX_SAFE_INTEGER) - (ranked.has(String(b.id)) ? ranked.get(String(b.id)) : Number.MAX_SAFE_INTEGER); });
    }
    function dragHandle(title, index, total) {
        // A span, not a <button>: some browsers do not start a native drag from a button.
        var handle = document.createElement('span'); handle.className = 'ss-drag-handle';
        handle.setAttribute('role', 'button');
        handle.setAttribute('aria-label', 'جابه‌جایی ' + title + '، جایگاه ' + (index + 1).toLocaleString('fa-IR') + ' از ' + total.toLocaleString('fa-IR') + '. با کلیدهای بالا و پایین جابه‌جا کنید.');
        handle.title = 'برای تغییر اولویت بکشید';
        var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
        [6, 12, 18].forEach(function (y) {
            [9, 15].forEach(function (x) {
                var dot = document.createElementNS(ns, 'circle');
                dot.setAttribute('cx', x); dot.setAttribute('cy', y); dot.setAttribute('r', '1.7'); svg.appendChild(dot);
            });
        });
        handle.appendChild(svg);
        return handle;
    }
    function moved(list, from, to) {
        var next = list.slice(); next.splice(to, 0, next.splice(from, 1)[0]); return next;
    }
    function setSortLocked(id, locked) {
        var list = byId(id);
        list.classList.toggle('is-locked', locked);
        list.querySelectorAll('.ss-drag-handle').forEach(function (handle) {
            handle.tabIndex = locked ? -1 : 0; handle.setAttribute('aria-disabled', String(locked));
        });
        if (sortLists[id]) sortLists[id].option('disabled', locked);
    }
    function initSortList(id, isLocked, move) {
        var list = byId(id);
        function apply(from, to) {
            if (isLocked() || from === to || from < 0 || to < 0 || to >= list.querySelectorAll('.ss-sort-item').length) return false;
            move(from, to); updateSaveStatus(); return true;
        }
        list.addEventListener('keydown', function (e) {
            var handle = e.target.closest('.ss-drag-handle');
            if (!handle || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
            e.preventDefault();
            var from = Array.from(list.querySelectorAll('.ss-drag-handle')).indexOf(handle);
            var to = from + (e.key === 'ArrowUp' ? -1 : 1);
            if (apply(from, to)) list.querySelectorAll('.ss-drag-handle')[to].focus();
        });
        if (!window.Sortable) return;
        var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        sortLists[id] = window.Sortable.create(list, {
            draggable: '.ss-sort-item',
            animation: reduced ? 0 : 180,
            // Touch: press and hold to drag, so a normal swipe still scrolls the page.
            delay: 180, delayOnTouchOnly: true, touchStartThreshold: 5,
            ghostClass: 'ss-sort-ghost', chosenClass: 'ss-sort-chosen',
            onEnd: function (e) { apply(e.oldDraggableIndex, e.newDraggableIndex); }
        });
    }
    function renderTeamRoles() {
        var list = byId('ssTeamRoleOrder'), preview = byId('ssTeamRolePreview');
        list.textContent = ''; preview.textContent = '';
        var order = effectiveRoles(teamRoleDraft === null ? (supportsRoles(savedState) ? savedState.projectRegistration.teamRoleOrder : []) : teamRoleDraft);
        order.forEach(function (role, i) {
            var row = document.createElement('div'); row.className = 'ss-sort-item';
            var number = document.createElement('span'); number.className = 'ss-order-number'; number.textContent = String(i+1);
            var name = document.createElement('span'); name.className = 'ss-order-name'; name.textContent = role.title;
            row.append(dragHandle(role.title, i, order.length), number, name); list.appendChild(row);
            var chip = document.createElement('span'); chip.textContent = role.title; preview.appendChild(chip);
        });
        if (!order.length) list.textContent = 'نقش قابل نمایش دریافت نشده است.';
        setSortLocked('ssTeamRoleOrder', busy || !roleEditable);
    }
    function updateNewSettingsUI(settings) {
        bookingEditable = loaded && supportsBooking(settings) && bookingMethodsReady;
        roleEditable = loaded && supportsRoles(settings) && roleLookupReady && teamRoles.length > 0;
        fillProfileSelect('ssBookingMethod', bookingMethods, supportsBooking(settings) ? settings.appointment.defaultBookingMethodId : null);
        byId('ssBookingMethodStatus').textContent = bookingEditable ? 'در ثبت نوبت جدید قابل تغییر است.' : !loaded ? 'پس از دریافت تنظیمات فعال می‌شود.' : !supportsBooking(settings) ? 'API تنظیمات هنوز از طریقه نوبت‌گیری پشتیبانی نمی‌کند.' : 'فهرست معتبر طریقه‌های نوبت‌گیری از سرور دریافت نشده است.';
        var status = byId('ssTeamRoleStatus');
        status.className = 'ss-alert ss-alert-' + (roleLookupError ? 'error' : roleEditable ? 'success' : 'info');
        status.textContent = roleLookupError ? 'دریافت نقش‌ها ناموفق بود. تنظیمات قبلی حفظ شده‌اند.' : !loaded ? 'در انتظار دریافت تنظیمات.' : !supportsRoles(settings) ? 'پس از پشتیبانی API تنظیمات از ترتیب نقش‌ها، ذخیره فعال می‌شود.' : !roleLookupReady ? 'در حال دریافت نقش‌ها...' : !teamRoles.length ? 'نقش اجرایی قابل تنظیم یافت نشد.' : 'ترتیب انتخاب‌شده پس از ذخیره، در فرم ثبت و ویرایش پروژه اعمال می‌شود.';
        renderTeamRoles();
    }
    async function loadTeamRoles() {
        try {
            var items = await ajaxGet('/Role/GetAllRoles');
            if (!validLookupList(items)) throw new Error('Invalid role list');
            teamRoles = items.filter(function (item) { return teamRoleKeys.indexOf(item.name) >= 0; }); roleLookupReady = true;
        } catch (_) { roleLookupError = true; }
        // Do not refill other controls while asynchronous lookups are running.
        roleEditable = loaded && supportsRoles(savedState) && roleLookupReady && teamRoles.length > 0;
        var status = byId('ssTeamRoleStatus'); status.className = 'ss-alert ss-alert-' + (roleLookupError ? 'error' : roleEditable ? 'success' : 'info');
        status.textContent = roleLookupError ? 'دریافت نقش‌ها ناموفق بود؛ ترتیب قبلی حفظ شد.' : !supportsRoles(savedState) ? 'API تنظیمات هنوز از ذخیره ترتیب نقش‌ها پشتیبانی نمی‌کند.' : roleEditable ? 'ترتیب نقش‌ها را مشخص کنید.' : 'نقش اجرایی قابل تنظیم یافت نشد.';
        renderTeamRoles(); updateSaveStatus();
    }
    function sameOrder(a,b) { return validRoleOrder(a) && validRoleOrder(b) && a.length === b.length && a.every(function(id,i) { return sameId(id,b[i]); }); }
    function currentState() {
        var result = {
            financial: {
                depositWhenNoDebtAmount: parsedMoney(byId('ssDepositAmount').value),
                invoiceTaxEnabled: byId('ssTaxEnabled').checked,
                invoiceTaxRatePercent: parsedPercent(byId('ssTaxRate').value),
                defaultPaymentTab: savedState.financial.defaultPaymentTab // legacy fallback; never overwrite from an independent profile
            },
            appointment: {
                defaultDurationMinutes: Number(byId('ssDefaultDuration').value),
                requireDepositToBook: byId('ssRequireDeposit').checked
            },
            customerRegistration: { sectionOrder: sectionOrder.slice() }
        };
        paymentProfiles.forEach(function (profile) {
            var previous = savedState.financial[profile.key];
            if (paymentFieldsEditable) {
                result.financial[profile.key] = Object.assign({}, previous, {
                    payTypeId: optionValue(profile.type, paymentLookups.payTypeId, previous.payTypeId),
                    cashBankId: optionValue(profile.account, paymentLookups.cashBankId, previous.cashBankId)
                });
            } else if (hasOwn(savedState.financial, profile.key)) {
                result.financial[profile.key] = clone(previous);
            }
            if (paymentTabsSupported && loaded) {
                result.financial[profile.key].defaultPaymentTab = byId(profile.online).checked ? 'online' : 'inPerson';
            }
        });
        if (depositReminderSupported) {
            result.financial.depositReminderDefaults = {
                reminderEnabled: byId('ssDepositReminderEnabled').checked,
                reminderHoursBefore: Number(normalizeDigits(byId('ssDepositRemindHours').value)),
                cancelHoursBefore: Number(normalizeDigits(byId('ssDepositCancelHours').value))
            };
        }
        if (bookingEditable) result.appointment.defaultBookingMethodId = optionValue('ssBookingMethod', bookingMethods, savedState.appointment.defaultBookingMethodId);
        if (roleEditable && teamRoleDraft !== null) result.projectRegistration = Object.assign({}, savedState.projectRegistration, { teamRoleOrder: teamRoleDraft.slice() });
        if (minimumPhotoEditable) result.appointment.showMinimumPhotoCount = byId('ssShowMinimumPhotoCount').checked;
        if (projectVisibilityEditable) {
            var visibility = Object.assign({}, savedState.projectRegistration.visibleTimeSections);
            projectSections.forEach(function (section) { visibility[section.key] = byId(section.id).checked; });
            result.projectRegistration = Object.assign({}, savedState.projectRegistration, result.projectRegistration || {}, { visibleTimeSections: visibility });
        }
        if (projectTimeLockEditable) {
            result.projectRegistration = Object.assign({}, savedState.projectRegistration, result.projectRegistration || {}, {
                lockScheduleLinkedTimeFields: byId('ssLockScheduleLinkedTimeFields').checked
            });
        }
        window.MahyaExecutionSettings?.merge(savedState,result);
        if (surveyFlagSupported) result.surveyEnabled = !!byId('ssSurveyEnabled').checked;
        if (loyaltyFlagSupported && !demoLoyalty()) result.loyaltyClubEnabled = !!byId('ssLoyaltyEnabled').checked;
        return Object.assign({}, savedState, result, {
            financial: Object.assign({}, savedState.financial, result.financial),
            appointment: Object.assign({}, savedState.appointment, result.appointment),
            customerRegistration: Object.assign({}, savedState.customerRegistration, result.customerRegistration)
        });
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
        var r = f.depositReminderDefaults;
        if (depositReminderSupported && !(Number.isInteger(r.reminderHoursBefore) && Number.isInteger(r.cancelHoursBefore)
            && r.cancelHoursBefore >= 1 && r.reminderHoursBefore <= 720 && r.reminderHoursBefore > r.cancelHoursBefore)) {
            return 'ساعت یادآوری و لغو باید عدد صحیح بین ۱ تا ۷۲۰ باشد و یادآوری پیش از لغو انجام شود.';
        }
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
        surveyFlagSupported = loaded && typeof settings.surveyEnabled === 'boolean';
        byId('ssSurveyEnabled').checked = surveyFlagSupported && settings.surveyEnabled;
        byId('ssSurveyEnabled').disabled = !surveyFlagSupported || busy;
        byId('ssSurveySupportMessage').textContent = surveyFlagSupported ? 'با ذخیره تنظیمات، همین وضعیت در تنظیمات نظرسنجی نیز اعمال می‌شود.' : 'API تنظیمات هنوز فیلد surveyEnabled را تأیید نکرده است؛ این گزینه قابل تغییر نیست.';
        updateSurveyLabel();
        updatePaymentProfilesUI(f);
        var reminder = f.depositReminderDefaults;
        depositReminderSupported = loaded && !!reminder && typeof reminder.reminderEnabled === 'boolean';
        byId('ssDepositReminderEnabled').checked = depositReminderSupported && reminder.reminderEnabled;
        byId('ssDepositRemindHours').value = depositReminderSupported ? String(reminder.reminderHoursBefore) : '';
        byId('ssDepositCancelHours').value = depositReminderSupported ? String(reminder.cancelHoursBefore) : '';
        teamRoleDraft = null;
        updateNewSettingsUI(settings);
        fillVisibility(settings);
        fillProjectTimeLock(settings);
        window.MahyaExecutionSettings?.fill(settings,loaded,updateSaveStatus);
        renderOrder();
        updateToggleLabels();
        updateSaveStatus();
    }
    function updateSurveyLabel() {
        var input = byId('ssSurveyEnabled');
        byId('ssSurveyEnabledLabel').textContent = surveyFlagSupported ? (input.checked ? 'فعال' : 'غیرفعال') : 'در دسترس نیست';
        input.closest('.ss-switch-row').classList.toggle('ss-off', !input.checked);
    }
    function updateToggleLabels() {
        var tax = byId('ssTaxEnabled').checked;
        byId('ssTaxEnabledLabel').textContent = tax ? 'فعال' : 'غیرفعال';
        byId('ssTaxEnabled').closest('.ss-switch-row').classList.toggle('ss-off', !tax);
        byId('ssTaxRate').disabled = !tax;
        var deposit = byId('ssRequireDeposit').checked;
        byId('ssRequireDepositLabel').textContent = deposit ? 'فعال' : 'غیرفعال';
        byId('ssRequireDeposit').closest('.ss-switch-row').classList.toggle('ss-off', !deposit);
        var remind = byId('ssDepositReminderEnabled').checked;
        byId('ssDepositReminderEnabledLabel').textContent = remind ? 'فعال' : 'غیرفعال';
        byId('ssDepositReminderEnabled').closest('.ss-switch-row').classList.toggle('ss-off', !remind);
    }
    function renderOrder() {
        var list = byId('ssSectionOrder'), preview = byId('ssAccordionPreview');
        list.textContent = '';
        preview.textContent = '';
        sectionOrder.forEach(function (key, index) {
            var row = document.createElement('div'); row.className = 'ss-sort-item';
            var number = document.createElement('span'); number.className = 'ss-order-number'; number.textContent = String(index + 1);
            var name = document.createElement('span'); name.className = 'ss-order-name'; name.textContent = sectionNames[key];
            row.append(dragHandle(sectionNames[key], index, sectionOrder.length), number, name);
            if (index === 0) { var tag = document.createElement('span'); tag.className = 'ss-order-first'; tag.textContent = 'باز در شروع'; row.appendChild(tag); }
            list.appendChild(row);
            var previewRow = document.createElement('div'); previewRow.className = 'ss-preview-row' + (index === 0 ? ' is-open' : '');
            var previewName = document.createElement('span'); previewName.textContent = sectionNames[key] + (index === 0 ? ' — باز' : ' — بسته');
            var chevron = document.createElement('span'); chevron.className = 'ss-p-chevron st-chevron'; chevron.setAttribute('aria-hidden', 'true');
            previewRow.appendChild(previewName); previewRow.appendChild(chevron); preview.appendChild(previewRow);
        });
        setSortLocked('ssSectionOrder', busy);
    }
    function setText(id, text) {
        // Write only on change, so the live region is not announced again on every keystroke.
        if (byId(id).textContent !== text) byId(id).textContent = text;
    }
    // While there is something to save, the bottom bar sticks to the viewport so Save stays in sight.
    function updateSaveBar(dirty) {
        var pending = dirty && connected && loaded;
        root.classList.toggle('has-save-bar', pending);
        byId('ssBottomBar').classList.toggle('is-floating', pending);
        byId('ssResetBottom').hidden = !pending;
        byId('ssResetBottom').disabled = busy;
        setText('ssBarTitle', pending ? 'تغییرات ذخیره نشده‌اند' : 'تغییرات چه زمانی اعمال می‌شوند؟');
        setText('ssBarText', pending ? 'برای اعمال شدن، دکمه «ذخیره تنظیمات» را بزنید.' : 'پس از ذخیره موفق در سرور، برای باز شدن بعدی پنجره‌های مربوطه اعمال می‌شوند.');
        setText('ssSaveBottom', pending && busy ? 'در حال ذخیره...' : 'ذخیره تنظیمات');
    }
    function updateSaveStatus() {
        window.MahyaExecutionSettings?.lock(busy);
        var legacyRoleCard=byId("erLegacyRoleOrder");
        if(legacyRoleCard) legacyRoleCard.hidden=window.MahyaExecutionSettings?.isEnabled()===true;
        var dirty = JSON.stringify(currentState()) !== JSON.stringify(savedState);
        byId('ssDirtyBadge').hidden = !dirty;
        byId('ssSaveBottom').disabled = !connected || !loaded || busy || !dirty;
        updateSaveBar(dirty);
        paymentProfiles.forEach(function (profile) {
            [profile.type, profile.account, profile.clear].forEach(function (id) { byId(id).disabled = busy || !paymentFieldsEditable; });
            [profile.online, profile.inPerson].forEach(function (id) { byId(id).disabled = busy || !loaded || !paymentTabsSupported; });
        });
        byId('ssSurveyEnabled').disabled = busy || !loaded || !surveyFlagSupported;
        depositReminderIds.forEach(function (id) { byId(id).disabled = busy || !loaded || !depositReminderSupported; });
        byId('ssBookingMethod').disabled = busy || !bookingEditable;
        byId('ssShowMinimumPhotoCount').disabled = busy || !minimumPhotoEditable;
        byId('ssLockScheduleLinkedTimeFields').disabled = busy || !loaded || !projectTimeLockEditable;
        byId('ssProjectVisibilityReset').disabled = busy || !projectVisibilityEditable;
        projectSections.forEach(function (section) { byId(section.id).disabled = busy || !projectVisibilityEditable; });
        byId('ssTeamRoleReset').disabled = busy || !roleEditable;
        setSortLocked('ssTeamRoleOrder', busy || !roleEditable);
        setSortLocked('ssSectionOrder', busy);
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
    /** Sections of modules the platform did not give this studio are not offered at all. */
    function showFeatureSections(features) {
        [{ key: 'loyalty', id: 'ssLoyaltyClub' }, { key: 'survey', id: 'ssSurvey' }].forEach(function (module) {
            var missing = !Array.isArray(features) || features.indexOf(module.key) === -1;
            byId(module.id).hidden = missing;
            var link = root.querySelector('[data-ss-nav="' + module.key + '"]');
            if (link) link.hidden = missing;
        });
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
            setBookingLookups(result.data);
            showFeatureSections(result.data.features);
            loaded = true; fillForm(savedState);
            message('تنظیمات مجموعه بارگذاری شد. تغییرات پس از ذخیره موفق در سرور اعمال می‌شوند.', 'success');
            loadPaymentLookups();
            loadTeamRoles();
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
            // The server has stored the settings: the copy MasPage.Master keeps in localStorage (order of the customer forms) is stale now.
            if (typeof AppConfig !== 'undefined') AppConfig.refresh();
            var data = result.data && result.data.settings;
            if (!validIncoming(data)) throw new Error('پاسخ ذخیره‌سازی کامل نیست؛ برای جلوگیری از اختلاف، صفحه را مجدداً بارگذاری کنید.');
            if(window.MahyaExecutionSettings && !window.MahyaExecutionSettings.matches(settings,data)){
                savedState=clone(data);serverVersion=result.data.version==null?null:result.data.version;
                window.MahyaExecutionSettings.setCatalog(result.data);fillForm(savedState);
                throw new Error('سرور تنظیمات نقش‌های اجرایی را تأیید نکرد؛ اطلاعات برگشتی نمایش داده شد.');
            }
            if (projectTimeLockEditable && (!supportsProjectTimeLock(data) || settings.projectRegistration.lockScheduleLinkedTimeFields !== data.projectRegistration.lockScheduleLinkedTimeFields)) {
                savedState = clone(data); serverVersion = result.data.version == null ? null : result.data.version;
                if (hasOwn(result.data, 'bookingMethods')) setBookingLookups(result.data);
                fillForm(savedState);
                throw new Error('سرور تنظیم قفل تایم‌های متصل به نوبت را تأیید نکرد؛ اطلاعات برگشتی نمایش داده شد.');
            }
            if ((supportsBooking(savedState) && (!supportsBooking(data) || !sameId(settings.appointment.defaultBookingMethodId, data.appointment.defaultBookingMethodId))) ||
                (supportsRoles(savedState) && (!supportsRoles(data) || !sameOrder(settings.projectRegistration.teamRoleOrder, data.projectRegistration.teamRoleOrder)))) {
                savedState = clone(data); serverVersion = result.data.version == null ? null : result.data.version;
                if (hasOwn(result.data, 'bookingMethods')) setBookingLookups(result.data);
                fillForm(savedState);
                throw new Error('سرور تنظیمات جدید نوبت‌گیری یا ترتیب نقش‌ها را تأیید نکرد؛ اطلاعات برگشتی نمایش داده شد.');
            }
            if ((minimumPhotoEditable && (!supportsMinimumPhoto(data) || settings.appointment.showMinimumPhotoCount !== data.appointment.showMinimumPhotoCount)) ||
                (projectVisibilityEditable && !sameVisibility(settings, data))) {
                savedState = clone(data); serverVersion = result.data.version == null ? null : result.data.version;
                if (hasOwn(result.data, 'bookingMethods')) setBookingLookups(result.data);
                fillForm(savedState);
                throw new Error('سرور تنظیمات نمایش فیلد نوبت یا بخش‌های پروژه را تأیید نکرد؛ اطلاعات برگشتی نمایش داده شد.');
            }
            if (hasOwn(result.data, 'bookingMethods')) setBookingLookups(result.data);
            if (surveyFlagSupported && data.surveyEnabled !== settings.surveyEnabled) {
                savedState = clone(data); serverVersion = result.data.version == null ? null : result.data.version;
                fillForm(savedState);
                throw new Error('سرور وضعیت نظرسنجی را تأیید نکرد؛ اطلاعات برگشتی نمایش داده شد.');
            }
            if (loyaltyFlagSupported && data.loyaltyClubEnabled !== settings.loyaltyClubEnabled) {
                throw new Error('سرور تغییر فعال‌سازی باشگاه را تأیید نکرد؛ وضعیت را دوباره دریافت کنید.');
            }
            if (paymentDefaultsSupported && (!supportsPaymentDefaults(data.financial) || !paymentProfiles.every(function (profile) {
                var expected = settings.financial[profile.key], actual = data.financial[profile.key];
                return sameId(expected.payTypeId, actual.payTypeId) && sameId(expected.cashBankId, actual.cashBankId) && (!paymentTabsSupported || expected.defaultPaymentTab === actual.defaultPaymentTab);
            }))) {
                savedState = clone(data); serverVersion = result.data.version == null ? null : result.data.version;
                fillForm(savedState);
                throw new Error('سرور پیش‌فرض‌های پرداخت را تأیید نکرد؛ اطلاعات برگشتی سرور نمایش داده شد.');
            }
            if (depositReminderSupported && JSON.stringify(data.financial.depositReminderDefaults) !== JSON.stringify(settings.financial.depositReminderDefaults)) {
                savedState = clone(data); serverVersion = result.data.version == null ? null : result.data.version;
                fillForm(savedState);
                throw new Error('سرور تنظیمات یادآوری لینک بیعانه را تأیید نکرد؛ اطلاعات برگشتی نمایش داده شد.');
            }
            savedState = clone(data); serverVersion = result.data.version == null ? null : result.data.version;
            window.MahyaExecutionSettings?.setCatalog(result.data);
            fillForm(savedState);
            if (loyaltyFlagSupported && loyaltyFeature()) loyaltyFeature().refresh();
            message('تنظیمات با موفقیت روی سرور ذخیره شد.', 'success');
            toast('تنظیمات ذخیره شد.');
        } catch (e) { message('ذخیره انجام نشد: ' + e.message, 'error'); toast(e.message || 'خطا در ذخیره', true); }
        finally { busy = false; updateSaveStatus(); }
    }
    function onFieldChanged() {
        updateSurveyLabel();
        updateToggleLabels();
        updateVisibilityLabels();
        updateProjectTimeLockLabel();
        byId('ssLoyaltyEnabledLabel').textContent = byId('ssLoyaltyEnabled').checked ? 'فعال' : 'غیرفعال';
        updateSaveStatus();
    }
    byId('ssLoyaltyDemoApply').addEventListener('click', function () {
        if (!demoLoyalty() || !loyaltyFeature()) return;
        loyaltyFeature().setDemoEnabled(byId('ssLoyaltyEnabled').checked);
        toast('حالت آزمایشی باشگاه تغییر کرد؛ داده واقعی تغییر نکرده است.');
    });
    ['ssDepositAmount', 'ssTaxEnabled', 'ssTaxRate', 'ssDefaultDuration', 'ssRequireDeposit', 'ssLoyaltyEnabled', 'ssSurveyEnabled'].forEach(function (id) {
        var el = byId(id); el.addEventListener('input', onFieldChanged); el.addEventListener('change', onFieldChanged);
    });
    depositReminderIds.forEach(function (id) {
        var el = byId(id); el.addEventListener('input', onFieldChanged); el.addEventListener('change', onFieldChanged);
    });
    paymentProfiles.forEach(function (profile) {
        [profile.type, profile.account, profile.online, profile.inPerson].forEach(function (id) { byId(id).addEventListener('change', onFieldChanged); });
        byId(profile.clear).addEventListener('click', function () {
            if (busy || !paymentFieldsEditable) return;
            byId(profile.type).value = ''; byId(profile.account).value = ''; onFieldChanged();
        });
    });
    byId('ssBookingMethod').addEventListener('change', onFieldChanged);
    byId('ssShowMinimumPhotoCount').addEventListener('change', onFieldChanged);
    byId('ssLockScheduleLinkedTimeFields').addEventListener('change', onFieldChanged);
    projectSections.forEach(function (section) { byId(section.id).addEventListener('change', onFieldChanged); });
    byId('ssProjectVisibilityReset').addEventListener('click', function () {
        if (busy || !projectVisibilityEditable) return;
        projectSections.forEach(function (section) { byId(section.id).checked = true; });
        onFieldChanged();
    });
    initSortList('ssTeamRoleOrder', function () { return busy || !roleEditable; }, function (from, to) {
        var saved = effectiveRoles(savedState.projectRegistration.teamRoleOrder).map(function (role) { return role.id; });
        var current = effectiveRoles(teamRoleDraft === null ? savedState.projectRegistration.teamRoleOrder : teamRoleDraft).map(function (role) { return role.id; });
        var next = moved(current, from, to);
        // Back to the saved order = no change (the saved list may be empty or partial).
        teamRoleDraft = sameOrder(next, saved) ? null : next;
        renderTeamRoles();
    });
    byId('ssTeamRoleReset').addEventListener('click', function() { if (!busy && roleEditable) { teamRoleDraft = []; renderTeamRoles(); updateSaveStatus(); } });
    initSortList('ssSectionOrder', function () { return busy; }, function (from, to) {
        sectionOrder = moved(sectionOrder, from, to); renderOrder();
    });
    function discardChanges() { if (!busy) { fillForm(savedState); toast('تغییرات ذخیره‌نشده کنار گذاشته شدند.'); } }
    byId('ssResetBottom').addEventListener('click', discardChanges);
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
