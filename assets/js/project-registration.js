let projectTimes = [];
let currentTimeIndex = 0;
let participants = [];
let equipments = [];
let videos = [];
let albumInfo = null;


let nextClientId = 1;           // monotonic client-side id generator
let currentUserRole = '';
let projectId = '';
let scheduleId = '';
let prefillProjectTypeId = '';  // projectTypeId from query string for pre-selection


// caches for combo data (loaded once)
let cacheLocations = [];
let cacheHalls = [];
let cacheClipTypes = [];
let cacheEquipments = [];
let cacheUsersByRole = {};      // roleId -> [{id,title}]

let cacheAlbumDesigners = [];
let cacheAlbumSizes = [];
let cacheAlbumTypes = [];

let prefillDate = '';
let prefillTime = '';
let prefillDuration = null;
let prefillFamilyId = '';
let prefillLocationId = 0;
let prefillHallId = 0;
// Studio setting "lock schedule-linked time fields": true | false | null (not resolved — treated as locked, never as off).
let scheduleLockSetting = null;
// The appointment prefill (?scheduleId=) is verified from the API; only the first time created from it is appointment-derived.
let prefillScheduleLinked = false;
const SCHEDULE_LOCK_NOTE = 'این تایم به نوبت متصل است و اطلاعات زمانی آن طبق تنظیمات مجموعه قابل ویرایش نیست.';

// ===== مدیریت کلیدهای میانبر =====
document.addEventListener('DOMContentLoaded', async function () {
    showProgress();
    // current user role (from login cache managed by master page)
    try {
        const login = JSON.parse(getLocalStorage('login'));
        currentUserRole = login?.role || '';
    } catch (e) {
        currentUserRole = '';
    }

    // QueryString
    const params = new URLSearchParams(window.location.search);
    projectId = params.get('id') || '';
    const editMode = Boolean(projectId);
    const titleEl = document.getElementById('prPageHeading');
    const badgeEl = document.getElementById('prModeBadge');
    if (titleEl) titleEl.textContent = editMode ? 'ویرایش پروژه' : 'ثبت پروژه جدید';
    if (badgeEl) badgeEl.textContent = editMode ? 'حالت ویرایش' : 'پروژه جدید';
    scheduleId = params.get('scheduleId') || '';
    prefillDate = params.get('date') || '';
    prefillTime = params.get('time') || '';
    prefillFamilyId = params.get('familyId') || null;
    prefillProjectTypeId = params.get('projectTypeId') || '';


    initializeShortcuts();
    initializeSelect2();
    await loadInitialDataAsync();

    setupFamilySelector('project_family', projectId ? null : prefillFamilyId, function () { /* onFamilyChanged */ });

    if (projectId) {
        // Edit mode
        await loadProjectAsync();
        await loadFinancialsAsync();
        await loadSmsAsync();
        loadLogsAsync();

        $('#div-step-3').removeClass('d-none');
        $('#div-step-4').removeClass('d-none');
        $('#save-project-alert-step-3').addClass('d-none');
        $('#save-project-alert-step-4').addClass('d-none');
    } else {
        // New project: start with one empty time, prefilled from QueryString

        if (scheduleId) {
            await loadFinancialsAsync();
            await loadScheduleInfoForPrefillProjectTimeAsync(scheduleId);
        }
        addNewProjectTime();
    }
    applyRoleBasedVisibility();
    wireLogModal();
    setupChecklistModal();
    hideProgress();
    document.dispatchEvent(new CustomEvent('project-form:ready'));
});

// ===== داده پیش‌فرض (بعداً از API جایگزین می‌شه) =====

function initializeShortcuts() {
    document.addEventListener('keydown', function (e) {
        // Alt + S: ذخیره
        if (e.altKey && e.key === 's') {
            e.preventDefault();
            saveProject();
        }
        // Alt + T: افزودن تایم
        else if (e.altKey && e.key === 't') {
            e.preventDefault();
            addNewProjectTime();
        }
        // Alt + E: افزودن تجهیزات
        else if (e.altKey && e.key === 'e') {
            e.preventDefault();
            //openEquipmentModal();//برای اینکه مشخص نیست برای کدوم تایم میخاد ثبت کنه کامنت کردم
        }
        // Alt + V: افزودن فیلم
        else if (e.altKey && e.key === 'v') {
            e.preventDefault();
            //openVideoModal();
        }
        // Esc: بستن راهنما
        else if (e.key === 'Escape') {
            closeShortcutGuide();
        }
    });
}

function toggleShortcutGuide() {
    const guide = document.getElementById('shortcutGuide');
    guide.style.display = guide.style.display === 'none' ? 'block' : 'none';
}

function closeShortcutGuide() {
    document.getElementById('shortcutGuide').style.display = 'none';
}

// ===== Select2 برای multi-select =====
function initializeSelect2() {
    // destroy قبل از init
    $('#projectTypeSelect, #teamMembersSelect').each(function () {
        if ($(this).hasClass("select2-hidden-accessible")) {
            $(this).select2('destroy');
        }
    });

    // Multi-select fields
    $('#projectTypeSelect').select2({
        placeholder: "نوع پروژه را انتخاب کنید",
        allowClear: true,
        dir: "rtl",
        language: "fa",
        multiple: true,
        closeOnSelect: false,
        width: '100%'
    });

    $('#teamMembersSelect').select2({
        placeholder: "اعضای تیم را انتخاب کنید",
        allowClear: true,
        dir: "rtl",
        language: "fa",
        multiple: true,
        closeOnSelect: false,
        width: '100%'
    });
}

function getLastProjectCode() {
    if (projectId) return; // only for new projects
    ajaxGet('/Project/GetLastProjectCode', function (res) {
        const code = res?.data ?? res;
        const el = document.getElementById('project_code');
        if (el && code) {
            el.value = code;
            document.dispatchEvent(new CustomEvent('project-form:autofill'));
        }
    });
}

// ===== شمارنده کاراکتر =====
function updateCharCounter(textareaId, counterId) {
    const textarea = document.getElementById(textareaId);
    const counter = document.getElementById(counterId);
    counter.textContent = textarea.value.length;
}

// ===== مدیریت تایم‌های پروژه =====
function addNewProjectTime() {
    const clientId = 't_' + (nextClientId++);
    const timeId = `time_${Date.now()}`;
    const time = {
        clientId,
        id: null,
        // For new projects: prefer a QueryString date/time, otherwise default to today.
        date: prefillDate || getTodayShamsi(),
        time: prefillTime || '',
        locationId: prefillLocationId || '',
        hallId: prefillHallId || '',
        duration: prefillDuration,
        scheduleLinked: prefillScheduleLinked, // only the time built from the verified appointment prefill
        scheduleLinkId: prefillScheduleLinked ? Number(scheduleId) : null,
        description: '',
        team: [],          // [{beneficiary:{id,title}, role:{id,title}, fee, desc}]
        equipments: [],     // [{equipment:{id,title}, cost, desc}]
        photos: [],        // [{code, desc, worker, file/needUpload}]
        videos: [],        // [{code, desc, worker, clipType}]
        albums: []
    };

    prefillDate = '';
    prefillTime = '';
    prefillDuration = null;
    prefillScheduleLinked = false;
    projectTimes.push(time);
    renderProjectTime(time);
    updateTimeSummary();
    document.getElementById('emptyTimesState').style.display = 'none';
    setTimeout(() => {
        // Do not focus the date input automatically (especially on mobile).
        if (time.locationId) {
            const hallId = time.hallId;//must before onLocationChanged
            document.getElementById(`time_location_${clientId}`).value = time.locationId;
            onLocationChanged(clientId);
            if (hallId) {
                document.getElementById(`time_hall_${clientId}`).value = hallId;
            }
        }
    }, 100);
}
function renderProjectTime(timeData, expanded = true) {
    const container = document.getElementById('projectTimesContainer');
    const index = projectTimes.indexOf(timeData);
    const cid = timeData.clientId;
    const timeCard = document.createElement('div');
    timeCard.className = 'project-time-card';
    timeCard.id = `timeCard_${cid}`;
    timeCard.innerHTML = `
        <div class="time-card-header">
            <div class="time-card-number">
                <i class="fas fa-calendar-check"></i>
                <span>تایم ${index + 1}</span>
            </div>
            <div class="time-card-info" id="timeHeaderInfo_${cid}">
                <span class="text-muted">اطلاعات تکمیل نشده</span>
            </div>
            <div class="time-card-actions">
                <button type="button" class="btn btn-sm btn-icon btn-light" 
                        onclick="toggleMainTimeCard('${cid}')"
                        id="mainToggle_${cid}"
                        aria-controls="mainBody_${cid}"
                        aria-expanded="true"
                        title="بستن/باز کردن">
                    <i class="fas fa-chevron-down"></i>
                </button>
                <button type="button" class="btn btn-sm btn-icon btn-danger" 
                        onclick="removeProjectTime('${cid}',${index})"
                        title="حذف تایم">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
        
        <div class="time-card-body" id="mainBody_${cid}">
            <!-- اطلاعات پایه -->
            <div class="time-basic-info">
                <div class="row g-3">
                    <div class="col-md-2">
                        <label class="form-label required">تاریخ</label>
                        <input class="form-control datepicker selectedDateWithoutInitialValue"
                               id="time_date_${cid}"
                               placeholder="۱۴۰۵/۰۴/۰۳"
                               onchange="onTimeFieldChanged('${cid}')" />
                    </div>
                    <div class="col-md-2">
                        <label class="form-label required">ساعت</label>
                        <input type="text" class="form-control time-input" 
                               id="time_time_${cid}" value="${escapeAttr(timeData.time)}"
                               placeholder="16:30"
                               maxlength="5"
                               oninput="formatTimeInput(this)"
                               onchange="onTimeFieldChanged('${cid}')" />
                    </div>
                    <div class="col-md-3">
                        <label class="form-label required">لوکیشن</label>
                        <select class="form-select location-select" 
                                id="time_location_${cid}" data-quick-add="location"
                                onchange="onLocationChanged('${cid}')">
                            <option value="">انتخاب کنید...</option>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label required">نام سالن</label>
                        <select class="form-select hall-select" 
                                id="time_hall_${cid}" data-quick-add="hall" data-quick-add-parent="time_location_${cid}"
                                onchange="onHallChanged('${cid}')">
                            <option value="">انتخاب کنید...</option>
                        </select>
                    </div>
                    <div class="col-md-2">
                        <label class="form-label">مدت زمان (دقیقه)</label>
                        <input type="number" class="form-control"
                               id="time_duration_${cid}"
                               min="0"
                               placeholder="۰"
                               value="${timeData.duration ?? ''}"
                               oninput="updateTimeData('${cid}', 'duration', this.value); updateTimeSummary()" />
                    </div>
                </div>
                <div class="time-lock-note" id="timeLockNote_${cid}" role="note" hidden><i class="fas fa-lock"></i><span></span></div>
            </div>
            
            <!-- بخش‌های تکمیلی -->
            <div class="time-sections-wrapper mt-4">
                
                <!-- بخش تیم اجرایی -->
                ${renderCollapsibleSection(cid, 'staffsActive', cid, 'team', 'تیم اجرایی', 'users', `
                    <div class="team-inline-form" id="teamForm_${cid}">
                        <div class="team-columns-wrapper">
                            ${teamColumnsOf(timeData).map(role => `
                                <div class="team-role-column">
                                    <div class="team-role-header">
                                        <i class="fas fa-${getRoleIcon(role)}"></i>
                                        ${escapeHtml(getRoleTitle(role))}
                                    </div>
                                    <div class="team-members-container team-members-${cid}" id="team${role}_${cid}"></div>
                                    ${KeptRoleInfo.some(x => x.key === role) ? '<small class="badge-inactive">این نقش فعال نیست؛ افزودن فرد جدید ممکن نیست.</small>' : `<select class="form-select form-select-sm team-member-select" 
                                            data-role="${role}" 
                                            data-time-id="${cid}"
                                            disabled>
                                        <option value="">انتخاب کنید...</option>
                                    </select>`}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `)}

                <!-- بخش عکس‌ها -->
                ${renderCollapsibleSection(cid, 'photosActive', cid, 'photo', 'عکس‌ها', 'image', `
                    <div class="photo-inline-form" id="photoForm_${cid}">
                        <div class="pr-fields">
                            <div class="pr-field">
                                <label class="form-label" for="photoDesigner_${cid}">طراح</label>
                                <select class="form-select" id="photoDesigner_${cid}" disabled>
                                    <option value="">انتخاب طراح...</option>
                                </select>
                            </div>
                            <div class="pr-field">
                                <label class="form-label" for="photoDeliveryDate_${cid}">تاریخ تحویل</label>
                                <input class="form-control datepicker selectedDateWithoutInitialValue"
                                       id="photoDeliveryDate_${cid}"
                                       placeholder="۱۴۰۵/۰۴/۰۳" />
                            </div>
                            <div class="pr-field">
                                <label class="form-label" for="photoSelectedCount_${cid}">تعداد عکس انتخابی</label>
                                <input type="number" min="0" inputmode="numeric" placeholder="0" oninput="updateTimeSummary()" class="form-control" id="photoSelectedCount_${cid}" disabled>
                            </div>
                            <div class="pr-field">
                                <label class="form-label" for="photoThemeCount_${cid}">تعداد تم</label>
                                <input type="number" min="0" inputmode="numeric" placeholder="0" oninput="updateTimeSummary()" class="form-control" id="photoThemeCount_${cid}" disabled>
                            </div>
                            <div class="pr-field">
                                <label class="form-label" for="photoShootCount_${cid}">تعداد شات</label>
                                <input type="number" min="0" inputmode="numeric" placeholder="0" oninput="updateTimeSummary()" class="form-control" id="photoShootCount_${cid}" disabled>
                            </div>
                        </div>
                        <div class="pr-codes">
                            <div class="pr-codes-head">
                                <label class="form-label" for="photoCodesInput_${cid}">کد عکس‌ها</label>
                                <div class="photo-codes-toolbar" id="photoCodesToolbar_${cid}">
                                    <span class="photo-codes-count" role="status" aria-live="polite" aria-atomic="true">
                                        تعداد کدها: <strong id="photoCodesCount_${cid}">۰</strong>
                                    </span>
                                    <button type="button" class="photo-codes-clear" id="photoCodesClear_${cid}"
                                            onclick="clearAllPhotoTags('${cid}')" disabled>
                                        <i class="fas fa-trash-alt" aria-hidden="true"></i> حذف همه کدها
                                    </button>
                                </div>
                            </div>
                            <div class="pr-codes-entry">
                                <input type="text" class="form-control" id="photoCodesInput_${cid}" placeholder="کد را بنویسید و Enter بزنید" disabled>
                                <input type="file" class="d-none" id="folderPicker_${cid}" onchange="onFolderPickerChange('${cid}', event)" webkitdirectory multiple>
                                <button onclick="btnMultiPhotoAdd('${cid}')" type="button" class="btn btn-light-primary" title="کد عکس‌ها از نام فایل‌های یک پوشه خوانده می‌شود" disabled>
                                    <i class="fas fa-folder-open" aria-hidden="true"></i> از پوشه
                                </button>
                            </div>
                            <div class="photo-tags-container" id="photoTags_${cid}"></div>
                        </div>
                        <div class="pr-photo-extra">
                            <div class="pr-field">
                                <label class="form-label" for="photoDesignerNote_${cid}">توضیحات طراح</label>
                                <textarea class="form-control" id="photoDesignerNote_${cid}" rows="3" disabled></textarea>
                            </div>
                            <div class="pr-field">
                                <span class="form-label">برگه انتخاب عکس</span>
                                <input type="file" class="d-none" id="photoFileInput_${cid}" accept="image/*" disabled onchange="handlePhotoFileSelect('${cid}')">
                                <div class="photo-preview-container" id="photoPreview_${cid}">
                                    ${getPreviewContainer(cid)}
                                </div>
                            </div>
                        </div>
                    </div>
                `)}


                <!-- بخش فیلم‌ها -->
                ${renderCollapsibleSection(cid, 'videosActive', cid, 'video', 'فیلم‌ها', 'video', `
                    <div class="d-flex justify-content-end mb-3">
                        <button type="button" class="btn btn-sm btn-light-danger"
                                onclick="openVideoModal('${cid}')"
                                id="btnAddVideo_${cid}"
                                disabled>
                            <i class="fas fa-plus"></i> افزودن فیلم
                        </button>
                    </div>
                    <ul class="video-list" id="videoList_${cid}">
                        <li class="empty-hint">فیلمی ثبت نشده</li>
                    </ul>
                `)}

                <!-- بخش آلبوم -->
                ${renderCollapsibleSection(cid, 'albumActive', cid, 'album', 'اطلاعات آلبوم', 'book', `
                    <div class="album-inline-form" id="albumForm_${cid}">
                        <div class="pr-fields">
                            <div class="pr-field">
                                <label class="form-label" for="albumDesigner_${cid}">طراح آلبوم</label>
                                <select class="form-select" id="albumDesigner_${cid}" disabled>
                                    <option value="">انتخاب طراح...</option>
                                </select>
                            </div>
                            <div class="pr-field">
                                <label class="form-label" for="albumSize_${cid}">سایز آلبوم</label>
                                <select class="form-select" id="albumSize_${cid}" data-quick-add="albumSize" disabled>
                                    <option value="">انتخاب سایز...</option>
                                </select>
                            </div>
                            <div class="pr-field">
                                <label class="form-label" for="albumType_${cid}">نوع آلبوم</label>
                                <select class="form-select" id="albumType_${cid}" data-quick-add="albumType" disabled>
                                    <option value="">انتخاب نوع...</option>
                                </select>
                            </div>
                            <div class="pr-field">
                                <label class="form-label" for="albumPageCount_${cid}">تعداد برگ</label>
                                <input type="number" min="0" inputmode="numeric" placeholder="0" oninput="updateTimeSummary()" class="form-control" id="albumPageCount_${cid}" disabled>
                            </div>
                            <div class="pr-field">
                                <label class="form-label" for="albumExtraPage_${cid}">برگ اضافی</label>
                                <input type="number" min="0" inputmode="numeric" placeholder="0" oninput="updateTimeSummary()" class="form-control" id="albumExtraPage_${cid}" disabled>
                            </div>
                            <div class="pr-field">
                                <label class="form-label" for="albumDeliveryDate_${cid}">تاریخ تحویل آلبوم</label>
                                <input class="form-control datepicker selectedDateWithoutInitialValue"
                                       id="albumDeliveryDate_${cid}"
                                       placeholder="۱۴۰۵/۰۴/۰۳" />
                            </div>
                        </div>
                        <div class="pr-field pr-note">
                            <label class="form-label" for="albumDesignerNote_${cid}">توضیحات طراح آلبوم</label>
                            <textarea class="form-control" id="albumDesignerNote_${cid}" rows="2" disabled></textarea>
                        </div>
                    </div>
                `)}

                <!-- بخش تجهیزات -->
                ${renderCollapsibleSection(cid, 'equipmentsActive', cid, 'equipment', 'تجهیزات استفاده شده', 'camera', `
                    <div class="d-flex justify-content-end mb-3">
                        <button type="button" class="btn btn-sm btn-light-warning"
                                onclick="openEquipmentModal('${cid}')"
                                id="btnAddEquipment_${cid}"
                                disabled>
                            <i class="fas fa-plus"></i> افزودن تجهیزات
                        </button>
                    </div>
                    <ul class="equipment-list" id="equipmentList_${cid}">
                        <li class="empty-hint">تجهیزاتی ثبت نشده</li>
                    </ul>
                `)}

            </div>
        </div>
    `;

    container.appendChild(timeCard);

    fillLocationSelect(cid);
    StudioQuickAdd.decorate(timeCard);
    if (!isScheduleLockedTime(timeData)) {
        initDatepicker(`#time_date_${cid}`);
        document.getElementById(`time_date_${cid}`).dataset.dpReady = '1';
    }
    initDatepicker(`#photoDeliveryDate_${cid}`);
    initDatepicker(`#albumDeliveryDate_${cid}`);
    $(`#time_date_${cid}`).val(timeData.date);
    fillPhotoInfo(timeData);
    fillAlbumInfo(timeData);

    initPhotoTagInput(timeData);
    initTeamForm(cid);
    setSwitchsState(timeData);
    applyTimeSectionVisibility(cid);
    renderVideos(cid);
    renderEquipments(cid);
    updateTimeHeader(cid);
    applyScheduleLock(cid);
    // Keep all controls initialized and their values intact before collapsing.
    setMainTimeCardExpanded(cid, expanded);
}

