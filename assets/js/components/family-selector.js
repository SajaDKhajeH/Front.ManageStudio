let dataLoaded = false;

// ═══════════════════════════════════════════════════
//  State سراسری
// ═══════════════════════════════════════════════════
let activeSelectorId = null;

// ═══════════════════════════════════════════════════
//  تنظیمات آتلیه — این مقادیر را از سرور inject کنید
//  مثال در Razor: <script>window.StudioSettings = @Json.Serialize(Model.StudioSettings);</script>
// ═══════════════════════════════════════════════════
//  window.StudioSettings = {
//      showChild:  true,   // نمایش بخش کودک
//      showMother: true,   // نمایش بخش خانم
//      showFather: true    // نمایش بخش آقا
//  };

function getStudioSettings() {
    return Object.assign(
        { showChild: true, showMother: true, showFather: true },
        window.StudioSettings || {}
    );
}

// ═══════════════════════════════════════════════════
//  ساخت HTML هر بخش به صورت جداگانه
// ═══════════════════════════════════════════════════
function buildChildSection(sid) {
    return `
    <div class="nf-section" data-section="child">
        <div class="nf-section-header">
            <span class="nf-section-icon nf-section-icon--child">
                <i class="fas fa-child"></i>
            </span>
            <span class="nf-section-title">اطلاعات کودک</span>
        </div>
        <div class="nf-fields-row">
            <div class="nf-field">
                <label class="new-family-label" for="nfChildFirst_${sid}">
                    <i class="far fa-id-card"></i> نام
                </label>
                <input type="text"
                       id="nfChildFirst_${sid}"
                       class="new-family-input"
                       placeholder="نام کودک"
                       autocomplete="off" />
            </div>
            <div class="nf-field">
                <label class="new-family-label" for="nfChildLast_${sid}">
                    <i class="far fa-id-card"></i> نام خانوادگی
                </label>
                <input type="text"
                       id="nfChildLast_${sid}"
                       class="new-family-input"
                       placeholder="نام خانوادگی"
                       autocomplete="off" />
            </div>
        </div>
        <div class="nf-fields-row">
            <div class="nf-field">
                <label class="new-family-label">
                    <i class="fas fa-venus-mars"></i> جنسیت
                </label>
                <div class="nf-gender-group">
                    <label class="nf-gender-option">
                        <input type="radio" name="nfChildGender_${sid}" value="2" checked />
                        <span class="nf-gender-btn nf-gender-btn--male">
                            <i class="fas fa-mars"></i> پسر
                        </span>
                    </label>
                    <label class="nf-gender-option">
                        <input type="radio" name="nfChildGender_${sid}" value="1" />
                        <span class="nf-gender-btn nf-gender-btn--female">
                            <i class="fas fa-venus"></i> دختر
                        </span>
                    </label>
                </div>
            </div>
            <div class="nf-field">
                <label class="new-family-label" for="nfChildBirth_${sid}">
                    <i class="far fa-calendar"></i> تاریخ تولد
                </label>
                <input type="text"
                       id="nfChildBirth_${sid}"
                       class="new-family-input"
                       placeholder="مثلاً ۱۴۰۰/۰۱/۰۱"
                       autocomplete="off" />
            </div>
        </div>
    </div>`;
}

function buildMotherSection(sid) {
    return `
    <div class="nf-section" data-section="mother">
        <div class="nf-section-header">
            <span class="nf-section-icon nf-section-icon--mother">
                <i class="fas fa-venus"></i>
            </span>
            <span class="nf-section-title">اطلاعات خانم</span>
        </div>
        <div class="nf-fields-row">
            <div class="nf-field">
                <label class="new-family-label" for="nfMotherFirst_${sid}">
                    <i class="far fa-id-card"></i> نام
                </label>
                <input type="text"
                       id="nfMotherFirst_${sid}"
                       class="new-family-input"
                       placeholder="نام"
                       autocomplete="off" />
            </div>
            <div class="nf-field">
                <label class="new-family-label" for="nfMotherLast_${sid}">
                    <i class="far fa-id-card"></i> نام خانوادگی
                </label>
                <input type="text"
                       id="nfMotherLast_${sid}"
                       class="new-family-input"
                       placeholder="نام خانوادگی"
                       autocomplete="off" />
            </div>
        </div>
        <div class="nf-field">
            <label class="new-family-label" for="nfMotherPhone_${sid}">
                <i class="fas fa-mobile-alt"></i> شماره همراه
            </label>
            <input type="tel"
                   id="nfMotherPhone_${sid}"
                   class="new-family-input new-family-input--small"
                   placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                   maxlength="11"
                   dir="ltr"
                   autocomplete="off" />
        </div>
    </div>`;
}

