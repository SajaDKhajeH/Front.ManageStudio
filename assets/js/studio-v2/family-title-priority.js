/* Page-only override: calculate family title from the first visible section in AppConfig priority.
   Original family-selector.js loaded by Master Page remains untouched. */
window.saveNewFamily = function saveNewFamily(selectorId) {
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
        mobile: document.getElementById('nfMotherPhone_' + sid)?.value.trim() || '',
        birthDate: convertPersianToEnglishNumbers(document.getElementById('nfMotherBirth_' + sid)?.value.trim() || '')
    } : null;

    const father = settings.showFather ? {
        firstName: document.getElementById('nfFatherFirst_' + sid)?.value.trim() || '',
        lastName: document.getElementById('nfFatherLast_' + sid)?.value.trim() || '',
        mobile: document.getElementById('nfFatherPhone_' + sid)?.value.trim() || '',
        birthDate: convertPersianToEnglishNumbers(document.getElementById('nfFatherBirth_' + sid)?.value.trim() || '')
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
    const orderedKeys = (typeof AppConfig !== 'undefined' && typeof AppConfig.getOrderedActiveSections === 'function')
        ? AppConfig.getOrderedActiveSections().map(item => item.key)
        : ['child', 'mother', 'father'];
    const titlesBySection = { child: fullName(child), mother: fullName(mother), father: fullName(father) };
    const autoTitle = orderedKeys.map(key => titlesBySection[key]).find(Boolean)
        || fullName(child) || fullName(mother) || fullName(father) || 'مشتری جدید';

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
            birthDate: mother.birthDate,
            gender: 1
        } : null,

        father: father ? {
            firstName: father.firstName,
            lastName: father.lastName,
            mobile: father.mobile,
            birthDate: father.birthDate,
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
};