// ===== Lock of appointment-linked time fields (the server enforces the same rule) =====
function isScheduleLockedTime(t) {
    return !!(t && t.scheduleLinked) && scheduleLockSetting !== false;
}

function applyScheduleLock(cid) {
    const t = getTime(cid);
    if (!t) return;
    const locked = isScheduleLockedTime(t);
    const dateEl = document.getElementById(`time_date_${cid}`);
    ['date', 'time', 'duration'].forEach(name => {
        const el = document.getElementById(`time_${name}_${cid}`);
        if (el) el.readOnly = locked;
    });
    ['location', 'hall'].forEach(name => {
        const el = document.getElementById(`time_${name}_${cid}`);
        if (el) el.disabled = locked; // a disabled select still reports its value
    });
    if (dateEl) {
        dateEl.classList.toggle('datepicker', !locked);
        dateEl.classList.toggle('selectedDateWithoutInitialValue', !locked);
        if (!locked && !dateEl.dataset.dpReady) {
            initDatepicker(`#time_date_${cid}`);
            dateEl.dataset.dpReady = '1';
        }
    }
    const note = document.getElementById(`timeLockNote_${cid}`);
    if (note) {
        note.hidden = !locked;
        note.querySelector('span').textContent = SCHEDULE_LOCK_NOTE;
    }
    const remove = document.querySelector(`#timeCard_${cid} .time-card-actions .btn-danger`);
    if (remove) {
        remove.disabled = locked;
        remove.title = locked ? 'تایم متصل به نوبت طبق تنظیمات مجموعه قابل حذف نیست' : 'حذف تایم';
    }
    updateScheduleLockBanner();
}

function applyAllScheduleLocks() {
    projectTimes.forEach(t => applyScheduleLock(t.clientId));
    updateScheduleLockBanner();
}

// Setting unresolved: linked times stay locked and the user can retry; it is never treated as "off".
function updateScheduleLockBanner() {
    const container = document.getElementById('projectTimesContainer');
    if (!container) return;
    let banner = document.getElementById('scheduleLockBanner');
    const needed = scheduleLockSetting === null && projectTimes.some(t => t.scheduleLinked);
    if (!needed) {
        if (banner) banner.hidden = true;
        return;
    }
    if (!banner) {
        banner = document.createElement('div');
        banner.id = 'scheduleLockBanner';
        banner.className = 'time-lock-banner';
        banner.setAttribute('role', 'status');
        const text = document.createElement('span');
        text.textContent = 'تنظیمات قفل تایم‌های متصل به نوبت دریافت نشد؛ تا برقراری ارتباط، اطلاعات زمانی این تایم‌ها قفل می‌ماند.';
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'btn btn-sm btn-light';
        retry.textContent = 'تلاش مجدد';
        retry.addEventListener('click', () => refreshScheduleLockSetting());
        banner.append(text, retry);
        container.parentNode.insertBefore(banner, container);
    }
    banner.hidden = false;
}

async function refreshScheduleLockSetting() {
    const defaults = await getFormDefaultsAsync();
    scheduleLockSetting = defaults && typeof defaults.lockScheduleLinkedTimeFields === 'boolean'
        ? defaults.lockScheduleLinkedTimeFields : null;
    applyAllScheduleLocks();
    return scheduleLockSetting;
}

// Settings.aspx display preference: hidden sections stay in the DOM (they are filled and read as usual), so their data
// and active switch are saved unchanged.
let hiddenTimeSections = [];
function applyTimeSectionVisibility(cid) {
    for (const name of hiddenTimeSections) {
        const section = document.getElementById(`section_${name}_${cid}`);
        if (section) section.style.display = 'none';
    }
}

function setSwitchsState(timeData) {
    const cid = timeData.clientId;
    const timeId = cid; // stable UI id, independent of nullable database id
    setSwitchState(cid, 'staffsActive', timeId, 'team', timeData.staffsActive);
    setSwitchState(cid, 'photosActive', timeId, 'photo', timeData.photosActive);
    setSwitchState(cid, 'videosActive', timeId, 'video', timeData.videosActive);
    setSwitchState(cid, 'albumActive', timeId, 'album', timeData.albumActive);
    setSwitchState(cid, 'equipmentsActive', timeId, 'equipment', timeData.equipmentsActive);
}

function fillPhotoInfo(timeData) {
    const cid = timeData.clientId;
    fillPhotoDesignerSelect(cid);

    if (timeData.photos.length === 1) {
        const photo = timeData.photos[0];
        selectStoredPerson(document.getElementById(`photoDesigner_${cid}`), photo.designer);
        document.getElementById(`photoSelectedCount_${cid}`).value = photo.selectCount;
        document.getElementById(`photoThemeCount_${cid}`).value = photo.themeCount;
        document.getElementById(`photoShootCount_${cid}`).value = photo.shotCount;
        document.getElementById(`photoDeliveryDate_${cid}`).value = photo.deliveryDate || '';
        document.getElementById(`photoDesignerNote_${cid}`).value = photo.designerDescription;
    }
}

function btnMultiPhotoAdd(cid) {
    $(`#folderPicker_${cid}`).trigger('click');
}

function fillAlbumInfo(timeData) {
    const cid = timeData.clientId;
    fillAlbumSizeSelect(cid);
    fillAlbumTypeSelect(cid);
    fillAlbumDesignerSelect(cid);

    if (timeData.albums.length === 1) {
        const album = timeData.albums[0];
        selectStoredPerson(document.getElementById(`albumDesigner_${cid}`), album.designer);
        document.getElementById(`albumSize_${cid}`).value = album.size?.id;
        document.getElementById(`albumType_${cid}`).value = album.type?.id;
        document.getElementById(`albumPageCount_${cid}`).value = album.sheetCount;
        document.getElementById(`albumExtraPage_${cid}`).value = album.extraSheetCount;
        document.getElementById(`albumDeliveryDate_${cid}`).value = album.deliveryDate || '';
        document.getElementById(`albumDesignerNote_${cid}`).value = album.designerDescription;
    }
}

function setSwitchState(cid, fieldName, timeId, sectionName, checked) {
    toggleSectionEnabled(cid, fieldName, timeId, sectionName, checked);
}

// تابع کمکی برای رندر بخش‌های collapsible
function renderCollapsibleSection(cid, fieldName, timeId, sectionName, title, icon, content) {
    let active = false;
    const time = projectTimes.find(t => t.clientId == cid);
    if (time) {
        active = time[fieldName];
    }

    return `
        <div class="collapsible-section" id="section_${sectionName}_${timeId}">
            <div class="section-header">
                <div class="section-header-right">
                    <button type="button" class="btn-section-toggle" 
                            onclick="toggleSection('${timeId}', '${sectionName}')"
                            id="toggleBtn_${sectionName}_${timeId}"
                            aria-label="باز یا بسته کردن ${title}">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <div class="section-title" onclick="toggleSection('${timeId}', '${sectionName}')">
                        <i class="fas fa-${icon}"></i>
                        <span>${title}</span>
                    </div>
                </div>
                <div class="form-check form-switch form-check-custom">
                    <input class="form-check-input" type="checkbox" ${(active ? 'checked="checked"' : '')} 
                           id="switch_${sectionName}_${timeId}"
                           onchange="toggleSectionEnabled('${cid}','${fieldName}','${timeId}', '${sectionName}', this.checked)">
                    <label class="form-check-label text-muted" for="switch_${sectionName}_${timeId}">
                        ${active ? 'فعال' : 'غیرفعال'}
                    </label>
                </div>
            </div>
            <div class="section-body" id="body_${sectionName}_${timeId}" style="display:none;">
                ${content}
            </div>
        </div>
    `;
}

// توگل کل کارت تایم
function setMainTimeCardExpanded(timeId, expanded) {
    const body = document.getElementById(`mainBody_${timeId}`);
    const button = document.getElementById(`mainToggle_${timeId}`);
    if (!body || !button) return;

    body.style.display = expanded ? 'block' : 'none';
    button.setAttribute('aria-expanded', String(expanded));
    const icon = button.querySelector('i');
    if (icon) {
        icon.classList.toggle('fa-chevron-down', expanded);
        icon.classList.toggle('fa-chevron-left', !expanded);
    }
}

function toggleMainTimeCard(timeId) {
    const body = document.getElementById(`mainBody_${timeId}`);
    if (body) setMainTimeCardExpanded(timeId, body.style.display === 'none');
}

// توگل باز/بسته شدن بخش
function toggleSection(timeId, sectionName) {
    const body = document.getElementById(`body_${sectionName}_${timeId}`);
    const btn = document.querySelector(`#toggleBtn_${sectionName}_${timeId} i`);
    const isEnabled = document.getElementById(`switch_${sectionName}_${timeId}`).checked;

    if (!isEnabled) return; // اگر غیرفعال است، اجازه باز شدن ندهیم

    setSectionOpen(timeId, sectionName, body.style.display === 'none');
}

function setSectionOpen(timeId, sectionName, open) {
    const body = document.getElementById(`body_${sectionName}_${timeId}`);
    const button = document.getElementById(`toggleBtn_${sectionName}_${timeId}`);
    body.style.display = open ? 'block' : 'none';
    button.setAttribute('aria-expanded', String(open));
    const icon = button.querySelector('i');
    icon.classList.toggle('fa-chevron-down', open);
    icon.classList.toggle('fa-chevron-left', !open);
}

// فعال/غیرفعال کردن بخش
function toggleSectionEnabled(cid, fieldName, timeId, sectionName, isEnabled) {
    const body = document.getElementById(`body_${sectionName}_${timeId}`);
    const section = document.getElementById(`section_${sectionName}_${timeId}`);
    const toggleBtn = document.getElementById(`toggleBtn_${sectionName}_${timeId}`);

    if (isEnabled) {
        section.classList.add('section-enabled');
        toggleBtn.disabled = false;
        setSectionOpen(timeId, sectionName, true);
        // فعال کردن فیلدها
        body.querySelectorAll('input, select, textarea, button').forEach(el => el.disabled = false);
    } else {
        section.classList.remove('section-enabled');
        toggleBtn.disabled = true;
        setSectionOpen(timeId, sectionName, false);
        // غیرفعال کردن فیلدها
        body.querySelectorAll('input, select, textarea, button').forEach(el => el.disabled = true);
    }

    const switchLabel = section.querySelector(`label[for="switch_${sectionName}_${timeId}"]`);
    if (switchLabel) switchLabel.textContent = isEnabled ? 'فعال' : 'غیرفعال';

    updateTimeData(cid, fieldName, isEnabled)
    if (sectionName === 'photo') updatePhotoCodesToolbar(cid);
}

function getRoleIcon(role) {
    return findTeamRole(role)?.icon || 'user';
}

function getRoleTitle(role) {
    return findTeamRole(role)?.title || role;
}

function updateTimeSummary() {
    const bar = document.getElementById('projectTimesSummary');
    if (!bar) return;

    const items = [];

    let totalSelectedCount = 0;
    let totalThemeCount = 0;
    let totalShootCount = 0;
    let totalDuration = 0;

    let totalFinalDuration = 0;
    let totalClips = 0;
    let totalVideos = 0;

    let totalPageCount = 0;
    let totalExtraPage = 0;

    // تیم اجرایی — لیست نام‌ها بدون حذف تکرار
    const teamMap = {
        photographer: [],
        videographer: [],
        editor: [],
    };

    projectTimes.forEach(time => {
        const tid = time.clientId;

        totalDuration += parseFloat(time.duration) || 0;

        // ── عکس‌ها ──
        totalSelectedCount += parseFloat(document.getElementById(`photoSelectedCount_${tid}`)?.value) || 0;
        totalThemeCount += parseFloat(document.getElementById(`photoThemeCount_${tid}`)?.value) || 0;
        totalShootCount += parseFloat(document.getElementById(`photoShootCount_${tid}`)?.value) || 0;

        // ── فیلم‌ها ──
        if (time.videos?.length > 0) {
            totalVideos += time.videos.length;
            totalFinalDuration += time.videos.reduce((s, v) => s + (parseFloat(v.videoLength) || 0), 0);
            // Clip types are labels, not a confirmed numeric clipsCount field in this API.
        }

        // ── آلبوم ──
        totalPageCount += parseFloat(document.getElementById(`albumPageCount_${tid}`)?.value) || 0;
        totalExtraPage += parseFloat(document.getElementById(`albumExtraPage_${tid}`)?.value) || 0;

        // ── تیم اجرایی ── از badge‌های DOM
        Object.keys(teamMap).forEach(role => {
            const container = document.getElementById(`team${capitalizeFirst(role)}_${tid}`);
            if (!container) return;
            container.querySelectorAll('.team-member-badge').forEach(badge => {
                const name = badge.querySelector('span')?.textContent?.trim();
                if (name) teamMap[role].push(name);
            });
        });
    });

    if (totalDuration > 0) {
        items.push(`
            <div class="sum-group">
                <span class="sum-group-label"><i class="fas fa-clock"></i> مدت زمان</span>
                <span class="sum-item">${totalDuration} دقیقه</span>
            </div>`);
    }

    // ── بخش عکس‌ها ──
    const photoItems = [];
    if (totalSelectedCount > 0) photoItems.push(`<span class="sum-item"><i class="fas fa-images"></i> ${totalSelectedCount} عکس</span>`);
    if (totalThemeCount > 0) photoItems.push(`<span class="sum-item"><i class="fas fa-palette"></i> ${totalThemeCount} تم</span>`);
    if (totalShootCount > 0) photoItems.push(`<span class="sum-item"><i class="fas fa-crosshairs"></i> ${totalShootCount} شوت</span>`);

    if (photoItems.length > 0) {
        items.push(`
            <div class="sum-group">
                <span class="sum-group-label"><i class="fas fa-image"></i> عکس‌ها</span>
                ${photoItems.join('')}
            </div>
        `);
    }

    // ── بخش فیلم‌ها ──
    if (totalVideos > 0) {
        const videoItems = [];
        videoItems.push(`<span class="sum-item"><i class="fas fa-video"></i> ${totalVideos} فیلم</span>`);
        if (totalFinalDuration > 0) videoItems.push(`<span class="sum-item"><i class="fas fa-film"></i> ${totalFinalDuration} دقیقه نهایی</span>`);
        if (totalClips > 0) videoItems.push(`<span class="sum-item"><i class="fas fa-layer-group"></i> ${totalClips} کلیپ</span>`);

        items.push(`
            <div class="sum-group">
                <span class="sum-group-label"><i class="fas fa-video"></i> فیلم‌ها</span>
                ${videoItems.join('')}
            </div>
        `);
    }

    // ── بخش آلبوم ──
    const albumItems = [];
    if (totalPageCount > 0) albumItems.push(`<span class="sum-item"><i class="fas fa-book-open"></i> ${totalPageCount} برگ</span>`);
    if (totalExtraPage > 0) albumItems.push(`<span class="sum-item"><i class="fas fa-plus-square"></i> ${totalExtraPage} برگ اضافی</span>`);

    if (albumItems.length > 0) {
        items.push(`
            <div class="sum-group">
                <span class="sum-group-label"><i class="fas fa-book"></i> آلبوم</span>
                ${albumItems.join('')}
            </div>
        `);
    }

    // ── بخش تیم اجرایی ──
    const roleLabels = {
        photographer: { label: 'عکاس‌ها', icon: 'fa-camera' },
        videographer: { label: 'فیلمبردارها', icon: 'fa-video' },
        editor: { label: 'ادیتورها', icon: 'fa-magic' },
    };

    const teamItems = [];
    Object.keys(teamMap).forEach(role => {
        if (teamMap[role].length === 0) return;
        const members = teamMap[role].join(' - ');
        const { label, icon } = roleLabels[role];
        teamItems.push(`
            <span class="sum-item">
                <i class="fas ${icon}"></i> ${label}: ${members}
            </span>
        `);
    });

    if (teamItems.length > 0) {
        items.push(`
            <div class="sum-group">
                <span class="sum-group-label"><i class="fas fa-users"></i> تیم اجرایی</span>
                ${teamItems.join('')}
            </div>
        `);
    }

    // ── نمایش یا مخفی ──
    if (items.length > 0) {
        bar.innerHTML = `<div class="summary-inner">${items.join('<span class="sum-divider">|</span>')}</div>`;
        bar.style.display = 'block';
    } else {
        bar.style.display = 'none';
    }
}