function buildFatherSection(sid) {
    return `
    <div class="nf-section" data-section="father">
        <div class="nf-section-header">
            <span class="nf-section-icon nf-section-icon--father">
                <i class="fas fa-mars"></i>
            </span>
            <span class="nf-section-title">اطلاعات آقا</span>
        </div>
        <div class="nf-fields-row">
            <div class="nf-field">
                <label class="new-family-label" for="nfFatherFirst_${sid}">
                    <i class="far fa-id-card"></i> نام
                </label>
                <input type="text"
                       id="nfFatherFirst_${sid}"
                       class="new-family-input"
                       placeholder="نام"
                       autocomplete="off" />
            </div>
            <div class="nf-field">
                <label class="new-family-label" for="nfFatherLast_${sid}">
                    <i class="far fa-id-card"></i> نام خانوادگی
                </label>
                <input type="text"
                       id="nfFatherLast_${sid}"
                       class="new-family-input"
                       placeholder="نام خانوادگی"
                       autocomplete="off" />
            </div>
        </div>
        <div class="nf-field">
            <label class="new-family-label" for="nfFatherPhone_${sid}">
                <i class="fas fa-mobile-alt"></i> شماره همراه
            </label>
            <input type="tel"
                   id="nfFatherPhone_${sid}"
                   class="new-family-input new-family-input--small"
                   placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                   maxlength="11"
                   dir="ltr"
                   autocomplete="off" />
        </div>
    </div>`;
}