// ===== به‌روزرسانی هدر تایم =====
function updateTimeHeader(cid) {
    const time = getTime(cid);
    if (!time) return;
    const dateEl = document.getElementById(`time_date_${cid}`);
    const clockEl = document.getElementById(`time_time_${cid}`);
    const locationEl = document.getElementById(`time_location_${cid}`);
    const hallEl = document.getElementById(`time_hall_${cid}`);
    const headerInfo = document.getElementById(`timeHeaderInfo_${cid}`);
    if (!headerInfo) return;
    const parts = [];
    if (dateEl?.value) parts.push('تاریخ: ' + dateEl.value);
    if (clockEl?.value) parts.push('ساعت: ' + clockEl.value);
    if (locationEl?.value) parts.push('لوکیشن: ' + locationEl.selectedOptions[0].text);
    if (hallEl?.value) parts.push('سالن: ' + hallEl.selectedOptions[0].text);
    headerInfo.textContent = parts.length ? parts.join(' • ') : 'اطلاعات تکمیل نشده';
}


function getTime(cid) { return projectTimes.find(t => t.clientId === cid); }

// Returns [[element, message], ...] for one time card, in page order.
function validateTimeFields(cid) {
    const field = name => document.getElementById(`time_${name}_${cid}`);
    const errors = [];
    const check = (el, invalid, message) => {
        if (!el) return;
        if (invalid) errors.push([el, message]);
        else ProjectForm.clearError(el);
    };
    const date = field('date'), time = field('time'), location = field('location'), hall = field('hall');
    check(date, !date?.value, 'تاریخ را انتخاب کنید');
    check(time, !time?.value || time.value.length !== 5, time?.value ? 'ساعت را کامل وارد کنید، مانند 16:30' : 'ساعت را وارد کنید');
    check(location, !location?.value, 'لوکیشن را انتخاب کنید');
    check(hall, !hall?.value, 'سالن را انتخاب کنید');
    return errors;
}


function toggleTimeCard(timeId) {
    const collapse = document.getElementById(`collapse_${timeId}`);
    const card = document.getElementById(`timeCard_${timeId}`);

    if (collapse.style.display === 'none') {
        collapse.style.display = 'block';
        card.classList.add('active');
    } else {
        collapse.style.display = 'none';
        card.classList.remove('active');
    }
}

function removeProjectTime(cid, index) {
    ProjectForm.confirmRemove(`تایم ${index + 1} و همه اطلاعات آن حذف شود؟`, () => {
        projectTimes = projectTimes.filter(t => t.clientId !== cid);
        document.getElementById(`timeCard_${cid}`).remove();

        // نمایش empty state در صورت خالی بودن
        if (projectTimes.length === 0) {
            document.getElementById('emptyTimesState').style.display = 'block';
        }

        // به‌روزرسانی شماره‌گذاری
        reindexTimes();
        updateTimeSummary();
    });
}

function reindexTimes() {
    projectTimes.forEach((time, idx) => {
        const card = document.getElementById(`timeCard_${time.clientId}`);
        const numberSpan = card.querySelector('.time-card-number span');
        numberSpan.textContent = `تایم ${idx + 1}`;
        time.index = idx;
    });
}

function updateTimeData(timeId, field, value) {
    const time = projectTimes.find(t => t.clientId == timeId);
    if (time) {
        time[field] = value;
    }
}



function openEquipmentModal(cid) {
    const modalHtml = `
        <div class="modal fade" id="equipmentModal" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">افزودن تجهیزات</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <label class="form-label required">نوع تجهیزات</label>
                            <select id="equipmentType_${cid}" data-quick-add="equipment" class="form-select">
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">هزینه (${typeof getCurrency === 'function' ? getCurrency() : ''})</label>
                            <input type="number" id="equipmentCost_${cid}" class="form-control" placeholder="۰" />
                        </div>
                        <div class="mb-3">
                            <label class="form-label">توضیحات</label>
                            <textarea id="equipmentDesc_${cid}" class="form-control" rows="2"></textarea>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-light" data-bs-dismiss="modal">انصراف</button>
                        <button type="button" class="btn btn-primary" onclick="addEquipment('${cid}')">افزودن</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    const existingModal = document.getElementById('equipmentModal');
    if (existingModal) existingModal.remove();

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    const modal = new bootstrap.Modal(document.getElementById('equipmentModal'));
    modal.show();

    fillEquipmentTypeSelect(cid);
    StudioQuickAdd.decorate(document.getElementById('equipmentModal'));
}

function addEquipment(cid) {
    const el = document.getElementById(`equipmentType_${cid}`);
    if (!el.value) {
        ProjectForm.fail([[el, 'نوع تجهیزات را انتخاب کنید']]);
        return;
    }

    const eq = { id: el.value, title: el.selectedOptions[0].text };
    const cost = document.getElementById(`equipmentCost_${cid}`).value || 0;
    const desc = document.getElementById(`equipmentDesc_${cid}`).value;



    const time = projectTimes.find(t => t.clientId === cid);
    if (!time) return;

    const equipment = {
        id: Date.now(),
        equipment: eq,
        cost: Number(cost),
        desc: desc
    };

    time.equipments.push(equipment);
    renderEquipments(cid);

    bootstrap.Modal.getInstance(document.getElementById('equipmentModal')).hide();
}

function renderEquipments(cid) {
    const time = projectTimes.find(t => t.clientId === cid);
    if (!time) return;

    const list = document.getElementById(`equipmentList_${cid}`);

    if (time.equipments.length === 0) {
        list.innerHTML = '<li class="empty-hint">تجهیزاتی ثبت نشده</li>';
        return;
    }

    list.innerHTML = '';
    time.equipments.forEach((eq, idx) => {
        const li = document.createElement('li');
        li.className = 'equipment-item';
        li.innerHTML = `
            <i class="fas fa-wrench equipment-icon"></i>
            <div class="equipment-content">
                <span class="equipment-name">${escapeHtml(eq.equipment.title)}</span>
                ${eq.desc ? `<span class="equipment-desc">${escapeHtml(eq.desc)}</span>` : ''}
            </div>
            <span class="equipment-price">${formatNumber(eq.cost)}</span>
            <button class="btn btn-sm btn-icon btn-light-danger" 
                    onclick="removeEquipment('${cid}', ${idx})"
                    title="حذف">
                <i class="fas fa-times"></i>
            </button>
        `;
        list.appendChild(li);
    });
}

function removeEquipment(cid, index) {
    const time = projectTimes.find(t => t.clientId === cid);
    const item = time?.equipments[index];
    if (!item) return;
    ProjectForm.confirmRemove(`«${item.equipment.title}» از تجهیزات این تایم حذف شود؟`, () => {
        time.equipments.splice(time.equipments.indexOf(item), 1);
        renderEquipments(cid);
    });
}

// ===== مدیریت عکس‌ها =====
let currentTimeIdForPhoto = null;

// ===== مدیریت فیلم‌ها =====
let currentTimeIdForVideo = null;

function openVideoModal(cid) {
    const modalHtml = `
        <div class="modal fade" id="videoModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">افزودن فیلم</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row g-3">
                            <div class="col-md-4">
                                <label class="form-label required">عنوان فیلم</label>
                                <input type="text" id="videoCode_${cid}" class="form-control" />
                            </div>
                            <div class="col-md-4">
                                <label class="form-label">تدوینگر</label>
                                <select id="videoEditor_${cid}" class="form-select">
                                </select>
                            </div>
                             <div class="col-md-4">
                                <label class="form-label">تاریخ تحویل فیلم</label>
                                <input class="form-control datepicker selectedDateWithoutInitialValue"
                                       id="videoDeliveryDate_${cid}"
                                       placeholder="۱۴۰۵/۰۴/۰۳" />
                            </div>
                            <div class="col-md-4">
                                <label class="form-label">مدت زمان فیلمبرداری (دقیقه)</label>
                                <input type="number" id="videoShootDuration_${cid}" class="form-control" placeholder="۰" />
                            </div>
                            <div class="col-md-4">
                                <label class="form-label">طول فیلم نهایی (دقیقه)</label>
                                <input type="number" id="videoFinalDuration_${cid}" class="form-control" placeholder="۰" />
                            </div>
                            <div class="col-md-4">
                                <label class="form-label">نوع کلیپ</label>
                                <select id="clipType_${cid}" data-quick-add="clipType" class="form-select select2">
                                </select>
                            </div>
                            <div class="col-12">
                                <label class="form-label">توضیحات</label>
                                <textarea id="videoNotes_${cid}" class="form-control" rows="2"></textarea>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-light" data-bs-dismiss="modal">انصراف</button>
                        <button type="button" class="btn btn-primary" onclick="addVideo('${cid}')">افزودن</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    const existingModal = document.getElementById('videoModal');
    if (existingModal) existingModal.remove();

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    const modal = new bootstrap.Modal(document.getElementById('videoModal'));
    modal.show();

    fillVideoEditorSelect(cid);
    fillClipTypeSelect(cid);
    StudioQuickAdd.decorate(document.getElementById('videoModal'));
    initDatepicker(`#videoDeliveryDate_${cid}`);

}
function addVideo(cid) {
    const elEditor = document.getElementById(`videoEditor_${cid}`);
    const ed = elEditor.value ? { id: elEditor.value, title: elEditor.selectedOptions[0].text } : null;

    const elClipType = document.getElementById(`clipType_${cid}`);
    const ct = elClipType.value ? { id: elClipType.value, title: elClipType.selectedOptions[0].text } : null;

    const code = document.getElementById(`videoCode_${cid}`).value;

    if (!code) {
        ProjectForm.fail([[document.getElementById(`videoCode_${cid}`), 'عنوان فیلم را وارد کنید']]);
        return;
    }

    if (!ed) {
        ProjectForm.fail([[elEditor, 'تدوینگر را انتخاب کنید']]);
        return;
    }

    const time = projectTimes.find(t => t.clientId === cid);
    if (!time) return;

    const video = {
        id: 0,
        title: code,
        editor: ed,
        clipType: ct,
        videoDuration: parseInt(document.getElementById(`videoShootDuration_${cid}`).value) || 0,
        videoLength: parseInt(document.getElementById(`videoFinalDuration_${cid}`).value) || 0,
        description: document.getElementById(`videoNotes_${cid}`).value,
        deliveryDate: document.getElementById(`videoDeliveryDate_${cid}`)?.value || ''
    };

    time.videos.push(video);
    renderVideos(cid);
    updateTimeSummary();

    bootstrap.Modal.getInstance(document.getElementById('videoModal')).hide();
}

function renderVideos(cid) {
    const time = projectTimes.find(t => t.clientId === cid);
    if (!time) return;

    const list = document.getElementById(`videoList_${cid}`);

    if (time.videos.length === 0) {
        list.innerHTML = '<li class="empty-hint">فیلمی ثبت نشده</li>';
        return;
    }

    list.innerHTML = '';
    time.videos.forEach((video, idx) => {
        const li = document.createElement('li');
        li.className = 'video-item';
        li.innerHTML = `
            <div class="video-info">
                <div class="video-icon">
                    <i class="fas fa-video"></i>
                </div>
                <div class="video-details">
                    <h6>${escapeHtml(video.title)}</h6>
                    <div class="video-meta">
                        ${video.editor?.title ? `<span><i class="fas fa-user"></i> ${escapeHtml(video.editor.title)}</span>` : ''}
                        ${video.videoLength ? `<span><i class="fas fa-clock"></i> ${video.videoLength} دقیقه</span>` : ''}
                        ${video.clipType?.title ? `<span><i class="fas fa-film"></i> ${escapeHtml(video.clipType?.title)} کلیپ</span>` : ''}
                        ${video.deliveryDate ? `<span><i class="fas fa-calendar-day"></i> تحویل: ${escapeHtml(video.deliveryDate)}</span>` : ''}
                    </div>
                </div>
            </div>
            <div class="video-actions">
                <button class="btn btn-sm btn-icon btn-light-danger" 
                        onclick="removeVideo('${cid}', ${idx})"
                        title="حذف">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        list.appendChild(li);
    });
}

function removeVideo(cid, index) {
    const time = projectTimes.find(t => t.clientId === cid);
    const item = time?.videos[index];
    if (!item) return;
    ProjectForm.confirmRemove(`فیلم «${item.title}» حذف شود؟`, () => {
        time.videos.splice(time.videos.indexOf(item), 1);
        renderVideos(cid);
        updateTimeSummary();
    });
}

// ===== مدیریت آلبوم =====
let currentTimeIdForAlbum = null;

// ===== محاسبات مالی =====
function calculateTotals() {
    //✅ بررسی وجود المان‌های نمایش قبل از ادامه
    const totalIncomeEl = document.getElementById('totalIncome');
    const totalExpenseEl = document.getElementById('totalExpense');
    const totalProfitEl = document.getElementById('totalProfit');

    if (!totalIncomeEl || !totalExpenseEl || !totalProfitEl) return;

    let totalIncome = 0;
    let totalExpense = 0;

    // درآمد از قرارداد
    const contractAmountEl = document.getElementById('project_totalAmount');
    const contractAmount = contractAmountEl ? (parseInt(contractAmountEl.value) || 0) : 0;
    totalIncome += contractAmount;

    // هزینه‌های تایم‌ها
    if (Array.isArray(projectTimes)) {
        projectTimes.forEach(time => {
            if (Array.isArray(time.participants)) {
                time.participants.forEach(p => {
                    totalExpense += p.fee || 0;
                });
            }

            if (Array.isArray(time.equipments)) {
                time.equipments.forEach(eq => {
                    totalExpense += eq.cost || 0;
                });
            }

            if (time.album) {
                totalExpense += time.album.cost || 0;
            }
        });
    }

    const profit = totalIncome - totalExpense;

    // نمایش نتایج
    totalIncomeEl.textContent = formatNumber(totalIncome);
    totalExpenseEl.textContent = formatNumber(totalExpense);
    totalProfitEl.textContent = formatNumber(profit);

    // رنگ سود/زیان
    if (profit >= 0) {
        totalProfitEl.classList.remove('text-danger');
        totalProfitEl.classList.add('text-success');
    } else {
        totalProfitEl.classList.remove('text-success');
        totalProfitEl.classList.add('text-danger');
    }
}


// ===== ذخیره پروژه =====
function saveProject() {
    const errors = [];
    const familyInput = document.getElementById('project_familyDisplay');
    const familyId = $(familyInput).attr('data-id');
    if (!familyId) errors.push([familyInput, 'مشتری را جستجو و انتخاب کنید']);

    const typeIds = ($('#projectTypeSelect').val() || []).map(Number);
    if (!typeIds.length) errors.push([document.getElementById('projectTypeSelect'), 'نوع خدمات را انتخاب کنید']);

    const codeEl = document.getElementById('project_code');
    const code = codeEl ? codeEl.value.trim() : '';
    if (!code) errors.push([codeEl, 'کد پروژه را وارد کنید']);

    if (projectTimes.length === 0) {
        errors.push([document.querySelector('#emptyTimesState button'), 'حداقل یک تایم برای پروژه ثبت کنید']);
    }

    projectTimes.forEach((time, i) => {
        const timeErrors = validateTimeFields(time.clientId);
        if (!timeErrors.length) return;
        // Reveal invalid fields if the saved time card was collapsed.
        setMainTimeCardExpanded(time.clientId, true);
        timeErrors.forEach(([el, message]) => errors.push([el, `تایم ${i + 1}: ${message}`]));
    });

    if (errors.length) {
        ProjectForm.fail(errors);
        return;
    }


    const payload = buildPayload(typeIds, Number(familyId), code);

    const isUpdate = !!projectId;
    const method = isUpdate ? 'PUT' : 'POST';
    const route = isUpdate ? '/Project/Update' : '/Project/Create';


    setSaveButton(true);
    ajaxAuthCall(method, route, payload, async function (res) {
        setSaveButton(false);
        if (res && res.success) {
            const newProjectId = isUpdate ? projectId : res.data;
            if (!isUpdate) {
                // store the new id so subsequent uploads work
                projectId = String(newProjectId);
                // assign server time ids are unknown; uploads already happened inline for new files
                // (for a brand-new project, files are uploaded after first save below)
            }
            showNotification('success', 'پروژه با موفقیت ذخیره شد');
            document.dispatchEvent(new CustomEvent('project-form:saved'));
            if (isUpdate) {
                await loadProjectAsync();
                await loadFinancialsAsync();
                document.dispatchEvent(new CustomEvent('project-form:ready'));
            } else {
                // reload as edit mode
                setTimeout(() => { window.ProjectDraft?.allowLeave(); window.location.href = `AddEditProject.aspx?id=${projectId}`; }, 800);
            }
        } else {
            showNotification('error', (res && res.message) || 'خطا در ذخیره پروژه');
            // Rejected by the lock rule: re-read the setting; the unsaved edits stay in the form.
            if (res && /تنظیمات مجموعه|تنظیمات قفل/.test(res.message || '')) refreshScheduleLockSetting();
        }
    }, function (err) {
        showNotification('error', 'خطا در ذخیره پروژه');
        setSaveButton(false);
    });

}

function setSaveButton(loading) {
    document.querySelectorAll('button[onclick*="saveProject"]').forEach(btn => {
        btn.disabled = loading;
        if (loading) {
            btn.dataset.originalHtml = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> در حال ذخیره...';
        } else if (btn.dataset.originalHtml) {
            btn.innerHTML = btn.dataset.originalHtml;
        }
    });
}






function buildPayload(typeIds, familyId, code) {
    // dates come from the first time as project start/end (project keeps start date).

    for (var i = 0; i < projectTimes.length; i++) {

        setPhotoFormData(projectTimes[i]);
        setAlbumFormData(projectTimes[i]);
        setTeamFormData(projectTimes[i]);

        const cid = projectTimes[i].clientId;
        const elLocation = document.getElementById(`time_location_${cid}`);
        const locationId = elLocation.value;

        const elHall = document.getElementById(`time_hall_${cid}`);
        const hallId = elHall.value;

        projectTimes[i].date = document.getElementById(`time_date_${cid}`).value;
        projectTimes[i].time = document.getElementById(`time_time_${cid}`).value;
        projectTimes[i].duration = document.getElementById(`time_duration_${cid}`).value;
        projectTimes[i].locationId = locationId ? Number(locationId) : null;
        projectTimes[i].hallId = hallId ? Number(hallId) : null;

    }

    return {
        id: projectId ? Number(projectId) : 0,
        projectCode: code,
        projectTypeIds: typeIds,
        familyId,
        projectTitle: $('#project_familyDisplay').attr('data-family-title') || '',
        description: $('#ProjectDescription').val(),
        scheduleId: scheduleId || null,
        isForce: $('#urgentCheckbox').is(':checked'),
        projectTimes: projectTimes.map(t => ({
            id: t.id,
            // Informational for the draft restore; the API ignores both and uses its persisted link.
            isScheduleLinked: !!t.scheduleLinked,
            scheduleId: t.scheduleLinkId || null,
            date: t.date,
            time: t.time,
            location: t.locationId ? { id: Number(t.locationId), title: '' } : null,
            hall: t.hallId ? { id: Number(t.hallId), title: '' } : null,
            duration: t.duration ? Number(t.duration) : null,
            staffsActive: t.staffsActive,
            team: t.team,
            removedTeamIds: t.removedTeamIds || [],
            equipmentsActive: t.equipmentsActive,
            equipments: t.equipmentsActive ? t.equipments.map(m => ({
                equipment: m.equipment, cost: Number(m.cost) || 0, desc: m.desc || ''
            })) : null,
            photosActive: t.photosActive,
            //.filter(p => !p.needUpload && p.fileId)
            photos: t.photosActive ? t.photos.map(p => ({
                id: p.id,
                codes: p.codes,
                designer: p.designer,
                selectCount: p.selectCount,
                themeCount: p.themeCount,
                shotCount: p.shotCount,
                designerDescription: p.designerDescription || '',
                deliveryDate: p.deliveryDate || '',
            })) : null,
            videosActive: t.videosActive,
            videos: t.videosActive ? t.videos.map(v => ({
                id: v.id,
                title: v.title,
                editor: v.editor,
                clipType: v.clipType,
                videoDuration: v.videoDuration,
                videoLength: v.videoLength,
                description: v.description,
                deliveryDate: v.deliveryDate || ''
            })) : null,
            albumActive: t.albumActive,
            albums: t.albums.map(f => ({
                id: f.id,
                designer: f.designer, size: f.size, type: f.type,
                sheetCount: f.sheetCount, extraSheetCount: f.extraSheetCount,
                designerDescription: f.designerDescription,
                deliveryDate: f.deliveryDate || ''
            }))
        }))
    };
}





function showNotification(type, message) {
    // استفاده از Toastr یا SweetAlert
    // در اینجا از alert ساده استفاده می‌کنیم

    if (typeof toastr !== 'undefined') {
        toastr[type](message);
    } else {
        alert(message);
    }
}

// ===== فرمت عدد =====
function formatNumber(num) {
    return new Intl.NumberFormat('fa-IR').format(num);
}

// ===== Utility Functions =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// به‌روزرسانی محاسبات با تاخیر
const debouncedCalculate = debounce(calculateTotals, 500);

// رویداد تغییر مبالغ
document.addEventListener('input', function (e) {
    if (e.target.matches('[id^="project_"]') ||
        e.target.matches('[id^="time_"]')) {
        debouncedCalculate();
    }
});

function initPhotoTagInput(timeData) {
    const cid = timeData.clientId;
    const input = document.getElementById(`photoCodesInput_${cid}`);
    const tagsContainer = document.getElementById(`photoTags_${cid}`);

    if (!input) return;

    const initialCodes = (timeData.photos?.length ?? 0) === 1 ? timeData.photos[0].codes : [];
    let tags = Array.isArray(initialCodes) ? initialCodes.slice() : (typeof initialCodes === 'string' ? initialCodes.split(',').map(x => x.trim()).filter(Boolean) : []);

    const addTypedCode = () => {
        const val = input.value.trim();
        if (!val) return;
        if (tags.includes(val)) {
            showNotification('warning', 'این کد عکس قبلاً انتخاب شده است');
            return;
        }
        tags.push(val);
        input.value = '';
        renderTags(cid, tags);
    };
    input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            addTypedCode();
        }
    });
    input.addEventListener('blur', addTypedCode);

    window[`photoTags_${cid}`] = tags;

    renderTags(cid, tags);
}

function onFolderPickerChange(cid, changeEvent) {
    const files = (changeEvent && changeEvent.target && changeEvent.target.files) || (document.getElementById(`folderPicker_${cid}`)?.files) || [];
    let tags = window[`photoTags_${cid}`];

    for (const file of files) {
        // Only process images
        if (file.type.startsWith("image/")) {
            const val = file.name.replace(/\.[^/.]+$/, "");
            if (val) {
                if (tags.includes(val)) {
                    showNotification('warning', 'این کد عکس قبلاً انتخاب شده است');
                } else {
                    tags.push(val);
                    renderTags(cid, tags);
                }
            }
        }
    }
}
function renderTags(cid, tags) {
    const tagsContainer = document.getElementById(`photoTags_${cid}`);
    if (!tagsContainer) return;
    tagsContainer.innerHTML = '';
    tags.forEach((tag, index) => {
        const span = document.createElement('span');
        span.className = 'photo-tag';
        span.innerHTML = `${escapeHtml(tag)} <button type="button" class="remove-tag" onclick="removePhotoTag('${cid}', ${index})" aria-label="حذف کد عکس ${escapeAttr(tag)}">×</button>`;
        tagsContainer.appendChild(span);
    });
    updatePhotoCodesToolbar(cid);
}

function updatePhotoCodesToolbar(cid) {
    const tags = window[`photoTags_${cid}`];
    const count = document.getElementById(`photoCodesCount_${cid}`);
    const clearButton = document.getElementById(`photoCodesClear_${cid}`);
    const input = document.getElementById(`photoCodesInput_${cid}`);
    const total = Array.isArray(tags) ? tags.length : 0;
    if (count) count.textContent = total.toLocaleString('fa-IR');
    if (clearButton) clearButton.disabled = total === 0 || !input || input.disabled;
}

function clearAllPhotoTags(cid) {
    const tags = window[`photoTags_${cid}`];
    const input = document.getElementById(`photoCodesInput_${cid}`);
    if (!Array.isArray(tags) || !tags.length || !input || input.disabled) return;
    if (!window.confirm(`آیا از حذف همه ${tags.length.toLocaleString('fa-IR')} کد عکس این تایم اطمینان دارید؟`)) return;

    // Keep the original array reference used by manual entry and the save payload.
    tags.length = 0;
    const folderPicker = document.getElementById(`folderPicker_${cid}`);
    if (folderPicker) folderPicker.value = '';
    renderTags(cid, tags);
}

function removePhotoTag(timeId, index) {
    const tags = window[`photoTags_${timeId}`];
    if (tags) {
        tags.splice(index, 1);
        renderTags(timeId, tags);
    }
}

function setPhotoFormData(time) {
    const cid = time.clientId;
    const el = document.getElementById(`photoDesigner_${cid}`);

    const designerId = el?.value;
    const selectCount = document.getElementById(`photoSelectedCount_${cid}`)?.value;
    const themeCount = document.getElementById(`photoThemeCount_${cid}`)?.value;
    const shotCount = document.getElementById(`photoShootCount_${cid}`)?.value;

    const existingPhotoId = time.photos && time.photos[0] ? time.photos[0].id : undefined;
    time.photos = [];
    time.photos.push({
        ...(existingPhotoId != null ? { id: existingPhotoId } : {}),
        designer: designerId ? { id: Number(designerId), title: el.selectedOptions[0].text } : null,
        selectCount: selectCount ? Number(selectCount) : null,
        themeCount: themeCount ? Number(themeCount) : null,
        shotCount: shotCount ? Number(shotCount) : null,
        designerDescription: document.getElementById(`photoDesignerNote_${cid}`)?.value,
        deliveryDate: document.getElementById(`photoDeliveryDate_${cid}`)?.value || '',
        codes: window[`photoTags_${cid}`]
    });
}

function setTeamFormData(time) {
    const cid = time.clientId;
    const wrapper = document.getElementById(`teamForm_${cid}`);
    if (!wrapper) return;
    const selectedMembers = [...wrapper.querySelectorAll(`.team-members-${cid} .team-member-badge`)]
        .map(badge => {
            const container = badge.closest(`.team-members-${cid}`);
            const feeInput = badge.querySelector('.fee-input');
            const role = findTeamRole(badge.dataset.role);
            return {
                id: Number(badge.dataset.id),
                role: { id: role?.roleId, title: role?.title },
                beneficiary: { id: Number(badge.dataset.memberId), title: badge.querySelector('.badge-name').textContent.trim() },
                // Without the right to see fees nothing is sent, and the server keeps what is stored.
                fee: feeInput ? Number(feeInput.value || 0) : null,
                noPay: feeInput ? !!badge.querySelector('.no-pay-input').checked : null,
            };
        });
    // Rows without a column (hidden or switched-off role) are sent back as they were loaded.
    time.team = selectedMembers.concat(time.teamWithoutColumn || []);
}

function setAlbumFormData(time) {
    const timeId = time.clientId;
    const el = document.getElementById(`albumDesigner_${timeId}`);

    const designerId = el?.value;
    const sizeId = document.getElementById(`albumSize_${timeId}`)?.value;
    const typeId = document.getElementById(`albumType_${timeId}`)?.value;
    const sheetCount = document.getElementById(`albumPageCount_${timeId}`)?.value;
    const extraSheetCount = document.getElementById(`albumExtraPage_${timeId}`)?.value;

    const existingAlbumId = time.albums && time.albums[0] ? time.albums[0].id : undefined;
    time.albums = [];
    time.albums.push({
        ...(existingAlbumId != null ? { id: existingAlbumId } : {}),
        designer: designerId ? { id: Number(designerId), title: el.selectedOptions[0].text } : null,
        size: sizeId ? { id: Number(sizeId), title: '' } : null,
        type: typeId ? { id: Number(typeId), title: '' } : null,
        sheetCount: sheetCount ? Number(sheetCount) : null,
        extraSheetCount: extraSheetCount ? Number(extraSheetCount) : null,
        designerDescription: document.getElementById(`albumDesignerNote_${timeId}`)?.value,
        deliveryDate: document.getElementById(`albumDeliveryDate_${timeId}`)?.value || ''
    });
}

// دیتای پیش‌فرض برای تیم (بعداً از API می‌آید)
// const teamMembers = [
//     { id: 1, name: 'علی احمدی', roles: ['photographer', 'videographer'] },
//     { id: 2, name: 'سارا رضایی', roles: ['photographer', 'drone'] },
//     { id: 3, name: 'محمد کریمی', roles: ['videographer', 'crane'] },
//     { id: 4, name: 'فاطمه نوری', roles: ['secretary'] },
//     { id: 5, name: 'رضا محمدی', roles: ['drone', 'crane'] },
//     { id: 6, name: 'مینا حسینی', roles: ['photographer', 'secretary'] },
//     { id: 7, name: 'امیر تقی‌پور', roles: ['videographer'] },
//     { id: 8, name: 'نازنین صادقی', roles: ['crane', 'drone'] }
// ];

// مقداردهی اولیه فرم تیم اجرایی
function initTeamForm(cid) {

    const selects = document.querySelectorAll(`[data-time-id="${cid}"].team-member-select`);
    selects.forEach(select => {
        const role = select.getAttribute('data-role');
        // پاک کردن و بازسازی options
        select.innerHTML = '<option value="">انتخاب کنید...</option>';

        // فیلتر کردن افراد براساس نقش

        const filteredMembers = cacheUsersByRole[role] || [];

        filteredMembers.forEach(member => {
            const option = document.createElement('option');
            option.value = member.id;
            option.textContent = member.title;
            select.appendChild(option);
        });

        // رویداد تغییر
        select.addEventListener('change', function () {
            if (this.value) {
                addTeamMember(0, cid, role, this.value, 0);
                this.value = ''; // ریست کردن select
            }
        });
    });

    const time = projectTimes.find(t => t.clientId == cid);
    time.teamWithoutColumn = [];
    for (var i = 0; i < time.team.length; i++) {
        const staff = time.team[i];
        const role = TeamRoleInfo.concat(KeptRoleInfo).find(x => x.roleId == staff.role?.id)?.key;
        if (!role || !document.getElementById(`team${capitalizeFirst(role)}_${cid}`)) {
            time.teamWithoutColumn.push(staff);
            continue;
        }
        addTeamMember(staff.id, cid, role, staff.beneficiary.id, staff.fee, staff.beneficiary.title, staff.noPay);
    }
    showTeamWithoutColumnNote(cid, time.teamWithoutColumn);
}

// The kept rows are named, so nobody thinks they were lost.
function showTeamWithoutColumnNote(cid, rows) {
    const wrapper = document.getElementById(`teamForm_${cid}`);
    if (!wrapper || !rows.length) return;
    const note = document.createElement('p');
    note.className = 'team-kept-note';
    note.textContent = 'این افراد در نقشی ثبت شده‌اند که ستون آن نمایش داده نمی‌شود و با ذخیره پروژه حفظ می‌شوند: '
        + rows.map(x => x.beneficiary?.title).filter(Boolean).join('، ');
    wrapper.append(note);
}

// اضافه کردن عضو تیم
// storedTitle: name of a saved member. Someone who is no longer selectable (deactivated, role taken away) is still shown.
function addTeamMember(id, cid, role, memberId, fee = 0, storedTitle = '', noPay = false) {

    const container = document.getElementById(`team${capitalizeFirst(role)}_${cid}`);
    const selectable = (cacheUsersByRole[role] || []).find(m => m.id == memberId);
    const member = selectable || (id ? { id: memberId, title: storedTitle || 'بدون نام' } : null);

    if (!member) return;

    const existingBadges = container.querySelectorAll('.team-member-badge');
    const exists = Array.from(existingBadges).some(badge =>
        badge.getAttribute('data-member-id') == memberId
    );

    if (exists) {
        showNotification('warning', 'این فرد قبلاً انتخاب شده است');
        return;
    }

    const badge = document.createElement('div');
    badge.className = 'team-member-badge';
    badge.setAttribute('data-member-id', memberId);
    badge.setAttribute('data-id', id);
    badge.setAttribute('data-role', role);
    if (!selectable) badge.classList.add('is-inactive');
    badge.innerHTML = `
        <div class="badge-top">
            <span class="badge-name" title="${escapeAttr(member.title)}">${escapeHtml(member.title)}</span>
            <button type="button" class="remove-team-member"
                    onclick="removeTeamMember('${cid}', '${role}', ${memberId})"
                    title="حذف">
                <i class="fas fa-times"></i>
            </button>
        </div>
        ${selectable ? '' : '<small class="badge-inactive">غیرفعال در این نقش</small>'}
        ${canSeeFees() ? `<div class="badge-fee">
            <input type="number"
                   class="fee-input"
                   data-member-id="${memberId}"
                   data-role="${role}"
                   placeholder="حق‌الزحمه"
                   aria-label="حق‌الزحمه ${escapeAttr(member.title)}"
                   min="0"
                   value="${Number(fee) || (noPay ? '' : 0)}"
                   ${noPay ? 'disabled' : ''}
                   onchange="updateTimeSummary()"
                   oninput="formatFeeInput(this)" />
        </div>
        <label class="badge-no-pay"><input type="checkbox" class="no-pay-input" ${noPay ? 'checked' : ''} onchange="onNoPayChanged(this)" />بدون دستمزد</label>` : ''}
    `;

    container.appendChild(badge);
    updateTimeSummary();
}

// The team's fees belong to Admin and Secretary; the API leaves them out for everybody else.
function canSeeFees() {
    return isAdmin(currentUserRole) || currentUserRole === 'Secretary';
}

// «بدون دستمزد»: zero on purpose. An empty or zero fee only means «as the pay rules say».
function onNoPayChanged(input) {
    const fee = input.closest('.team-member-badge').querySelector('.fee-input');
    fee.disabled = input.checked;
    if (input.checked) fee.value = '';
    updateTimeSummary();
}

function formatFeeInput(input) {
    // جلوگیری از عدد منفی
    if (input.value < 0) input.value = 0;
}

// حذف عضو تیم
function removeTeamMember(timeId, role, memberId) {
    const container = document.getElementById(`team${capitalizeFirst(role)}_${timeId}`);
    const badge = container.querySelector(`[data-member-id="${memberId}"]`);

    if (badge) {
        // The server removes only the saved rows named here.
        const savedId = Number(badge.dataset.id);
        const time = getTime(timeId);
        if (savedId && time) time.removedTeamIds = [...(time.removedTeamIds || []), savedId];
        badge.remove();
        updateTimeSummary();
    }
}

// تبدیل حرف اول به بزرگ
function capitalizeFirst(str) {
    return str;
    const map = {
        'photographer': 'Photographer',
        'videographer': 'Videographer',
        'drone': 'Drone',
        'secretary': 'Secretary',
        'crane': 'Crane'
    };
    return map[str] || str;
}

// دریافت داده‌های تیم اجرایی برای یک کارت تایم
function getTeamData(timeId) {
    const roles = ['photographer', 'videographer', 'drone', 'secretary', 'crane'];
    const teamData = {};

    roles.forEach(role => {
        const container = document.getElementById(`team${capitalizeFirst(role)}_${timeId}`);
        const badges = container.querySelectorAll('.team-member-badge');

        teamData[role] = Array.from(badges).map(badge =>
            parseInt(badge.getAttribute('data-member-id'))
        );
    });

    return teamData;
}

// تابع کمکی برای نمایش toast
function showToast(message, type = 'info') {
    // پیاده‌سازی toast notification
    console.log(`[${type}] ${message}`);
    // می‌تونی از کتابخانه‌های مثل toastr یا sweetalert2 استفاده کنی
}


/* Server-backed log/SMS rendering functions are defined later in this file. */

/* Log form submit is handled by wireLogModal() using the real /Project/CreateLog endpoint. */

/* Legacy sample REST /api/projects/... log code removed; real authenticated endpoints are retained below. */

/* Demo log and SMS rows intentionally removed; only server data should be displayed. */

function updateCustomerBalance(balance) {
    const balanceDisplay = document.getElementById('customerBalanceDisplay');
    const balanceAmount = document.getElementById('balanceAmount');

    if (balance > 0) {
        // اگر بدهی دارد
        balanceAmount.textContent = balance.toLocaleString('fa-IR', { maximumFractionDigits: 0 });
        balanceDisplay.classList.remove('d-none');
    } else {
        // تسویه شده - مخفی کن
        balanceDisplay.classList.add('d-none');
    }
}

// مثال استفاده:
// The balance must come from /Project/Get, never from mock data.
// مدیریت آپلود و نمایش عکس
function handlePhotoFileSelect(timeId) {
    const input = document.getElementById(`photoFileInput_${timeId}`);
    const file = input.files[0];

    if (!file) return;

    // بررسی نوع فایل
    if (!file.type.startsWith('image/')) {
        Swal.fire({
            icon: 'error',
            title: 'خطا',
            text: 'لطفاً فقط فایل تصویری انتخاب کنید',
            confirmButtonText: 'متوجه شدم'
        });
        input.value = '';
        return;
    }

    // بررسی حجم فایل (حداکثر 5MB)
    if (file.size > 5 * 1024 * 1024) {
        Swal.fire({
            icon: 'error',
            title: 'خطا',
            text: 'حجم فایل نباید بیشتر از 5 مگابایت باشد',
            confirmButtonText: 'متوجه شدم'
        });
        input.value = '';
        return;
    }

    // نمایش لودینگ
    const previewContainer = document.getElementById(`photoPreview_${timeId}`);
    previewContainer.innerHTML = `
        <div class="text-center py-2">
            <div class="spinner-border spinner-border-sm text-primary" role="status">
                <span class="visually-hidden">در حال بارگذاری...</span>
            </div>
            <small class="d-block mt-1 text-muted">در حال پردازش...</small>
        </div>
    `;

    // خواندن و نمایش عکس
    const reader = new FileReader();
    reader.onload = function (e) {
        const imageSrc = e.target.result;
        previewContainer.innerHTML = `
            <div class="photo-preview-wrapper">
                <img src="${imageSrc}" class="photo-preview-image" onclick="viewPhotoFullscreen('${imageSrc}')" title="کلیک برای نمایش تمام صفحه" alt="برگه انتخاب عکس">
                <div class="photo-preview-actions">
                    <button type="button" class="btn btn-sm btn-light-success" onclick="viewPhotoFullscreen('${imageSrc}')">
                        <i class="fas fa-eye"></i> نمایش
                    </button>
                    <button type="button" class="btn btn-sm btn-light-danger" onclick="removePhotoFile('${timeId}')">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </div>
            </div>
        `;

        // نمایش پیام موفقیت
        const toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 2000,
            timerProgressBar: true
        });

        toast.fire({
            icon: 'success',
            title: 'عکس با موفقیت بارگذاری شد'
        });
    };

    reader.onerror = function () {
        Swal.fire({
            icon: 'error',
            title: 'خطا',
            text: 'خطا در خواندن فایل. لطفاً دوباره تلاش کنید',
            confirmButtonText: 'متوجه شدم'
        });
        input.value = '';

        previewContainer.innerHTML = getPreviewContainer(timeId);
    };

    reader.readAsDataURL(file);
}

function getPreviewContainer(timeId) {

    //next update
    // `
    //     <button type="button" class="btn btn-sm btn-light-primary w-100" onclick="document.getElementById('photoFileInput_${timeId}').click()" id="photoUploadBtn_${timeId}">
    //         <i class="fas fa-upload"></i> انتخاب عکس
    //     </button>
    // `;

    return `
            <button type="button" class="pr-soon" onclick="showNotification('warning', 'این قابلیت در آپدیت بعدی اضافه خواهد شد');" id="photoUploadBtn_${timeId}">
                <i class="fas fa-upload" aria-hidden="true"></i> انتخاب عکس <span>به‌زودی</span>
            </button>
        `;
}

function removePhotoFile(timeId) {
    Swal.fire({
        title: 'حذف عکس',
        text: 'آیا از حذف این عکس اطمینان دارید؟',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'بله، حذف شود',
        cancelButtonText: 'انصراف',
        confirmButtonColor: '#f1416c',
        cancelButtonColor: '#7e8299'
    }).then((result) => {
        if (result.isConfirmed) {
            const input = document.getElementById(`photoFileInput_${timeId}`);
            input.value = '';
            const previewContainer = document.getElementById(`photoPreview_${timeId}`);
            previewContainer.innerHTML = getPreviewContainer(timeId)

            Swal.fire({
                icon: 'success',
                title: 'حذف شد',
                text: 'عکس با موفقیت حذف شد',
                timer: 1500,
                showConfirmButton: false
            });
        }
    });
}

function viewPhotoFullscreen(imageSrc) {
    Swal.fire({
        imageUrl: imageSrc,
        imageAlt: 'برگه انتخاب عکس',
        showCloseButton: true,
        showConfirmButton: false,
        width: '90%',
        padding: '1rem',
        background: '#000',
        customClass: {
            image: 'fullscreen-photo-preview'
        }
    });
}





function wireLogModal() {
    const form = document.getElementById('kt_modal_add_log_form');
    if (!form || form.dataset.projectLogBound === '1') return;
    form.dataset.projectLogBound = '1';
    form.addEventListener('submit', function (evt) {
        evt.preventDefault();
        const btn = document.getElementById('kt_modal_add_log_submit');
        const textInput = document.getElementById('logText');
        const text = (textInput?.value || '').trim();
        if (text.length < 10) {
            textInput?.classList.add('is-invalid');
            textInput?.focus();
            textInput?.focus();
            return;
        }
        if (!projectId || btn.disabled) return;
        textInput.classList.remove('is-invalid');
        btn.disabled = true;
        btn.querySelector('.indicator-label')?.classList.add('d-none');
        btn.querySelector('.indicator-progress')?.classList.remove('d-none');
        const restore = () => {
            btn.disabled = false;
            btn.querySelector('.indicator-label')?.classList.remove('d-none');
            btn.querySelector('.indicator-progress')?.classList.add('d-none');
        };
        ajaxPost('/Project/CreateLog', { projectId: Number(projectId), text }, function (res) {
            restore();
            if (res && res.success) {
                const modal = bootstrap.Modal.getInstance(document.getElementById('kt_modal_add_log'));
                if (modal) modal.hide();
                showNotification('success', 'لاگ ثبت شد');
                loadLogsAsync();
            } else showNotification('error', (res && res.message) || 'خطا در ثبت لاگ');
        }, function () {
            restore();
            showNotification('error', 'ارتباط با سرور برای ثبت لاگ برقرار نشد');
        });
    });
}


function applyRoleBasedVisibility() {
    const admin = isAdmin(currentUserRole);
    // Logs card: visible only for admins
    const logCard = document.getElementById('logContainer')?.closest('.col-md-6');
    if (logCard) logCard.style.display = admin ? '' : 'none';
    // Add-log button also admin-only
    document.querySelectorAll('button[onclick*="onBtnAddLogClicked"]').forEach(b => b.style.display = admin ? '' : 'none');
}




















// «ثبت سریع»: time cards and dialogs opened later are filled from these lists.
document.addEventListener('studio:quick-add', function (e) {
    const item = e.detail;
    const cache = { location: cacheLocations, hall: cacheHalls, albumSize: cacheAlbumSizes, albumType: cacheAlbumTypes, equipment: cacheEquipments, clipType: cacheClipTypes }[item.type];
    if (cache) cache.push({ id: item.id, title: item.title, parentId: item.parentId });
});

function fillClipTypeSelect(cid) {
    const sel = document.getElementById(`clipType_${cid}`);
    if (!sel) return;
    sel.querySelectorAll('option:not([value=""])').forEach(o => o.remove());
    cacheClipTypes.forEach(loc => sel.appendChild(new Option(loc.title, loc.id)));
}


function fillVideoEditorSelect(cid) {
    const sel = document.getElementById(`videoEditor_${cid}`);
    if (!sel) return;
    sel.querySelectorAll('option:not([value=""])').forEach(o => o.remove());
    (cacheUsersByRole['Editor'] || []).forEach(loc => sel.appendChild(new Option(loc.title, loc.id)));
}


function fillEquipmentTypeSelect(cid) {
    const sel = document.getElementById(`equipmentType_${cid}`);
    if (!sel) return;
    sel.querySelectorAll('option:not([value=""])').forEach(o => o.remove());
    cacheEquipments.forEach(loc => sel.appendChild(new Option(loc.title, loc.id)));
}

function fillLocationSelect(cid) {
    const sel = document.getElementById(`time_location_${cid}`);
    if (!sel) return;
    sel.querySelectorAll('option:not([value=""])').forEach(o => o.remove());
    cacheLocations.forEach(loc => sel.appendChild(new Option(loc.title, loc.id)));
}

function onLocationChanged(cid) {
    const locSel = document.getElementById(`time_location_${cid}`);
    const hallSel = document.getElementById(`time_hall_${cid}`);
    updateTimeData(cid, 'locationId', locSel.value);
    // refill halls filtered by selected location (halls have parentId = location)
    hallSel.querySelectorAll('option:not([value=""])').forEach(o => o.remove());
    const locId = locSel.value;
    cacheHalls
        .filter(h => !locId || String(h.parentId) === String(locId))
        .forEach(h => hallSel.appendChild(new Option(h.title, h.id)));
    updateTimeHeader(cid);

    onHallChanged(cid);
}
function onHallChanged(cid) {
    const hallSel = document.getElementById(`time_hall_${cid}`);
    updateTimeData(cid, 'hallId', hallSel.value);
    updateTimeHeader(cid);
}








function initDatepicker(selector) {
    if (typeof $ === 'undefined' || !$.fn.persianDatepicker) return;
    $(selector).persianDatepicker({
        format: 'YYYY/MM/DD',
        initialValue: false,
        autoClose: true,
        responsive: true,
        calendar: { persian: { locale: 'fa' } }
    });
}
function onTimeFieldChanged(cid) {
    const t = getTime(cid);
    if (!t) return;
    t.date = document.getElementById(`time_date_${cid}`).value;
    t.time = document.getElementById(`time_time_${cid}`).value;
    t.hallId = document.getElementById(`time_hall_${cid}`).value;

    updateTimeHeader(cid);
}




















async function loadInitialDataAsync() {
    // project types (multi-select) + last code
    await ajaxGet('/BasicData/ProjectTypes', function (types) {
        const select = $('#projectTypeSelect');
        select.empty();
        (types || []).forEach(type => select.append(new Option(type.title, type.id)));
    });
    getLastProjectCode();

    await ajaxGet('/BasicData/Locations', function (locs) { cacheLocations = locs || []; });
    await ajaxGet('/BasicData/Halls', function (halls) { cacheHalls = halls || []; });
    await ajaxGet('/BasicData/AlbumSizes', function (albumSizes) { cacheAlbumSizes = albumSizes || []; });
    await ajaxGet('/BasicData/AlbumTypes', function (albumTypes) { cacheAlbumTypes = albumTypes || []; });
    await ajaxGet('/BasicData/ProjectEquipments', function (equipments) { cacheEquipments = equipments || []; });
    await ajaxGet('/BasicData/ClipTypes', function (clipTypes) { cacheClipTypes = clipTypes || []; });

    // The team columns are the roles the API marks as such: the public ones and those activated for this studio.
    await ajaxGet('/Role/GetAllRoles', function (roles) {
        TeamRoleInfo = (roles || []).filter(role => role.isTeamColumn).map(role => ({
            roleId: role.id,
            key: role.name,
            title: role.title,
            icon: TEAM_ROLE_ICONS[role.name] || 'clipboard',
            endpoint: '/User/GetByRole?' + new URLSearchParams({ role: role.name })
        }));
    });
    // Presentation preference only. Unknown/deleted IDs never remove an available role.
    try {
        const formDefaults = await getFormDefaultsAsync();
        scheduleLockSetting = formDefaults && typeof formDefaults.lockScheduleLinkedTimeFields === 'boolean'
            ? formDefaults.lockScheduleLinkedTimeFields : null;
        const visible = (formDefaults && formDefaults.visibleTimeSections) || {};
        hiddenTimeSections = Object.keys(visible).filter(name => visible[name] === false);
        const order = formDefaults && formDefaults.teamRoleOrder;
        if (Array.isArray(order)) {
            const ranks = new Map(order.map((id, index) => [String(id), index]));
            TeamRoleInfo.sort((a,b) => (ranks.has(String(a.roleId)) ? ranks.get(String(a.roleId)) : Number.MAX_SAFE_INTEGER) - (ranks.has(String(b.roleId)) ? ranks.get(String(b.roleId)) : Number.MAX_SAFE_INTEGER));
        }
    } catch (_) { /* Retain the original role order on older/unavailable APIs. */ }

    for (const col of TeamRoleInfo) {
        await ajaxGet(col.endpoint, function (users) {
            cacheUsersByRole[col.key] = users || [];
        });
    }
    // Editors and designers are not team columns, but their people still fill the video, photo and album selects.
    for (const [role, endpoint] of [['Editor', '/User/GetAllEditors'], ['Designer', '/User/GetAllDesigners']]) {
        await ajaxGet(endpoint, function (users) {
            cacheUsersByRole[role] = users || [];
        });
    }

    // Pre-select projectTypeId from query string if provided
    if (prefillProjectTypeId) {
        const select = $('#projectTypeSelect');
        // select2 val() expects an array for multi-select
        const typeIds = prefillProjectTypeId.split(',').map(id => id.trim()).filter(id => id);
        if (typeIds.length > 0) {
            select.val(typeIds).trigger('change');
        }
    }
}
let TeamRoleInfo = [];
// Roles that are switched off for the studio but still have rows on a loaded time: shown there, without a picker.
const KeptRoleInfo = [];

function findTeamRole(key) {
    return TeamRoleInfo.concat(KeptRoleInfo).find(x => x.key == key);
}

function teamColumnsOf(time) {
    const open = TeamRoleInfo.filter(col => Object.prototype.hasOwnProperty.call(cacheUsersByRole, col.key));
    const kept = [];
    (time.team || []).forEach(({ role }) => {
        if (!role?.id || TeamRoleInfo.some(x => x.roleId == role.id) || kept.some(x => x.roleId == role.id)) return;
        let info = KeptRoleInfo.find(x => x.roleId == role.id);
        if (!info) KeptRoleInfo.push(info = { roleId: role.id, key: `Kept${Number(role.id)}`, title: role.title || 'نقش غیرفعال', icon: 'user' });
        kept.push(info);
    });
    return open.concat(kept).map(col => col.key);
}
const TEAM_ROLE_ICONS = { Photographer: 'camera', Videographer: 'video' };

function getTodayShamsi() {
    try {
        const today = new Date();
        let gy = today.getFullYear();
        let gm = today.getMonth() + 1;
        let gd = today.getDate();

        const gDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
        const jDays = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29];

        let jy = (gy <= 1600) ? 0 : 979;
        gy -= (gy <= 1600) ? 621 : 1600;
        let gy2 = (gm > 2) ? (gy + 1) : gy;
        let i;
        let days = 365 * gy + parseInt((gy2 + 3) / 4, 10) - parseInt((gy2 + 99) / 100, 10)
            + parseInt((gy2 + 399) / 400, 10) - 80 + gd;
        for (i = 0; i < gm - 1; ++i) days += gDays[i];
        jy += 33 * parseInt(days / 12053, 10); days %= 12053;
        jy += 4 * parseInt(days / 1461, 10); days %= 1461;
        if (days > 365) { jy += parseInt((days - 1) / 365, 10); days = (days - 1) % 365; }
        for (i = 0; i < 11 && days >= jDays[i]; ++i) days -= jDays[i];
        const jm = i + 1;
        const jd = days + 1;

        const pad = n => String(n).padStart(2, '0');
        return `${jy}/${pad(jm)}/${pad(jd)}`;
    } catch (e) {
        return '';
    }
}


































async function loadScheduleInfoForPrefillProjectTimeAsync(scheduleId) {
    let route = `/Schedule/SchedulesOfProject?scheduleId=${scheduleId}`;
   
    await ajaxGet(route, function (items) {
        if (items && items.length === 1) {
            const schedule = items[0];
            prefillDate = schedule.date;
            prefillTime = schedule.shortTime;
            prefillDuration = Number(schedule.duration) || null;
            prefillFamilyId = schedule.familyId;
            prefillLocationId = schedule.location?.id;
            prefillHallId = schedule.hall?.id;
            prefillScheduleLinked = !!(schedule.location?.id && schedule.hall?.id && schedule.id == scheduleId);
        }
    });
}










// ════════════════════════════════════════════════════════════════════
//  Financials — Invoices & Payments
// ════════════════════════════════════════════════════════════════════
async function loadFinancialsAsync() {
    if (!projectId) {
        toggleEmpty('invoiceEmpty', true, 'ابتدا پروژه را ذخیره کنید');
        if (scheduleId) {
            $('#div-step-3').removeClass('d-none');
            $('#save-project-alert-step-3').addClass('d-none');
            await loadPaymentsAsync();
        } else {
            toggleEmpty('paymentEmpty', true, 'ابتدا پروژه را ذخیره کنید');
        }

        return;
    }
    await Promise.all([loadInvoicesAsync(), loadPaymentsAsync(), loadProjectFinanceSummaryAsync()]);
}

// Finance V3: per-project summary (payable / paid / remaining or prepayment, customer free credit).
function loadProjectFinanceSummaryAsync() {
    if (!projectId || !window.StudioFinanceV3) return Promise.resolve();
    const familyId = $('#project_familyDisplay').attr('data-id');
    const familyTitle = $('#project_familyDisplay').attr('data-family-title') || '';
    return window.StudioFinanceV3.loadProjectSummary(projectId, familyId, familyTitle);
}

// Finance V3: credit applied / refunded / payment voided elsewhere on the page → refresh this project's numbers.
window.addEventListener('studio:finance:changed', function () {
    if (projectId) loadFinancialsAsync();
});

// After an invoice or payment is saved or deleted on this page. One change moves every number of the section (an edited invoice
// can also release part of a payment), so invoices, payments, the summary and the customer's debt are always reloaded together.
function refreshFinancialsAsync() {
    return Promise.all([loadFinancialsAsync(), refreshCustomerBalanceAsync()]);
}

// «مانده بدهکاری» needs both lists, which are loaded in parallel: whichever arrives last must complete it.
const financeTotals = { payable: 0, paid: 0 };
function renderRemainingDebt() {
    setCurrencyText('remainingDebt', Math.max(0, financeTotals.payable - financeTotals.paid));
}

async function loadInvoicesAsync() {
    await ajaxGet(`/Invoice/InvoicesOfProject?projectId=${projectId}`, function (items) {
        renderInvoices(items || []);
    });
}

async function loadPaymentsAsync() {
    let route = `/Pay/PaymentsOfProject?1=1`;
    if (projectId) {
        route += `&projectId=${projectId}`;
    }
    if (scheduleId) {
        route += `&scheduleId=${scheduleId}`;
    }


    await ajaxGet(route, function (items) {
        renderPayments(items || []);
    });
}

// Finance V3: this invoice's own status. Shown only when the API sends balance/paidAmount.
function invoiceFinanceChip(inv) {
    if (inv == null || inv.balance === undefined || inv.balance === null) return '';
    const balance = Number(inv.balance) || 0, paid = Number(inv.paidAmount) || 0;
    if (balance <= 0) return '<span class="st-fin-chip st-fin-chip-ok">تسویه</span>';
    const label = (paid > 0 ? 'مانده ' : 'پرداخت نشده · ') + toValidCurrency(balance);
    return `<span class="st-fin-chip ${paid > 0 ? 'st-fin-chip-part' : 'st-fin-chip-debt'}">${escapeHtml(label)}</span>`;
}

function renderInvoices(invoices) {
    const total = invoices.reduce((s, i) => s + (Number(i.price) || 0), 0);
    const discount = invoices.reduce((s, i) => s + (Number(i.discount) || 0), 0);
    const payable = invoices.reduce((s, i) => s + (Number(i.finalPrice) || 0), 0);
    setCurrencyText('sumInvoices', total);
    setCurrencyText('sumDiscounts', discount);
    const tax = invoices.reduce((s, i) => s + (Number(i.tax) || 0), 0);
    setCurrencyText('sumTax', tax);
    $('#sumTaxRow').toggleClass('d-none', !(tax > 0));
    setCurrencyText('sumPayable', payable);
    financeTotals.payable = payable;
    renderRemainingDebt();

    const list = document.getElementById('invoiceList');
    const empty = document.getElementById('invoiceEmpty');
    if (!invoices.length) { list.innerHTML = ''; toggleEmpty('invoiceEmpty', true, 'فاکتوری ثبت نشده'); return; }
    toggleEmpty('invoiceEmpty', false);
    list.innerHTML = invoices.map(inv => `
        <li class="d-flex justify-content-between align-items-center py-2 border-bottom">
            <div>
                <span class="fw-bold">#${escapeHtml(inv.code || inv.id)}</span>
                <small class="text-muted ms-2">${escapeHtml(convertEnglishToPersianNumbers(inv.date || ''))}</small>
                ${invoiceFinanceChip(inv)}
            </div>
            <div class="d-flex align-items-center gap-2">
                <span class="fw-bold">${toValidCurrency(inv.price)}</span>
                ${Number(inv.discount) > 0 ? `<span class="badge bg-danger">تخفیف ${toValidCurrency(inv.discount)}</span>` : ''}

            <button type="button" class="btn btn-icon btn-sm btn-light-primary w-25px h-25px" data-invtpl-print data-invoice-id="${escapeHtml(inv.id)}" data-invoice-guid="${escapeHtml(inv.guid || '')}" title="چاپ فاکتور" aria-label="چاپ فاکتور">
                <i class="bi bi-printer fs-7"></i>
            </button>
            <button type="button" class="btn btn-icon btn-sm btn-light-info w-25px h-25px" onclick="showInvoiceDetailAsync(${inv.id})" title="جزئیات">
                <i class="bi bi-eye fs-7"></i>
            </button>
            <button type="button" class="btn btn-icon btn-sm btn-light-info w-25px h-25px" onclick="onModalInvoiceClicked(${inv.id})" title="ویرایش">
                <i class="bi bi-pencil fs-7"></i>
            </button>

                <button class="btn btn-icon btn-sm btn-light-danger" onclick="deleteInvoice(${inv.id})" title="حذف">
                    <i class="fas fa-trash fs-7"></i>
                </button>
            </div>
        </li>`).join('');
    // Asked only when there is something to print (the API is for Admin/Secretary, like the invoice list).
    window.StudioInvoiceTemplate.refresh().catch(function () { /* shown on click */ });
    // refresh customer balance from invoice totals is NOT authoritative — server balance is.
}


// Print: the studio's invoice template when one exists, otherwise the default invoice page (PrintFactor).
document.addEventListener('click', function (e) {
    const button = e.target.closest && e.target.closest('#invoiceList [data-invtpl-print]');
    if (!button) return;
    window.StudioInvoiceTemplate.print({ id: button.dataset.invoiceId, guid: button.dataset.invoiceGuid });
});

async function showInvoiceDetailAsync(id) {
    // Existing endpoint, callback style and modal ID are deliberately preserved.
    $('#invoiceDetailBody').html('<div class="pr-invoice-loading" role="status"><span class="spinner-border spinner-border-sm" aria-hidden="true"></span><span>در حال دریافت جزئیات فاکتور...</span></div>');
    new bootstrap.Modal('#modalInvoiceDetail').show();

    const query = `?id=${id}`;
    await ajaxGet('/Invoice/Get' + query, function (res) {
        if (!res || !res.success || !res.data) {
            const message = (res && res.message) || 'جزئیات فاکتور دریافت نشد. لطفاً دوباره تلاش کنید.';
            $('#invoiceDetailBody').html(`<div class="pr-invoice-empty" role="alert">${escapeHtml(message)}</div>`);
            if (typeof ShowError === 'function') ShowError(message);
            return;
        }

        const inv = res.data;
        // The master-page invoice form stores its general description in `desc`.
        // Whitespace-only content should not create an empty notes section.
        const invoiceNote = String(inv.desc ?? '').trim();
        const items = Array.isArray(inv.invoiceDetails) ? inv.invoiceDetails : [];
        const num = value => {
            const parsed = Number(String(value == null ? 0 : value).replace(/,/g, ''));
            return Number.isFinite(parsed) ? parsed : 0;
        };
        const subtotal = items.reduce((sum, item) => sum + num(item.count) * num(item.price), 0);
        const discount = num(inv.sumDiscount);
        const taxPercent = num(inv.taxPercent);
        const netBeforeTax = subtotal - discount;
        const apiFinal = inv.finalPrice == null || inv.finalPrice === '' ? null : num(inv.finalPrice);
        const calculatedTax = taxPercent > 0 ? Math.round(netBeforeTax * taxPercent / 100) : 0;
        const finalPrice = apiFinal == null ? netBeforeTax + calculatedTax : apiFinal;
        // Server total is authoritative; show derived tax only when its amount is not explicitly sent.
        const explicitTax = inv.taxAmount ?? inv.taxPrice ?? inv.sumTax;
        const taxAmount = explicitTax == null ? Math.max(0, finalPrice - netBeforeTax) : num(explicitTax);
        const rows = items.map((item, index) => {
            const count = num(item.count);
            const unitPrice = num(item.price);
            return `<tr>
                <td data-label="ردیف" class="pr-invoice-index">${escapeHtml(index + 1)}</td>
                <td data-label="شرح کالا / خدمت" class="pr-invoice-product">${escapeHtml(item.productTitle || 'بدون عنوان')}</td>
                <td data-label="تعداد" class="pr-invoice-number">${escapeHtml(item.count ?? '۰')}</td>
                <td data-label="قیمت واحد">${toValidCurrency(unitPrice)}</td>
                <td data-label="توضیحات" class="pr-invoice-description">${item.desc ? escapeHtml(item.desc) : '<span class="pr-invoice-muted">—</span>'}</td>
                <td data-label="جمع" class="pr-invoice-line-total">${toValidCurrency(count * unitPrice)}</td>
            </tr>`;
        }).join('');

        $('#invoiceDetailBody').html(`
            <div class="pr-invoice-detail-view">
                <div class="pr-invoice-meta">
                    <div class="pr-invoice-meta-item"><span>شماره فاکتور</span><strong dir="auto">${escapeHtml(inv.invoiceNumber ?? '—')}</strong></div>
                    <div class="pr-invoice-meta-item"><span>تاریخ فاکتور</span><strong dir="ltr">${escapeHtml(convertEnglishToPersianNumbers(inv.date || '—'))}</strong></div>
                </div>
                ${invoiceNote ? `<section class="pr-invoice-notes" aria-label="توضیحات کلی فاکتور"><div class="pr-invoice-notes-title"><i class="fas fa-align-right" aria-hidden="true"></i><span>توضیحات کلی فاکتور</span></div><p>${escapeHtml(invoiceNote)}</p></section>` : ''}
                <div class="pr-invoice-section-head"><h6>اقلام فاکتور</h6><span>${escapeHtml(convertEnglishToPersianNumbers(items.length))} قلم</span></div>
                <div class="pr-invoice-items-wrap">
                    <table class="pr-invoice-items-table">
                        <thead><tr><th>ردیف</th><th>شرح کالا / خدمت</th><th>تعداد</th><th>قیمت واحد</th><th>توضیحات</th><th>جمع</th></tr></thead>
                        <tbody>${rows || '<tr><td colspan="6" class="pr-invoice-table-empty">قلمی برای این فاکتور ثبت نشده است.</td></tr>'}</tbody>
                    </table>
                </div>
                <div class="pr-invoice-totals" aria-label="خلاصه مالی فاکتور">
                    <div class="pr-invoice-total-row"><span>جمع اقلام</span><strong>${toValidCurrency(subtotal)}</strong></div>
                    <div class="pr-invoice-total-row"><span>تخفیف</span><strong class="pr-invoice-discount">${discount ? '− ' : ''}${toValidCurrency(discount)}</strong></div>
                    ${taxPercent > 0 || taxAmount > 0 ? `<div class="pr-invoice-total-row"><span>مالیات ${taxPercent > 0 ? `(${escapeHtml(convertEnglishToPersianNumbers(taxPercent))}٪)` : ''}</span><strong>${toValidCurrency(taxAmount)}</strong></div>` : ''}
                    <div class="pr-invoice-total-row pr-invoice-total-final"><span>مبلغ نهایی فاکتور</span><strong>${toValidCurrency(finalPrice)}</strong></div>
                </div>
            </div>
        `);
    });
}

function renderPayments(payments) {
    // A payment shared with other projects counts only the part that belongs to this project (thisProjectAmount).
    const sum = payments.reduce((s, p) => s + (p.isVoided ? 0 : paymentOwnAmount(p)), 0); // Finance V3: voided payments don't count
    setCurrencyText('sumPayments', sum);
    // remaining debt = invoice payable - payments (informational)
    financeTotals.paid = sum;
    renderRemainingDebt();

    const list = document.getElementById('paymentList');
    if (!payments.length) { list.innerHTML = ''; toggleEmpty('paymentEmpty', true, 'پرداختی ثبت نشده'); return; }
    toggleEmpty('paymentEmpty', false);
    list.innerHTML = payments.map(p => `
        <li class="d-flex justify-content-between align-items-center py-2 border-bottom${p.isVoided ? ' is-void' : ''}${p.isSplit ? ' is-split' : ''}">
            <div>
                <span class="fw-bold">${toValidCurrency(p.price)}</span>
                ${p.isSplit ? '<span class="st-fin-chip st-fin-chip-split">تقسیم‌شده بین چند پروژه</span>' : ''}
                ${p.isVoided ? `<span class="st-fin-chip st-fin-chip-muted">باطل‌شده${p.voidReason ? ' · ' + escapeHtml(p.voidReason) : ''}</span>` : ''}
                ${paymentSplitText(p)}${paymentAllocationText(p)}
                <small class="text-muted ms-2">${escapeHtml(p.payType || '')}</small>
                ${p.trackingCode ? `<small class="text-muted">کد: ${escapeHtml(p.trackingCode)}</small>` : ''}
                <small class="text-muted d-block">${escapeHtml(convertEnglishToPersianNumbers(p.dateTime || ''))} · ${escapeHtml(p.creator || '')}</small>
            </div>
        </li>`).join('');
}

function paymentOwnAmount(p) {
    const v = Number(p && p.thisProjectAmount);
    return Number.isFinite(v) && p.thisProjectAmount !== undefined && p.thisProjectAmount !== null ? v : (Number(p && p.price) || 0);
}

// A payment that also paid other projects / free credit: this project's share first, then who got the rest.
function paymentSplitText(p) {
    if (!p || !p.isSplit || !Array.isArray(p.parts)) return '';
    const mine = p.parts.find(x => x.isCurrentProject);
    const others = p.parts.filter(x => !x.isCurrentProject)
        .map(x => (x.isFreeCredit ? 'اعتبار آزاد مشتری' : 'پروژه #' + (x.projectCode || '')) + ' (' + toValidCurrency(x.amount) + ')');
    const lines = [`سهم این پروژه: ${toValidCurrency(mine ? mine.amount : 0)}`];
    if (others.length) lines.push('سایر: ' + others.join('، '));
    return `<small class="st-fin-split">${lines.map(escapeHtml).join('<br>')}</small>`;
}

// Finance V3: what each payment was for, from the API's allocations [{ invoiceCode, projectCode, amount }].
function paymentAllocationText(p) {
    if (!p || !Array.isArray(p.allocations)) return '';
    if (!p.allocations.length) return '<small class="st-fin-alloc">بابت: اعتبار آزاد مشتری</small>';
    const parts = p.allocations.map(a => (a.invoiceCode ? 'فاکتور #' + a.invoiceCode : 'پروژه #' + (a.projectCode || '')) + ' (' + toValidCurrency(a.amount) + ')');
    return `<small class="st-fin-alloc">بابت: ${escapeHtml(parts.join('، '))}</small>`;
}

// ── Invoice modal: reuse the master-page product-picker modal (#kt_modal_add_factor).
//    We set the projectId/familyId on #btn_SetFactor, reset the line-items, then the
//    master SetFactor() posts to /Invoice/Create and calls onInvoiceSaveChange() —
//    which we override below to refresh via AJAX (no full page reload). ──
async function onModalInvoiceClicked(invoiceId) {
    if (!projectId) { showNotification('warning', 'ابتدا پروژه را ذخیره کنید'); return; }
    const familyId = $('#project_familyDisplay').attr('data-id');
    if (!familyId) { showNotification('warning', 'مشتری را انتخاب کنید'); return; }
    startInvoiceLoading();
    $('#btn_SetFactor').attr('familyId', familyId);
    $('#btn_SetFactor').attr('projectId', projectId);
    $('#btn_SetFactor').attr('invoiceId', invoiceId || 0);
    $('#factor_Date').val(getTodayShamsi());
    $("#factor_discountAmount").val(0);
    if ((invoiceId || 0) > 0) {
        $('#modalInvoiceHeader').html('ویرایش فاکتور');
    } else {
        $('#modalInvoiceHeader').html('ثبت فاکتور');
    }

    if (typeof Productitems !== 'undefined') { Productitems = []; if (typeof updateTable === 'function') updateTable(); }
    $('#factor_Desc').val('');
    $('#kt_modal_add_factor').modal('show');

    if (invoiceId && typeof GetInfoForEditFactor === 'function') {
        GetInfoForEditFactor(invoiceId);
    } else {
        await showTaxPercentAsync();
        finishInvoiceLoading(false);
    }
}

// Called by the master SetFactor() after a successful invoice create/update.
// Overridden here (vs. the page-reload default in AddEditProject.aspx) so the
// financials + customer balance refresh over AJAX.
function onInvoiceSaveChange() {
    refreshFinancialsAsync();
}

// ── Payment modal: reuse the master-page payment modal via showModalBeiane(). ──
function onBtnPaymentClicked() {
    if (!projectId) { showNotification('warning', 'ابتدا پروژه را ذخیره کنید'); return; }
    const familyId = $('#project_familyDisplay').attr('data-id');
    if (!familyId) { showNotification('warning', 'مشتری را انتخاب کنید'); return; }
    const familyTitle = $('#project_familyDisplay').attr('data-family-title') || '';
    const title = 'دریافت وجه از ' + familyTitle;
    // showModalBeiane(familyId, projectId, invoiceId, price, title, scheduleId, isScheduleDeposit, callback)
    if (typeof showModalBeiane === 'function') {
        showModalBeiane(familyId, projectId, 0, familyDebitPrice, title, scheduleId || 0, false, function () {
            refreshFinancialsAsync();
        });
    } else {
        showNotification('error', 'مودال پرداخت در دسترس نیست');
    }
}

function deleteInvoice(id) {
    if (!confirm('حذف فاکتور؟')) return;
    ajaxDelete(`/Invoice/Delete?id=${id}`, async function (res) {
        if (res && res.success) {
            showNotification('success', 'فاکتور حذف شد');
            await refreshFinancialsAsync();
        } else {
            showNotification('error', (res && res.message) || 'خطا در حذف');
        }
    });
}

function deletePayment(id) {
    if (!confirm('حذف پرداختی؟')) return;
    ajaxDelete(`/Pay/Delete?id=${id}`, async function (res) {
        if (res && res.success) {
            showNotification('success', 'پرداختی حذف شد');
            await refreshFinancialsAsync();
        } else {
            showNotification('error', (res && res.message) || 'خطا در حذف');
        }
    });
}

// Refresh the authoritative customer debit balance from the server.
async function refreshCustomerBalanceAsync() {
    if (!projectId) return;
    await ajaxGet(`/Project/Get?id=${projectId}`, function (res) {
        if (res && res.success && res.data) {
            familyDebitPrice = Number(res.data.customerDebitBalance) || 0;
            updateCustomerBalance(familyDebitPrice);
        }
    });
}

// Triggered upon any financial change — updates the top toolbar balance badge.
function updateCustomerBalance(balance) {
    const wrap = document.getElementById('customerBalanceDisplay');
    const amount = document.getElementById('balanceAmount');
    if (amount) amount.textContent = (Number(balance) || 0).toLocaleString('fa-IR', { maximumFractionDigits: 0 });
    if (wrap) {
        if (Number(balance) > 0) wrap.classList.remove('d-none');
        else wrap.classList.add('d-none');
    }
}

// ════════════════════════════════════════════════════════════════════
//  Project Logs — SECURITY: fetched & displayed ONLY for Admin
// ════════════════════════════════════════════════════════════════════
async function loadLogsAsync() {
    // SECURITY GATE: never fetch logs unless the current user is Admin.
    // The server also enforces this ([Authorize(Roles=Admin)] on /Project/GetLogs),
    // so non-admins would get a 403 "no access" toast. We avoid even calling it.
    if (!isAdmin(currentUserRole)) {
        renderLogs([]);
        return;
    }
    if (!projectId) { renderLogs([]); return; }
    const route = `/Project/GetLogs?projectId=${projectId}&pageIndex=0&pageSize=1000&searchText=`;
    await ajaxGet(route, function (res) {
        renderLogs((res && res.items) || []);
    });
}

function renderLogs(logs) {
    const container = document.getElementById('logContainer');
    const empty = document.getElementById('logEmpty');
    if (!container) return;
    if (!logs || !logs.length) {
        container.innerHTML = '';
        if (empty) empty.style.display = 'block';
        return;
    }
    if (empty) empty.style.display = 'none';
    container.innerHTML = logs.map(log => `
        <div class="log-card log-info mb-2">
            <div class="log-header d-flex justify-content-between">
                <div class="d-flex gap-3">
                    <span class="log-type"><i class="fas fa-info-circle"></i> ${escapeHtml(log.type || '')}</span>
                    <span class="log-date"><i class="far fa-clock"></i> ${escapeHtml(convertEnglishToPersianNumbers(log.dateTime || ''))}</span>
                </div>
            </div>
            <div class="log-text">${escapeHtml(log.text || '')}</div>
            <div class="log-footer"><i class="far fa-user"></i> ${escapeHtml(log.creator || '')}</div>
        </div>`).join('');
}

function onBtnAddLogClicked() {
    if (!projectId) { showNotification('warning', 'ابتدا پروژه را ذخیره کنید'); return; }
    const form = document.getElementById('kt_modal_add_log_form');
    if (form) {
        form.reset();
        document.getElementById('logText')?.classList.remove('is-invalid');
    }
    new bootstrap.Modal(document.getElementById('kt_modal_add_log')).show();
}





























// ════════════════════════════════════════════════════════════════════
//  Load project (edit mode) -> /Project/Get
// ════════════════════════════════════════════════════════════════════
async function loadProjectAsync() {
    await ajaxGet(`/Project/Get?id=${projectId}`, function (res) {
        if (!res.success || !res.data) {
            showNotification('error', res.message || 'دریافت اطلاعات پروژه ناموفق بود');
            return;
        }
        fillFormFromProject(res.data);
    });
}

function fillFormFromProject(d) {
    $('#project-status-time-line').removeClass('d-none');
    getStatusesAsync(d.projectStatusId);
    if (d.showDesignerSteps) {
        $('#tabnav_photo').removeClass('d-none');
        getStepsAsync(d.designerStepId, 'photo_status_timeline', DesignerSteps);
    }
    if (d.showEditorSteps) {
        $('#tabnav_film').removeClass('d-none');
        getStepsAsync(d.editorStepId, 'film_status_timeline', EditorSteps);
    }
    if (d.showAlbumDesignerSteps) {
        $('#tabnav_album').removeClass('d-none');
        getStepsAsync(d.albumDesignerStepId, 'album_status_timeline', AlbumSteps);
    }

    fillProjectFields(d);

    // customer balance
    if (typeof d.customerDebitBalance !== 'undefined') {
        familyDebitPrice = Number(d.customerDebitBalance) || 0;
        updateCustomerBalance(familyDebitPrice);
    }

    // rules notification block (shown only when the project type defines rules)
    fillRulesBlock(d);
}

// Customer, service types, texts and time cards: shared by a loaded project and a restored draft.
function fillProjectFields(d) {
    // re-init family selector with the project's family
    setupFamilySelector('project_family', d.familyId || null, onFamilyChanged);

    $('#projectTypeSelect').val(d.projectTypeIds && d.projectTypeIds.length ? d.projectTypeIds : [d.projectTypeId].filter(Boolean)).trigger('change');
    $('#ProjectDescription').val(d.description || '');
    $('#project_code').val(d.projectCode || '');
    $('#urgentCheckbox').prop('checked', !!d.isForce);

    // project times (nested tree)
    projectTimes = [];
    document.getElementById('projectTimesContainer').innerHTML = '';
    (d.projectTimes || []).forEach(pt => {
        const clientId = 't_' + (nextClientId++);
        const time = {
            clientId,
            id: pt.id,
            scheduleLinked: pt.isScheduleLinked === true && !!pt.scheduleId, // persisted per-time link from the API
            scheduleLinkId: pt.scheduleId || null,
            date: pt.date || '',
            time: pt.time || '',
            locationId: pt.location?.id ? String(pt.location.id) : '',
            hallId: pt.hall?.id ? String(pt.hall.id) : '',
            duration: pt.duration ?? null,
            description: pt.description || '',
            staffsActive: pt.staffsActive,
            team: (pt.team || []).map(b => ({
                id: b.id,
                beneficiary: b.beneficiary,
                role: b.role,
                fee: b.fee == null ? null : Number(b.fee) || 0,
                noPay: b.noPay ?? null,
                desc: b.desc || ''
            })),
            removedTeamIds: pt.removedTeamIds || [], // from a restored draft
            equipmentsActive: pt.equipmentsActive,
            equipments: (pt.equipments || []).map(m => ({
                id: m.id,
                equipment: m.equipment || { id: 0, title: '' },
                cost: Number(m.cost) || 0,
                desc: m.desc || ''
            })),
            photosActive: pt.photosActive,
            photos: (pt.photos || []).map(p => ({
                id: p.id,
                codes: p.codes,
                designer: p.designer,
                selectCount: p.selectCount,
                themeCount: p.themeCount,
                shotCount: p.shotCount,
                designerDescription: p.designerDescription || '',
                deliveryDate: p.deliveryDate || '',
            })),
            videosActive: pt.videosActive,
            videos: (pt.videos || []).map(v => ({
                id: v.id,
                title: v.title,
                editor: v.editor,
                clipType: v.clipType,
                videoDuration: v.videoDuration,
                videoLength: v.videoLength,
                description: v.description,
                deliveryDate: v.deliveryDate || ''
            })),
            albumActive: pt.albumActive,
            albums: (pt.albums || []).map(f => ({
                id: f.id,
                designer: f.designer, size: f.size, type: f.type,
                sheetCount: f.sheetCount, extraSheetCount: f.extraSheetCount,
                designerDescription: f.designerDescription,
                deliveryDate: f.deliveryDate || ''
            }))
        };

        projectTimes.push(time);
        // Existing project times start collapsed; newly added times stay open.
        renderProjectTime(time, !pt.id);
        // restore selects values after render populated options
        if (time.locationId) {
            const hallId = time.hallId;
            document.getElementById(`time_location_${clientId}`).value = time.locationId;
            onLocationChanged(clientId);
            if (hallId) {
                document.getElementById(`time_hall_${clientId}`).value = hallId;
                onHallChanged(clientId);
            }
        }
    });
    if (projectTimes.length === 0) document.getElementById('emptyTimesState').style.display = 'block';
    else document.getElementById('emptyTimesState').style.display = 'none';
    updateTimeSummary();
    updateCharCounter('ProjectDescription', 'descCounter');
}

// The form as it would be sent to the API (used for the unsaved-changes draft).
function readProjectForm() {
    const familyId = Number($('#project_familyDisplay').attr('data-id')) || 0;
    const typeIds = ($('#projectTypeSelect').val() || []).map(Number);
    return buildPayload(typeIds, familyId, ($('#project_code').val() || '').trim());
}

function applyProjectForm(data) {
    fillProjectFields(data);
}

function fillRulesBlock(d) {
    const wrap = document.getElementById('divRulesNotify');
    if (!wrap) return;
    if (!d.hasRule) { wrap.classList.add('d-none'); return; }
    wrap.classList.remove('d-none');
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val || '-'; };
    set('rules_sms_time', d.rulesNotifSendTime);
    set('rules_sms_creator', d.rulesNotifSendBy);
    set('rules_sms_agreed_date', d.rulesAgreedTime);
    set('rules_sms_agreed_by', d.rulesAgreedBy);
}