// ═══════════════════════════════════════════════════
//  باز کردن پاپ‌آپ افزودن مشتری
// ═══════════════════════════════════════════════════
function openNewFamilyPopup(selectorId, prefillText) {
    activeSelectorId = selectorId;

    const popupBox = document.getElementById(selectorId + 'popupBox');
    if (popupBox) popupBox.style.display = 'none';

    const existing = document.getElementById('inlineAddFamily_' + selectorId);
    if (existing) return; // فرم فعلی هنگام رسیدن مجدد نتیجه جستجو بسته نشود

    const displayEl = document.getElementById(selectorId + 'Display');
    const container = displayEl?.closest('.family-selector-container');
    if (!container) return;

    const sid = selectorId;
    const activeItems = AppConfig.getOrderedActiveSections();
    const firstSectionKey = activeItems.length ? activeItems[0].key : null;

    function renderAccordion(sid) {
        // لود بخش‌های فعال و مرتب شده

        if (activeItems.length === 0) {
            return '<div class="alert alert-warning">هیچ فرزندی یا والدی انتخاب نشده است.</div>';
        }
  

        return activeItems.map((item, idx) => `
        <div class="nf-accordion-item ${item.isCollapsed ? '' : 'nf-accordion-item--open'}"
             data-section="${item.key}">
            <button class="nf-accordion-trigger" type="button"
                    onclick="toggleNfAccordion(this)">
                <span class="nf-accordion-trigger-left">
                    <span class="nf-section-icon nf-section-icon--${item.mod}">
                        <i class="fas ${item.icon}"></i>
                    </span>
                    <span class="nf-accordion-label">${item.label}</span>
                </span>
                <span class="nf-accordion-chevron">
                    <i class="fas fa-chevron-down"></i>
                </span>
            </button>
            <div class="nf-accordion-body">
                <div class="nf-accordion-inner">
                    ${buildSectionFields(item.key, sid, idx)}
                </div>
            </div>
        </div>
    `).join('');
    }


    const form = document.createElement('div');
    form.id = 'inlineAddFamily_' + sid;
    form.className = 'inline-add-family inline-add-family--accordion';
    form.innerHTML = `
        <div class="add-new-family-header">
            <span class="add-new-family-title">
                <i class="fas fa-user-plus" style="margin-left:6px;"></i>
                مشتری جدید
            </span>
            <button class="add-new-family-close"
                    onclick="closeNewFamilyPopup('${sid}')"
                    type="button" title="بستن">✕</button>
        </div>
        <div class="add-new-family-body">
            <div class="nf-accordion">${renderAccordion(sid)}</div>
            <div class="nf-general">
                <div class="nf-field">
                    <label class="new-family-label" for="nfDiscoveryMethod_${sid}">
                        <i class="fas fa-handshake"></i> نحوه آشنایی
                    </label>
                    <select id="nfDiscoveryMethod_${sid}" class="new-family-input" data-quick-add="discoveryMethod">
                        <option value="">انتخاب نحوه آشنایی</option>
                    </select>
                </div>
            </div>
        </div>
        <div class="add-new-family-footer">
            <button class="btn-add-new-family"
                    onclick="saveNewFamily('${sid}')"
                    type="button">
                <i class="fas fa-check"></i> ثبت مشتری
            </button>
        </div>
    `;

    container.insertAdjacentElement('afterend', form);
    fillNewFamilyDiscoveryMethods(document.getElementById('nfDiscoveryMethod_' + sid));
    if (window.StudioQuickAdd) StudioQuickAdd.decorate(form);

    // مقدار اولیه نام یا موبایل بر اساس اولین بخش فعال در تنظیمات آتلیه
    if (prefillText?.trim()) {
        const clean = prefillText.trim();
        const isPhone = isLikelyPhoneNumber(clean);
        let targetIds;

        if (isPhone) {
            // شماره تماس فقط در فیلد تلفن مادر یا پدر درج شود، نه نام کودک.
            targetIds = firstSectionKey === 'father'
                ? ['nfFatherPhone_', 'nfMotherPhone_']
                : ['nfMotherPhone_', 'nfFatherPhone_'];
        } else {
            targetIds = firstSectionKey === 'father'
                ? ['nfFatherFirst_', 'nfMotherFirst_', 'nfChildFirst_']
                : firstSectionKey === 'mother'
                    ? ['nfMotherFirst_', 'nfFatherFirst_', 'nfChildFirst_']
                    : ['nfChildFirst_', 'nfMotherFirst_', 'nfFatherFirst_'];
        }

        const target = targetIds
            .map(prefix => document.getElementById(prefix + sid))
            .find(Boolean);
        if (target) target.value = isPhone ? normalizeFamilySearchDigits(clean) : clean;
    }

    form.querySelectorAll('input.new-family-input').forEach(input => {
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') { e.preventDefault(); saveNewFamily(sid); }
        });
    });

    form.querySelectorAll('.nf-gender-option input[type=radio]').forEach(radio => {
        radio.addEventListener('change', () => syncGenderButtons(form));
    });
    syncGenderButtons(form);
}

// ─── نحوه آشنایی: مربوط به کل مشتری، بیرون از بخش‌های کودک/خانم/آقا ───
function fillNewFamilyDiscoveryMethods(select) {
    if (!select) return;
    ajaxGet('/BasicData/DiscoveryMethods', function (items) {
        if (!Array.isArray(items)) return;
        items.forEach(item => select.add(new Option(item.title, item.id)));
    });
}

function getNewFamilyDiscoveryMethodId(sid) {
    return document.getElementById('nfDiscoveryMethod_' + sid)?.value || null;
}