let smsSeq = 0;
const SMS_STATUS = { sent: 'ارسال شده', pending: 'در انتظار', failed: 'ناموفق', canceled: 'لغو شده' };

function smsEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
}

function smsMeta(icon, text) {
    const span = smsEl('span', 'sms-meta-item');
    span.appendChild(smsEl('i', icon));
    span.appendChild(document.createTextNode(' ' + text));
    return span;
}

function renderSms(items) {
    const container = document.getElementById('smsContainer');
    if (!container) return;
    container.textContent = '';
    if (!items.length) {
        const empty = smsEl('div', 'empty-hint', 'پیامکی ارسال نشده');
        empty.id = 'smsEmpty';
        container.appendChild(empty);
        return;
    }
    items.forEach(function (sms) {
        const status = SMS_STATUS[sms.status] ? sms.status : 'pending';
        const card = smsEl('div', 'sms-card');

        const header = smsEl('div', 'sms-header');
        const badge = smsEl('span', 'sms-type-badge');
        badge.appendChild(smsEl('i', 'fas fa-tag'));
        badge.appendChild(document.createTextNode(' ' + (sms.isManual ? 'پیامک دستی' : (sms.template || 'پیامک سیستمی'))));
        header.appendChild(badge);
        header.appendChild(smsEl('span', 'sms-status status-' + status, SMS_STATUS[status]));
        card.appendChild(header);

        const phone = smsEl('div', 'sms-phone');
        phone.appendChild(smsEl('i', 'fas fa-mobile-alt'));
        phone.appendChild(document.createTextNode(' ' + convertEnglishToPersianNumbers(sms.mobile || '')));
        card.appendChild(phone);

        card.appendChild(smsEl('div', 'sms-text', sms.text || ''));

        const meta = smsEl('div', 'sms-meta');
        meta.appendChild(smsMeta('far fa-user', sms.creator || ''));
        meta.appendChild(smsMeta('far fa-clock', 'ثبت: ' + convertEnglishToPersianNumbers(sms.registeredAt || '')));
        if (sms.sentAt) meta.appendChild(smsMeta('far fa-paper-plane', 'ارسال: ' + convertEnglishToPersianNumbers(sms.sentAt)));
        card.appendChild(meta);

        container.appendChild(card);
    });
}

async function loadSmsAsync() {
    if (!projectId) return;
    // The SMS history (numbers, amounts, links) is served to Admin and Secretary only.
    if (!isAdmin(currentUserRole) && currentUserRole !== 'Secretary') {
        const card = document.getElementById('smsContainer')?.closest('.col-md-6');
        if (card) card.style.display = 'none';
        return;
    }
    const seq = ++smsSeq;
    await ajaxGet(`/Project/GetSms?projectId=${encodeURIComponent(projectId)}`, function (items) {
        if (seq !== smsSeq) return;
        renderSms(Array.isArray(items) ? items : []);
    }, function () {
        if (seq !== smsSeq) return;
        const container = document.getElementById('smsContainer');
        if (container) { container.textContent = ''; container.appendChild(smsEl('div', 'empty-hint', 'دریافت پیامک‌ها ناموفق بود')); }
    });
}

function setCurrencyText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = toValidCurrency(val);
}


function onFamilyChanged() {

}
function toValidCurrency(value) {
    const n = Number(value) || 0;
    return n.toLocaleString('fa-IR', { maximumFractionDigits: 0 }) + ` ${getCurrency()}`;
}
function toggleEmpty(emptyId, show, msg) {
    const el = document.getElementById(emptyId);
    if (!el) return;
    el.style.display = show ? 'block' : 'none';
    if (show && msg) el.textContent = msg;
}