// ─── ساخت فیلدهای داخل هر بخش ─────────────────────────────
function buildSectionFields(key, sid, idx) {
    if (key === 'child') {
        return `
        <div class="nf-fields-row">
            <div class="nf-field">
                <label class="new-family-label" for="nfChildFirst_${sid}">
                    <i class="far fa-id-card"></i> نام
                </label>
                <input type="text" id="nfChildFirst_${sid}" class="new-family-input"
                       placeholder="نام کودک" autocomplete="off" />
            </div>
            <div class="nf-field  ${idx === 0 ? '' : ' d-none '}">
                <label class="new-family-label" for="nfChildLast_${sid}">
                    <i class="far fa-id-card"></i> نام خانوادگی
                </label>
                <input type="text" id="nfChildLast_${sid}" class="new-family-input"
                       placeholder="نام خانوادگی" autocomplete="off" />
            </div>
        </div>
        <div class="nf-fields-row">
            <div class="nf-field">
                <label class="new-family-label">
                    <i class="fas fa-venus-mars"></i> جنسیت
                </label>
                <div class="nf-gender-group">
                    <label class="nf-gender-option">
                        <input type="radio" name="nfChildGender_${sid}" value="2" checked />
                        <span class="nf-gender-btn nf-gender-btn--male">
                            <i class="fas fa-mars"></i> پسر
                        </span>
                    </label>
                    <label class="nf-gender-option">
                        <input type="radio" name="nfChildGender_${sid}" value="1" />
                        <span class="nf-gender-btn nf-gender-btn--female">
                            <i class="fas fa-venus"></i> دختر
                        </span>
                    </label>
                </div>
            </div>
            <div class="nf-field">
                <label class="new-family-label" for="nfChildBirth_${sid}">
                    <i class="far fa-calendar"></i> تاریخ تولد
                </label>
                <input type="text" id="nfChildBirth_${sid}" class="new-family-input"
                       placeholder="مثلاً ۱۴۰۰/۰۱/۰۱" autocomplete="off" />
            </div>
        </div>`;
    }

    if (key === 'mother') {
        return `
        <div class="nf-fields-row">
            <div class="nf-field">
                <label class="new-family-label" for="nfMotherFirst_${sid}">
                    <i class="far fa-id-card"></i> نام
                </label>
                <input type="text" id="nfMotherFirst_${sid}" class="new-family-input"
                       placeholder="نام" autocomplete="off" />
            </div>
            <div class="nf-field">
                <label class="new-family-label" for="nfMotherLast_${sid}">
                    <i class="far fa-id-card"></i> نام خانوادگی
                </label>
                <input type="text" id="nfMotherLast_${sid}" class="new-family-input"
                       placeholder="نام خانوادگی" autocomplete="off" />
            </div>
        </div>
        <div class="nf-field">
            <label class="new-family-label" for="nfMotherPhone_${sid}">
                <i class="fas fa-mobile-alt"></i> شماره همراه
            </label>
            <input type="tel" id="nfMotherPhone_${sid}"
                   class="new-family-input new-family-input--small"
                   placeholder="۰۹۱۲۳۴۵۶۷۸۹" maxlength="11" dir="ltr" autocomplete="off" />
        </div>`;
    }

    if (key === 'father') {
        return `
        <div class="nf-fields-row">
            <div class="nf-field">
                <label class="new-family-label" for="nfFatherFirst_${sid}">
                    <i class="far fa-id-card"></i> نام
                </label>
                <input type="text" id="nfFatherFirst_${sid}" class="new-family-input"
                       placeholder="نام" autocomplete="off" />
            </div>
            <div class="nf-field">
                <label class="new-family-label" for="nfFatherLast_${sid}">
                    <i class="far fa-id-card"></i> نام خانوادگی
                </label>
                <input type="text" id="nfFatherLast_${sid}" class="new-family-input"
                       placeholder="نام خانوادگی" autocomplete="off" />
            </div>
        </div>
        <div class="nf-field">
            <label class="new-family-label" for="nfFatherPhone_${sid}">
                <i class="fas fa-mobile-alt"></i> شماره همراه
            </label>
            <input type="tel" id="nfFatherPhone_${sid}"
                   class="new-family-input new-family-input--small"
                   placeholder="۰۹۱۲۳۴۵۶۷۸۹" maxlength="11" dir="ltr" autocomplete="off" />
        </div>`;
    }

    return '';
}

// ─── toggle آکاردیون ────────────────────────────────────────
function toggleNfAccordion(triggerBtn) {
    const item = triggerBtn.closest('.nf-accordion-item');
    if (!item) return;
    const isOpen = item.classList.contains('nf-accordion-item--open');
    item.classList.toggle('nf-accordion-item--open', !isOpen);
}


// ─── همگام‌سازی ظاهر دکمه‌های جنسیت ───────────────
function syncGenderButtons(formEl) {
    formEl.querySelectorAll('.nf-gender-option').forEach(opt => {
        const radio = opt.querySelector('input[type=radio]');
        const btn = opt.querySelector('.nf-gender-btn');
        if (!radio || !btn) return;
        btn.classList.toggle('nf-gender-btn--active', radio.checked);
    });
}