function fillPhotoDesignerSelect(cid) {
    const sel = document.getElementById(`photoDesigner_${cid}`);
    if (!sel) return;
    sel.querySelectorAll('option:not([value=""])').forEach(o => o.remove());
    (cacheUsersByRole['Designer'] || []).forEach(x => sel.appendChild(new Option(x.title, x.id)));
}

// Someone who has left is no longer in the list. Without an option of their own, saving would clear them from their finished work.
function selectStoredPerson(sel, person) {
    if (person?.id && ![...sel.options].some(o => o.value == person.id)) {
        sel.appendChild(new Option(`${person.title || 'بدون نام'} (غیرفعال)`, person.id));
    }
    sel.value = person?.id ?? '';
}

function fillAlbumDesignerSelect(cid) {
    const sel = document.getElementById(`albumDesigner_${cid}`);
    if (!sel) return;
    sel.querySelectorAll('option:not([value=""])').forEach(o => o.remove());
    (cacheUsersByRole['Designer'] || []).forEach(x => sel.appendChild(new Option(x.title, x.id)));
}
function fillAlbumSizeSelect(cid) {
    const sel = document.getElementById(`albumSize_${cid}`);
    if (!sel) return;
    sel.querySelectorAll('option:not([value=""])').forEach(o => o.remove());
    cacheAlbumSizes.forEach(x => sel.appendChild(new Option(x.title, x.id)));
}
function fillAlbumTypeSelect(cid) {
    const sel = document.getElementById(`albumType_${cid}`);
    if (!sel) return;
    sel.querySelectorAll('option:not([value=""])').forEach(o => o.remove());
    cacheAlbumTypes.forEach(x => sel.appendChild(new Option(x.title, x.id)));
}


// ════════════════════════════════════════════════════════════════════
//  تایم‌لاین وضعیت پروژه و مراحل آماده‌سازی (پورت از AddEditProject_Old)
//  تغییر وضعیت پروژه: PATCH /Project/ChangeStatus
//  تغییر مرحله آماده‌سازی: PATCH /ProjectWorker/Change{Designer|Editor|Album}Step
// ════════════════════════════════════════════════════════════════════
const DesignerSteps = '120';
const EditorSteps = '130';
const AlbumSteps = '140';