function closeNewFamilyPopup(selectorId) {
    const id = selectorId || activeSelectorId;
    if (!id) return;

    const form = document.getElementById('inlineAddFamily_' + id);
    if (form) {
        form.remove();
    }

    if (selectorId === activeSelectorId) {
        activeSelectorId = null;
    }
}

function saveNewFamily(selectorId) {
    selectorId = selectorId || activeSelectorId;
    if (!selectorId) { console.error('No active selector ID'); return; }

    const settings = getStudioSettings();
    const sid = selectorId;

    // ─── خواندن مقادیر هر بخش ─────────────────────
    const child = settings.showChild ? {
        firstName: document.getElementById('nfChildFirst_' + sid)?.value.trim() || '',
        lastName: document.getElementById('nfChildLast_' + sid)?.value.trim() || '',
        gender: document.querySelector(`input[name="nfChildGender_${sid}"]:checked`)?.value || '2',
        birthDate: document.getElementById('nfChildBirth_' + sid)?.value.trim() || ''
    } : null;

    const mother = settings.showMother ? {
        firstName: document.getElementById('nfMotherFirst_' + sid)?.value.trim() || '',
        lastName: document.getElementById('nfMotherLast_' + sid)?.value.trim() || '',
        mobile: document.getElementById('nfMotherPhone_' + sid)?.value.trim() || ''
    } : null;

    const father = settings.showFather ? {
        firstName: document.getElementById('nfFatherFirst_' + sid)?.value.trim() || '',
        lastName: document.getElementById('nfFatherLast_' + sid)?.value.trim() || '',
        mobile: document.getElementById('nfFatherPhone_' + sid)?.value.trim() || ''
    } : null;

    // ─── validation: حداقل یک فیلد پر باشد ─────────
    const hasAnyValue = [
        child?.firstName, child?.lastName, child?.birthDate,
        mother?.firstName, mother?.lastName, mother?.mobile,
        father?.firstName, father?.lastName, father?.mobile
    ].some(v => v && v.length > 0);

    if (!hasAnyValue) {
        toastr.warning('لطفاً حداقل یک فیلد را تکمیل کنید.');
        return;
    }

    // ─── ساخت عنوان خانواده به صورت خودکار ─────────
    function fullName(obj) {
        return obj ? [obj.firstName, obj.lastName].filter(Boolean).join(' ') : '';
    }
    const autoTitle = fullName(father) || fullName(mother) || fullName(child) || 'مشتری جدید';

    // ─── دکمه loading ────────────────────────────────
    const saveBtn = document.querySelector(`#inlineAddFamily_${sid} .btn-add-new-family`);
    const originalBtnHTML = saveBtn?.innerHTML;
    if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> در حال ثبت...';
    }

    const hasChild = child && (child.firstName || child.lastName || child.birthDate);

    // ─── ساخت command برای API ───────────────────────
    const createFamilyCommand = {
        id: null,
        title: autoTitle,
        requireSettlementForMediaApproval: true,
        active: true,
        isFromFastRegister: true,
        discoveryMethodId: getNewFamilyDiscoveryMethodId(sid),

        children: hasChild ? [{
            firstName: child.firstName,
            lastName: child.lastName,
            gender: parseInt(child.gender) === 2 ? 1 : 2,
            birthDate: child.birthDate
        }] : null,

        mother: mother ? {
            firstName: mother.firstName,
            lastName: mother.lastName,
            mobile: mother.mobile,
            gender: 1
        } : null,

        father: father ? {
            firstName: father.firstName,
            lastName: father.lastName,
            mobile: father.mobile,
            gender: 2
        } : null
    };

    ajaxAuthCall('POST', '/Family/CreateFamilyWithDetails', createFamilyCommand, function (res) {
        if (!res.success) {
            toastr.error(res.message);
            if (saveBtn && originalBtnHTML) {
                saveBtn.disabled = false;
                saveBtn.innerHTML = originalBtnHTML;
            }
            return;
        }

        const newId = res.data;
        if (!newId) {
            toastr.error('شناسه مشتری دریافت نشد');
            if (saveBtn && originalBtnHTML) {
                saveBtn.disabled = false;
                saveBtn.innerHTML = originalBtnHTML;
            }
            return;
        }

        closeNewFamilyPopup(selectorId);
        activeSelectorId = null;

        const displayEl = document.getElementById(selectorId + 'Display');
        const popupEl = document.getElementById(selectorId + 'popupBox');
        const listEl = document.getElementById(selectorId + 'List');

        if (displayEl) {
            displayEl.value = autoTitle;
            displayEl.setAttribute('data-id', newId);
            displayEl.setAttribute('data-family-title', autoTitle);
        }
        if (popupEl) popupEl.style.display = 'none';
        if (listEl) listEl.innerHTML = '';

        const tagsContainer = document.getElementById(selectorId + 'Tags');
        if (tagsContainer) renderFamilyTags(tagsContainer, String(newId));

        const reg = getSelectorRegistry()[selectorId];
        if (reg?.onSelectedItemChange) reg.onSelectedItemChange();

        toastr.success('مشتری جدید با موفقیت ثبت شد.');
    }, function () {
        if (saveBtn && originalBtnHTML) {
            saveBtn.disabled = false;
            saveBtn.innerHTML = originalBtnHTML;
        }
        toastr.error('خطا در ارتباط با سرور');
    });
}

function normalizeFamilySearchDigits(value) {
    return String(value || '')
        .replace(/[۰-۹]/g, ch => String(ch.charCodeAt(0) - 1776))
        .replace(/[٠-٩]/g, ch => String(ch.charCodeAt(0) - 1632));
}

function isLikelyPhoneNumber(str) {
    if (!str) return false;
    const cleaned = normalizeFamilySearchDigits(str).replace(/[\s\-()]/g, '');
    return /^0?9\d{9}$/.test(cleaned);
}
// ═══════════════════════════════════════════════════
//  Registry
// ═══════════════════════════════════════════════════
const _selectorRegistry = {};
function getSelectorRegistry() { return _selectorRegistry; }

// ═══════════════════════════════════════════════════
//  setupFamilySelector
// ═══════════════════════════════════════════════════
function setupFamilySelector(familySelectorId, currentItemId, onSelectedItemChange) {
    currentItemId = currentItemId || '';
    const display = document.getElementById(familySelectorId + 'Display');
    const popup = document.getElementById(familySelectorId + 'popupBox');
    const list = document.getElementById(familySelectorId + 'List');
    const buttonDel = document.getElementById(familySelectorId + 'RemoveButton');
    const searchButton = document.getElementById(familySelectorId + 'SearchButton');

    if (!display || !popup || !list) {
        console.error('setupFamilySelector: elements not found for', familySelectorId);
        return;
    }

    // جلوگیری از انباشته شدن رویدادهای document در راه‌اندازی مجدد
    const previous = _selectorRegistry[familySelectorId];
    if (previous?.outsideClickHandler) {
        document.removeEventListener('click', previous.outsideClickHandler);
    }
    invalidateFamilySearch(familySelectorId);

    list.innerHTML = '';
    display.value = '';
    display.setAttribute('data-id', '');
    display.setAttribute('data-family-title', '');

    const tagsContainer = document.getElementById(familySelectorId + 'Tags');
    if (tagsContainer) renderFamilyTags(tagsContainer, '0');

    // همان روش قبلی برای حذف رویدادهای قدیمی هنگام initialize مجدد
    const freshList = list.cloneNode(false);
    list.parentNode.replaceChild(freshList, list);
    const freshDisplay = display.cloneNode(true);
    display.parentNode.replaceChild(freshDisplay, display);

    const container = freshDisplay.closest('.family-selector-container');

    function notifySelectionChanged() {
        if (typeof onSelectedItemChange === 'function') onSelectedItemChange();
    }

    function clearCurrentSelection(notify = true) {
        const hadSelection = !!freshDisplay.getAttribute('data-id') &&
            freshDisplay.getAttribute('data-id') !== '0';
        freshDisplay.setAttribute('data-id', '');
        freshDisplay.setAttribute('data-family-title', '');
        if (tagsContainer) renderFamilyTags(tagsContainer, '0');
        if (hadSelection && notify) notifySelectionChanged();
    }

    function runSearch() {
        const term = freshDisplay.value.trim();
        if (!term) {
            invalidateFamilySearch(familySelectorId);
            popup.style.display = 'none';
            freshList.innerHTML = '';
            closeNewFamilyPopup(familySelectorId);
            freshDisplay.focus();
            return;
        }

        clearCurrentSelection();
        closeNewFamilyPopup(familySelectorId);
        popup.style.display = 'block';
        searchFamilies(familySelectorId, term);
    }

    // نتایج: فقط ردیف‌های دارای data-id قابلیت انتخاب دارند.
    freshList.onclick = function (e) {
        const li = e.target.closest('li[data-id]');
        if (!li || !freshList.contains(li)) return;

        invalidateFamilySearch(familySelectorId);
        freshDisplay.value = li.getAttribute('data-family-title') || li.textContent;
        freshDisplay.setAttribute('data-id', li.getAttribute('data-id'));
        freshDisplay.setAttribute('data-family-title', li.getAttribute('data-family-title'));
        popup.style.display = 'none';
        freshList.innerHTML = '';
        closeNewFamilyPopup(familySelectorId);

        if (tagsContainer) renderFamilyTags(tagsContainer, li.getAttribute('data-id'));
        notifySelectionChanged();
    };

    // وقتی انتخاب قبلی ویرایش می‌شود، شناسه قدیمی نباید باقی بماند.
    freshDisplay.addEventListener('input', function () {
        invalidateFamilySearch(familySelectorId);
        clearCurrentSelection();
        freshList.innerHTML = '';
        popup.style.display = 'none';
        closeNewFamilyPopup(familySelectorId);
    });

    // دسکتاپ: Enter / کیبورد موبایل: دکمه Search در صورت موجود بودن
    freshDisplay.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' || e.isComposing) return;
        e.preventDefault();
        runSearch();
    });

    // دکمه لمسی: بدون نیاز به Enter، و در عین حال سازگار با selectorهای قدیمی
    if (searchButton) {
        searchButton.onclick = function (e) {
            e.preventDefault();
            runSearch();
            // بعد از جستجو، صفحه‌کلید نرم‌افزاری موبایل مانع دیدن نتایج نشود.
            freshDisplay.blur();
        };
    }

    if (buttonDel) {
        buttonDel.onclick = function (e) {
            e.preventDefault();
            invalidateFamilySearch(familySelectorId);
            const hadSelection = !!freshDisplay.getAttribute('data-id') &&
                freshDisplay.getAttribute('data-id') !== '0';
            freshDisplay.value = '';
            clearCurrentSelection(false);
            popup.style.display = 'none';
            freshList.innerHTML = '';
            closeNewFamilyPopup(familySelectorId);
            if (hadSelection) notifySelectionChanged();
        };
    }

    const outsideClickHandler = function (e) {
        const inlineForm = document.getElementById('inlineAddFamily_' + familySelectorId);
        const insideSelector = !!container && container.contains(e.target);
        const insidePopup = popup.contains(e.target);
        // Persian Datepicker renders its calendar under <body>, outside the
        // inline customer form. Clicking a calendar day must NOT close that form.
        // Keep the normal outside-click behavior for everything else.
        const calendarPopup = e.target && typeof e.target.closest === 'function'
            ? e.target.closest('.datepicker-container, .pwt-datepicker-container, .datepicker-plot-area')
            : null;

        // کلیک روی خود دکمه جستجو هم کلیک «داخل selector» حساب می‌شود.
        if (inlineForm) {
            if (!inlineForm.contains(e.target) && !insideSelector && !calendarPopup) {
                closeNewFamilyPopup(familySelectorId);
            }
            return;
        }

        if (!insidePopup && !insideSelector) {
            popup.style.display = 'none';
            freshList.innerHTML = '';
        }
    };

    document.addEventListener('click', outsideClickHandler);
    _selectorRegistry[familySelectorId] = {
        display: freshDisplay,
        popup,
        list: freshList,
        searchButton,
        outsideClickHandler,
        onSelectedItemChange
    };

    // بارگذاری آیتم از قبل انتخاب‌شده، مطابق قرارداد قبلی
    if (currentItemId && String(currentItemId) !== '0') {
        freshDisplay.setAttribute('data-id', String(currentItemId));
        searchFamilies(familySelectorId, '');
    }
}