let statusColors = [];
let stepColors = [];
let currentStatusId = 0;
const stepsByType = Object.create(null);

// برگشت به مرحله قبل: علت و اصلاحیه بودن پرسیده می‌شود (undefined = برگشت نیست، null = انصراف)
function askProjectReturn(items, fromId, toId, askWorks) {
    const list = (items || []).map(x => ({ key: x.id, label: x.title, sort: x.priority, isFailed: x.failed }));
    return ProjectReturns.askIfBack(list, fromId, toId, { projectId: projectId, askWorks: askWorks });
}
function showProjectReturns() {
    const holder = document.getElementById('projectReturnMark');
    if (holder && projectId) ProjectReturns.show(holder, projectId);
    ProjectReturns.reloadNotice();
}
let currentStepId = 0; // Legacy fallback only
const currentStepByType = Object.create(null);

let statusChangeBusy = false;
async function changeProjectStatus(statusId, number, isClicked) {
    if (isClicked) {
        if (statusChangeBusy) return;
        if(window.ProjectDraft?.hasUnsavedChanges?.() && !confirm('تغییرات ذخیره نشده دارید. ابتدا پروژه را ذخیره کنید یا با حفظ پیش‌نویس به تغییر وضعیت ادامه دهید. ادامه؟'))return;
        statusChangeBusy=true;
        const returnInfo = await askProjectReturn(statusColors, currentStatusId, statusId, true);
        if (returnInfo === null) { statusChangeBusy=false; return; }
        let changeProjectStatusCommand =
        {
            id: projectId,
            statusId: statusId,
            return: returnInfo
        };

        let route = '/Project/ChangeStatus';
        showProgress();
        ajaxAuthCall('PATCH', route, changeProjectStatusCommand, function (res) {
            statusChangeBusy=false;
            hideProgress();
            if (!res.success) {
                ShowError(res.message);
                return;
            }
            toastr.success('تغییر وضعیت پروژه ذخیره شد');
            showChangeProjectStatus(number);
            setTimeout(function () {
                window.ProjectDraft?.allowLeave();
                window.location.reload();
            }, 59);
        },function(){statusChangeBusy=false;hideProgress();}).catch(function(){statusChangeBusy=false;hideProgress();});
    } else {
        showChangeProjectStatus(number);
    }
}

function showChangeProjectStatus(number) {
    const allSteps = document.querySelectorAll('#project_status_timeline .status-step');
    const selectedStep = document.querySelector(`#project_status_timeline .status-step[data-status="${number}"]`);
    if (!selectedStep) return;
    const selectedOrder = parseInt(selectedStep.getAttribute('data-order'));

    // ریست همه
    allSteps.forEach(step => {
        step.classList.remove('active', 'completed');
        const circle = step.querySelector('.status-circle');
        const title = step.querySelector('h6');
        const number = circle.querySelector('span');

        circle.style.width = '50px';
        circle.style.height = '50px';
        circle.style.background = step.dataset.stepColor || '#64748b';
        number.style.color = '#A1A5B7';
        title.style.color = '#A1A5B7';
    });

    // علامت‌گذاری مراحل گذشته
    allSteps.forEach(step => {
        const order = parseInt(step.getAttribute('data-order'));
        const circle = step.querySelector('.status-circle');
        const number = circle.querySelector('span');
        const title = step.querySelector('h6');

        if (order < selectedOrder) {
            step.classList.add('completed');
            circle.style.background = step.dataset.stepColor || '#64748b';
            number.style.color = 'white';
            title.style.color = step.dataset.stepColor || '#64748b';
        }
    });

    // فعال کردن وضعیت فعلی
    selectedStep.classList.add('active');
    const activeCircle = selectedStep.querySelector('.status-circle');
    const activeNumber = activeCircle.querySelector('span');
    const activeTitle = selectedStep.querySelector('h6');
    let selectedItem = statusColors[number - 1] || { color: selectedStep.dataset.stepColor || '#465bdd' };

    activeCircle.style.background = selectedItem.color;
    activeNumber.style.color = 'white';
    activeTitle.style.color = '#181C32';

    // به‌روزرسانی خط پیشرفت
    const progressLine = document.getElementById('progress_line');
    const progressPercent = allSteps.length > 1 ? ((selectedOrder - 1) / (allSteps.length - 1)) * 100 : 100;
    if (progressLine) progressLine.style.width = progressPercent + '%';

    // تغییر رنگ خط پیشرفت بر اساس وضعیت
    if (selectedItem.failed) {
        if (progressLine) progressLine.style.background = selectedItem.color;
    } else if (selectedItem.isSuccess) {
        if (progressLine) progressLine.style.background = selectedItem.color;
    } else {
        if (progressLine) progressLine.style.background = 'linear-gradient(to left, ' + selectedItem.color + ', #50CD89)';
    }
}

async function getStatusesAsync(projectStatusId) {
    currentStatusId = projectStatusId || 0;
    showProjectReturns();
    let html =
        `
 <!-- خط پیشرفت پس‌زمینه -->
 <div class="position-absolute top-50 start-0 translate-middle-y" style="height: 6px; background: var(--st-border); z-index: 0; width: calc(100% - 80px); right: 40px;"></div>

 <!-- خط پیشرفت رنگی (تا وضعیت فعلی) -->
 <div class="position-absolute top-50 start-0 translate-middle-y" id="progress_line" style="height: 6px; background: var(--st-primary-fill); z-index: 0; width: 0%; right: 40px; transition: width 0.5s ease;"></div>
            `;


    $('#project_status_timeline').html('');
    let route = '/ProjectStatus/GetAllProjectStatuses';
    await ajaxGet(route, function (items) {
        statusColors = items;
        for (var i = 0; i < items.length; i++) {
            const number = i + 1;
            var item = items[i];
            html +=
                `
 <div class="status-step text-center position-relative" data-status="${number}" data-order="${number}" data-step-color="${escapeAttr(item.color || '#465bdd')}" onclick="changeProjectStatus(${item.id},${number}, true)" style="z-index: 1; flex: 1;">
     <div class="status-circle mx-auto mb-3 d-flex align-items-center justify-content-center"
         style="width: 50px; height: 50px; border-radius: 50%; background: ${item.color}; border: 4px solid #fff; cursor: pointer; transition: all 0.3s; box-shadow: 0 2px 8px rgba(0,0,0,0.15);">
         <span class="text-white fw-bold fs-5">${number}</span>
     </div>
     <h6 class="fw-semibold text-gray-800 mb-0">${escapeHtml(item.title)}</h6>
 </div>
                `;
        }
        $('#project_status_timeline').html(html);

        setTimeout(function () {
            if (projectStatusId) {
                for (var i = 0; i < items.length; i++) {
                    var item = items[i];
                    if (projectStatusId && item.id === projectStatusId) {
                        changeProjectStatus(projectStatusId, i + 1, false);
                    }
                }
            } else {
                if (items && items.length > 0) {
                    changeProjectStatus(items[0].id, 1, false);
                }
            }
        }, 512);
    });
}

async function getStepsAsync(stepId, htmlId, stepTypeId) {
    currentStepByType[stepTypeId] = stepId || 0;
    if (currentStepId == 0) currentStepId = stepId;

    let html =
        `
<!-- خط پیشرفت پس‌زمینه -->
<div class="position-absolute top-50 start-0 translate-middle-y" style="height: 6px; background: var(--st-border); z-index: 0; width: calc(100% - 80px); right: 40px;"></div>

<!-- خط پیشرفت رنگی (تا وضعیت فعلی) -->
<div class="position-absolute top-50 start-0 translate-middle-y" id="progress_step_line_${stepTypeId}" style="height: 6px; background: var(--st-primary-fill); z-index: 0; width: 0%; right: 40px; transition: width 0.5s ease;"></div>
           `;


    $(`#${htmlId}`).html('');
    let route;
    if (stepTypeId === DesignerSteps) {
        route = '/ProjectWorker/GetDesignerStepsWithDetail';
    } else if (stepTypeId === EditorSteps) {
        route = '/ProjectWorker/GetEditorStepsWithDetail';
    } else if (stepTypeId === AlbumSteps) {
        route = '/ProjectWorker/GetAlbumDesignerStepsWithDetail';
    }

    await ajaxGet(route, function (res) {
        var items = res.data;
        stepColors = items;
        stepsByType[stepTypeId] = items;
        for (var i = 0; i < items.length; i++) {
            const number = i + 1;
            var item = items[i];
            html +=
                `
<div class="worker-step_${stepTypeId} text-center position-relative" data-status="${number}" data-order="${number}" data-step-color="${escapeAttr(item.color || '#465bdd')}" onclick="changeStep(${item.id},${stepTypeId},${number}, true)" style="z-index: 1; flex: 1;">
    <div class="status-circle mx-auto mb-3 d-flex align-items-center justify-content-center"
        style="width: 50px; height: 50px; border-radius: 50%; background: ${item.color}; border: 4px solid #fff; cursor: pointer; transition: all 0.3s; box-shadow: 0 2px 8px rgba(0,0,0,0.15);">
        <span class="text-white fw-bold fs-5">${number}</span>
    </div>
    <h6 class="fw-semibold text-gray-800 mb-0">${escapeHtml(item.title)}</h6>
</div>
               `;
        }
        $(`#${htmlId}`).html(html);

        setTimeout(function () {
            if (stepId) {
                for (var i = 0; i < items.length; i++) {
                    var item = items[i];
                    if (stepId && item.id === stepId) {
                        changeStep(stepId, stepTypeId, i + 1, false);
                    }
                }
            } else {
                if (items && items.length > 0) {
                    changeStep(items[0].id, stepTypeId, 1, false);
                }
            }
        }, 512);
    });
}

async function changeStep(targetStepId, stepTypeId, number, isClicked) {
    if (isClicked) {
        const returnInfo = await askProjectReturn(stepsByType[stepTypeId], currentStepByType[stepTypeId], targetStepId, false);
        if (returnInfo === null) return;
        showProgress();
        let changeStepCommand =
        {
            id: projectId,
            targetStepId: targetStepId,
            return: returnInfo
        };

        let route;

        if (stepTypeId == DesignerSteps) {
            route = '/ProjectWorker/ChangeDesignerStep';
        } else if (stepTypeId == EditorSteps) {
            route = '/ProjectWorker/ChangeEditorStep';
        } else if (stepTypeId == AlbumSteps) {
            route = '/ProjectWorker/ChangeAlbumStep';
        }
        ajaxAuthCall('PATCH', route, changeStepCommand, function (res) {
            hideProgress();
            if (!res.success) {
                ShowError(res.message);
                return;
            }


            let data = res.data;
            let isGoingNext = true;

            if (data.hasUnDoneCheckList && isGoingNext) {
                // ریست چک‌لیست
                let htmlCheckList = data.checkList.map(item =>
                    `
                                <div class="d-flex align-items-center mb-2" style="font-size: 14px;">
                                    <input type="checkbox" id="${item.itemId}" ${(item.isDone ? "checked" : "")} class="form-check-input me-2" style="width: 16px; height: 16px;">
                                    <label for="${item.itemId}" class="form-check-label">${escapeHtml(item.title)}</label>
                                </div>
                            `
                ).join('');

                $('#checklistForm').attr('projectId', projectId);
                $('#checklistForm').attr('number', number);
                $('#checklistForm').attr('stepTypeId', stepTypeId);
                $('#checklistForm').attr('currentStep', currentStepByType[stepTypeId] || 0);
                $('#checklistForm').attr('targetStep', targetStepId);

                $('#checklistForm').html(htmlCheckList);

                const checklistForm = document.getElementById('checklistForm');
                checklistForm.reset();
                document.getElementById('checklistSubmit').disabled = true;

                const checklistModal = new bootstrap.Modal(document.getElementById('checklistModal'));
                checklistModal.show();
            } else {
                currentStepId = targetStepId;
                currentStepByType[stepTypeId] = targetStepId;
                let msg = '';
                if (stepTypeId == DesignerSteps) {
                    msg = 'مرحله آماده سازی عکس تغییر کرد';
                } else if (stepTypeId == EditorSteps) {
                    msg = 'مرحله آماده سازی فیلم تغییر کرد';
                } else if (stepTypeId == AlbumSteps) {
                    msg = 'مرحله آماده سازی آلبوم تغییر کرد';
                }
                toastr.success(msg);
                showChangeStep(number, stepTypeId);
                showProjectReturns();
            }

        });
    } else {
        showChangeStep(number, stepTypeId);
    }
}

function showChangeStep(number, stepTypeId) {
    const allSteps = document.querySelectorAll(`.worker-step_${stepTypeId}`);
    const selectedStep = document.querySelector(`.worker-step_${stepTypeId}[data-status="${number}"]`);
    if (!selectedStep) return;
    const selectedOrder = parseInt(selectedStep.getAttribute('data-order'));

    // ریست همه
    allSteps.forEach(step => {
        step.classList.remove('active', 'completed');
        const circle = step.querySelector('.status-circle');
        const title = step.querySelector('h6');
        const number = circle.querySelector('span');

        circle.style.width = '50px';
        circle.style.height = '50px';
        circle.style.background = step.dataset.stepColor || '#64748b';
        number.style.color = '#A1A5B7';
        title.style.color = '#A1A5B7';
    });

    // علامت‌گذاری مراحل گذشته
    allSteps.forEach(step => {
        const order = parseInt(step.getAttribute('data-order'));
        const circle = step.querySelector('.status-circle');
        const number = circle.querySelector('span');
        const title = step.querySelector('h6');

        if (order < selectedOrder) {
            step.classList.add('completed');
            circle.style.background = step.dataset.stepColor || '#64748b';
            number.style.color = 'white';
            title.style.color = step.dataset.stepColor || '#64748b';
        }
    });

    // فعال کردن وضعیت فعلی
    selectedStep.classList.add('active');
    const activeCircle = selectedStep.querySelector('.status-circle');
    const activeNumber = activeCircle.querySelector('span');
    const activeTitle = selectedStep.querySelector('h6');
    let selectedItem = { color: selectedStep.dataset.stepColor || '#465bdd' };

    activeCircle.style.background = selectedItem.color;
    activeNumber.style.color = 'white';
    activeTitle.style.color = '#181C32';

    // به‌روزرسانی خط پیشرفت
    const progressLine = document.getElementById(`progress_step_line_${stepTypeId}`);
    const progressPercent = allSteps.length > 1 ? ((selectedOrder - 1) / (allSteps.length - 1)) * 100 : 100;
    if (progressLine) progressLine.style.width = progressPercent + '%';


    if (progressLine) progressLine.style.background = selectedItem.color;
    if (progressLine) progressLine.style.background = 'linear-gradient(to left, ' + selectedItem.color + ', #50CD89)';
}

function setupChecklistModal() {
    const checklistModal = new bootstrap.Modal(document.getElementById('checklistModal'));
    const checklistSubmit = document.getElementById('checklistSubmit');
    const checklistCancel = document.getElementById('checklistCancel');
    const checklistForm = document.getElementById('checklistForm');

    // بررسی وضعیت چک‌باکس‌ها برای فعال/غیرفعال کردن دکمه ثبت
    checklistForm.addEventListener('change', () => {
        const allChecked = [...checklistForm.querySelectorAll('input[type="checkbox"]')].every(chk => chk.checked);
        checklistSubmit.disabled = !allChecked;
    });

    checklistSubmit.addEventListener('click', () => {

        let projectId = $('#checklistForm').attr('projectId');
        if (!projectId) {
            toastr.error('شناسه پروژه سمت کلاینت یافت نشد!');
            return;
        }
        let data = [];
        $('#checklistForm input').each(function () {

            data.push({
                id: this.id,
                isDone: $(this).is(':checked')
            });
        });

        let currentStep = $('#checklistForm').attr('currentStep');
        let targetStep = $('#checklistForm').attr('targetStep');
        let stepTypeId = $('#checklistForm').attr('stepTypeId');
        let number = $('#checklistForm').attr('number');


        let checkListDoneCommand =
        {
            items: data,
            projectId: projectId,
            currentStep: currentStep,
            targetStep: targetStep
        };

        let btn = $(checklistSubmit);
        let defaultText = btn.html();
        function setDisable() {
            btn.attr('disabled', 'disabed');
            btn.html('لطفاً منتظر بمانید ...');
        }
        function setEnable(success) {
            btn.removeAttr('disabled');
            btn.html(defaultText);
            if (success) {
                showChangeStep(number, stepTypeId);
                showProjectReturns();
            } else {
                $(checklistCancel).trigger('click');
            }
        }
        setDisable();

        let method = 'PUT';
        let route;

        if (stepTypeId == DesignerSteps) {
            route = '/ProjectWorker/DesignerSetCheckListDone';
        } else if (stepTypeId == EditorSteps) {
            route = '/ProjectWorker/EditorSetCheckListDone';
        } else if (stepTypeId == AlbumSteps) {
            route = '/ProjectWorker/AlbumDesignerSetCheckListDone';
        }

        ajaxAuthCall(method, route, checkListDoneCommand, function (res) {
            if (res.success) {
                currentStepId = targetStep;
                currentStepByType[stepTypeId] = targetStep;
                setEnable(true);
                $('#checklistModal').modal('hide');
                toastr.success("ذخیره چک لیست با موفقیت انجام شد");

            } else {
                ShowError(res.message);
                setEnable(false);
            }
        }, function (err) {
            console.log(err);
            setEnable(false);
        });

    });

    checklistCancel.addEventListener('click', () => {

    });

    // اگه مودال بسته بشه بدون ثبت هم کارت برگرده
    document.getElementById('checklistModal').addEventListener('hidden.bs.modal', () => {

    });
}