// ═══════════════════════════════════════════════════
//  searchFamilies + محافظت در برابر پاسخ‌های قدیمی AJAX
// ═══════════════════════════════════════════════════
let _lastSearchTerm = '';
let _lastFamilySelectorId = '';
const _familySearchVersions = Object.create(null);

function invalidateFamilySearch(familySelectorId) {
    _familySearchVersions[familySelectorId] =
        (_familySearchVersions[familySelectorId] || 0) + 1;
}

function searchFamilies(familySelectorId, searchTerm) {
    const originalTerm = String(searchTerm || '').trim();
    const normalizedTerm = normalizeFamilySearchDigits(originalTerm);
    const list = document.getElementById(familySelectorId + 'List');
    const popup = document.getElementById(familySelectorId + 'popupBox');
    const display = document.getElementById(familySelectorId + 'Display');
    if (!list || !display || !popup) return;

    _lastSearchTerm = originalTerm;
    _lastFamilySelectorId = familySelectorId;
    invalidateFamilySearch(familySelectorId);
    const version = _familySearchVersions[familySelectorId];
    const currentItemId = display.getAttribute('data-id') || '0';

    function isStillCurrent() {
        return _familySearchVersions[familySelectorId] === version &&
            document.getElementById(familySelectorId + 'List') === list &&
            document.getElementById(familySelectorId + 'Display') === display;
    }

    if (originalTerm) {
        list.innerHTML = '<li class="family-search-status" role="status">در حال جستجو...</li>';
        popup.style.display = 'block';
    } else {
        // حالت اولیه برای currentItemId: درخواستی بدون بازکردن نتایج
        list.innerHTML = '';
        popup.style.display = 'none';
    }

    ajaxGet(
        `/Family/GetAllFamilies?search=${encodeURIComponent(normalizedTerm)}&filterFamilyId=${encodeURIComponent(currentItemId)}`,
        function (families) {
            if (!isStillCurrent()) return;
            list.innerHTML = '';

            if (!Array.isArray(families) || families.length === 0) {
                popup.style.display = 'none';
                if (originalTerm) {
                    // فقط بعد از جستجوی صریح، فرم ثبت مشتری جدید ظاهر شود.
                    openNewFamilyPopup(familySelectorId, originalTerm);
                }
                return;
            }

            closeNewFamilyPopup(familySelectorId);
            families.forEach(function (family) {
                const li = document.createElement('li');
                li.textContent = family.title;
                li.setAttribute('data-id', family.id);
                li.setAttribute('data-family-title', family.familyTitle || family.title);
                li.style.cursor = 'pointer';
                list.appendChild(li);
            });

            if (originalTerm) {
                popup.style.display = 'block';
            } else if (currentItemId && currentItemId !== '0') {
                // انتخاب خودکار آیتم جاری در مرحله مقداردهی اولیه
                const match = Array.from(list.querySelectorAll('li[data-id]'))
                    .find(li => li.getAttribute('data-id') === String(currentItemId));
                if (match) match.click();
            }
        }
    );
}

function refreshSearchResults(familySelectorId, searchTerm) {
    searchFamilies(familySelectorId, searchTerm !== undefined ? searchTerm : _lastSearchTerm);
}

// ═══════════════════════════════════════════════════
//  renderFamilyTags
// ═══════════════════════════════════════════════════
function renderFamilyTags(container, familyId) {
    container.innerHTML = '';
    const token = String(Number(container.dataset.familyTagsToken || 0) + 1);
    container.dataset.familyTagsToken = token;
    if (!familyId || String(familyId) === '0') return;

    ajaxAuthCall('GET', `/Tag/GetByFamily?familyId=${encodeURIComponent(familyId)}`, null, function (items) {
        if (container.dataset.familyTagsToken !== token || !Array.isArray(items)) return;

        items.forEach(function (item, i) {
            const span = document.createElement('span');
            span.className = 'family-tag';
            span.textContent = tagWithGroup(item.tagTitle, item.groupTitle);
            span.style.backgroundColor = item.groupColor;
            span.style.animationDelay = `${i * 0.05}s`;
            span.title = span.textContent;
            container.appendChild(span);
        });
    });
}
