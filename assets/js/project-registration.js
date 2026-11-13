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
let prefillFamilyId = '';
let prefillLocationId = 0;
let prefillHallId = 0;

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
        if (el && code) el.value = code;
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
        rentalCost: 0,
        duration: null,
        description: '',
        team: [],          // [{beneficiary:{id,title}, role:{id,title}, fee, desc}]
        equipments: [],     // [{equipment:{id,title}, cost, desc}]
        photos: [],        // [{code, desc, worker, file/needUpload}]
        videos: [],        // [{code, desc, worker, clipType}]
        albums: []
    };

    prefillDate = '';
    prefillTime = '';
    projectTimes.push(time);
    renderProjectTime(time);
    document.getElementById('emptyTimesState').style.display = 'none';
    setTimeout(() => {
        const el = document.getElementById(`time_date_${clientId}`);
        if (el) el.focus();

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
function escapeHtml(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function escapeAttr(str) { return escapeHtml(str); }
function renderProjectTime(timeData) {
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
                                id="time_location_${cid}"
                                onchange="onLocationChanged('${cid}')">
                            <option value="">انتخاب کنید...</option>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label" required>نام سالن</label>
                        <select class="form-select hall-select" 
                                id="time_hall_${cid}"
                                onchange="onHallChanged('${cid}')">
                            <option value="">انتخاب کنید...</option>
                        </select>
                    </div>
                    <div class="col-md-2">
                        <label class="form-label">هزینه اجاره لوکیشن</label>
                        <input type="number" class="form-control"
                               id="time_rental_${cid}"
                               placeholder="۰"
                               value="${timeData.rentalCost}"
                               onchange="updateTimeData('${cid}', 'rentalCost', this.value)" />
                    </div>
                </div>
            </div>
            
            <!-- بخش‌های تکمیلی -->
            <div class="time-sections-wrapper mt-4">
                
                <!-- بخش تیم اجرایی -->
                ${renderCollapsibleSection(cid, 'staffsActive', timeData.id, 'team', 'تیم اجرایی', 'users', `
                    <div class="team-inline-form" id="teamForm_${cid}">
                        <div class="team-columns-wrapper">
                            ${Object.keys(cacheUsersByRole).map(role => `
                                <div class="team-role-column">
                                    <div class="team-role-header">
                                        <i class="fas fa-${getRoleIcon(role)}"></i>
                                        ${getRoleTitle(role)}
                                    </div>
                                    <div class="team-members-container team-members-${cid}" id="team${role}_${cid}">
                                    </div>
                                    <select class="form-select form-select-sm team-member-select" 
                                            data-role="${role}" 
                                            data-time-id="${cid}"
                                            disabled>
                                        <option value="">انتخاب کنید...</option>
                                    </select>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `)}

                <!-- بخش عکس‌ها -->
                ${renderCollapsibleSection(cid, 'photosActive', timeData.id, 'photo', 'عکس‌ها', 'image', `
                    <div class="photo-inline-form" id="photoForm_${cid}">
                        <div class="row g-2">
                            <div class="col-md-2">
                                <label class="form-label">طراح</label>
                                <select class="form-select" id="photoDesigner_${cid}" disabled>
                                    <option value="">انتخاب طراح...</option>
                                </select>
                            </div>
                            <div class="col-md-2">
                                <label class="form-label">مدت زمان (دقیقه)</label>
                                <input type="number" oninput="updateTimeSummary()" class="form-control" id="photoDuration_${cid}" disabled>
                            </div>
                            <div class="col-md-2">
                                <label class="form-label">تعداد عکس انتخابی</label>
                                <input type="number" oninput="updateTimeSummary()" class="form-control" id="photoSelectedCount_${cid}" disabled>
                            </div>
                            <div class="col-md-2">
                                <label class="form-label">تعداد تم</label>
                                <input type="number" oninput="updateTimeSummary()" class="form-control" id="photoThemeCount_${cid}" disabled>
                            </div>
                            <div class="col-md-2">
                                <label class="form-label">تعداد شات</label>
                                <input type="number" oninput="updateTimeSummary()" class="form-control" id="photoShootCount_${cid}" disabled>
                            </div>
                             <div class="col-md-2">
                                <label class="form-label">تاریخ تحویل</label>
                                <input class="form-control datepicker selectedDateWithoutInitialValue"
                                       id="photoDeliveryDate_${cid}"
                                       placeholder="۱۴۰۵/۰۴/۰۳" />
                            </div>
                            <div class="col-md-6">
                                <label class="form-label">کد عکس‌ها</label>
                                <div class="input-group">
                                    <input type="text" class="form-control" id="photoCodesInput_${cid}" disabled>
                                    <input type="file" class="form-control form-control-sm d-none" id="folderPicker_${cid}" onchange=onFolderPickerChange("${cid}") webkitdirectory="" multiple=""">
                                    <button onclick="btnMultiPhotoAdd('${cid}')" type="button" class="btn btn-light-primary" disabled>
                                        <i class="fas fa-folder-open"></i>
                                    </button>
                                </div>
                                <div class="photo-tags-container mt-1" id="photoTags_${cid}"></div>
                            </div>
                            <div class="col-md-3">
                                <label class="form-label">برگه انتخاب عکس</label>
                                <input type="file" class="form-control form-control-sm d-none" id="photoFileInput_${cid}" accept="image/*" disabled onchange="handlePhotoFileSelect('${cid}')">
                                <div class="photo-preview-container" id="photoPreview_${cid}">
                                    ${getPreviewContainer(cid)}
                                </div>
                            </div>
                            <div class="col-md-3">
                                <label class="form-label">توضیحات طراح</label>
                                <textarea class="form-control form-control-sm" id="photoDesignerNote_${cid}" rows="2" disabled></textarea>
                            </div>
                        </div>
                    </div>
                `)}


                <!-- بخش فیلم‌ها -->
                ${renderCollapsibleSection(cid, 'videosActive', timeData.id, 'video', 'فیلم‌ها', 'video', `
                    <div class="d-flex justify-content-end mb-3">
                        <button type="button" class="btn btn-sm btn-light-danger"
                                onclick="openVideoModal('${cid}')"
                                id="btnAddVideo_${cid}"
                                disabled>
                            <i class="fas fa-plus"></i> افزودن
                        </button>
                    </div>
                    <ul class="video-list" id="videoList_${cid}">
                        <li class="empty-hint">فیلمی ثبت نشده</li>
                    </ul>
                `)}

                <!-- بخش آلبوم -->
                ${renderCollapsibleSection(cid, 'albumActive', timeData.id, 'album', 'اطلاعات آلبوم', 'book', `
                    <div class="album-inline-form" id="albumForm_${cid}">
                        <div class="row g-2">
                            <div class="col-md-2">
                                <label class="form-label">طراح آلبوم</label>
                                <select class="form-select" id="albumDesigner_${cid}" disabled>
                                    <option value="">انتخاب طراح...</option>
                                </select>
                            </div>
                            <div class="col-md-2">
                                <label class="form-label">سایز آلبوم</label>
                                <select class="form-select" id="albumSize_${cid}" disabled>
                                    <option value="">انتخاب سایز...</option>
                                </select>
                            </div>
                            <div class="col-md-2">
                                <label class="form-label">نوع آلبوم</label>
                                <select class="form-select" id="albumType_${cid}" disabled>
                                    <option value="">انتخاب نوع...</option>
                                </select>
                            </div>
                            <div class="col-md-2">
                                <label class="form-label">تعداد برگ</label>
                                <input type="number" oninput="updateTimeSummary()" class="form-control" id="albumPageCount_${cid}" disabled>
                            </div>
                            <div class="col-md-2">
                                <label class="form-label">برگ اضافی</label>
                                <input type="number" oninput="updateTimeSummary()" class="form-control" id="albumExtraPage_${cid}" disabled>
                            </div>
                             <div class="col-md-2">
                                <label class="form-label">تاریخ تحویل آلبوم</label>
                                <input class="form-control datepicker selectedDateWithoutInitialValue"
                                       id="albumDeliveryDate_${cid}"
                                       placeholder="۱۴۰۵/۰۴/۰۳" />
                            </div>
                            <div class="col-12">
                                <label class="form-label">توضیحات طراح آلبوم</label>
                                <textarea class="form-control"  id="albumDesignerNote_${cid}" rows="2" disabled></textarea>
                            </div>
                        </div>
                    </div>
                `)}

                <!-- بخش تجهیزات -->
                ${renderCollapsibleSection(cid, 'equipmentsActive', timeData.id, 'equipment', 'تجهیزات استفاده شده', 'camera', `
                    <div class="d-flex justify-content-end mb-3">
                        <button type="button" class="btn btn-sm btn-light-warning"
                                onclick="openEquipmentModal('${cid}')"
                                id="btnAddEquipment_${cid}"
                                disabled>
                            <i class="fas fa-plus"></i> افزودن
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
    fillPhotoInfo(timeData);
    fillAlbumInfo(timeData);
    initDatepicker(`#time_date_${cid}`);
    $(`#time_date_${cid}`).val(timeData.date);
    initDatepicker(`#photoDeliveryDate_${cid}`);
    initDatepicker(`#albumDeliveryDate_${cid}`);

    initPhotoTagInput(timeData);
    initTeamForm(cid);
    setSwitchsState(timeData);
    renderVideos(cid);
    renderEquipments(cid);
}

function setSwitchsState(timeData) {
    const cid = timeData.clientId;
    const timeId = timeData.id;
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
        document.getElementById(`photoDesigner_${cid}`).value = photo.designer?.id;
        document.getElementById(`photoDuration_${cid}`).value = photo.duration;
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
        document.getElementById(`albumDesigner_${cid}`).value = album.designer?.id;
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
                            id="toggleBtn_${sectionName}_${timeId}">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <div class="section-title">
                        <i class="fas fa-${icon}"></i>
                        <span>${title}</span>
                    </div>
                </div>
                <div class="form-check form-switch form-check-custom">
                    <input class="form-check-input" type="checkbox" ${(active ? 'checked="checked"' : '')} 
                           id="switch_${sectionName}_${timeId}"
                           onchange="toggleSectionEnabled('${cid}','${fieldName}','${timeId}', '${sectionName}', this.checked)">
                    <label class="form-check-label text-muted" for="switch_${sectionName}_${timeId}">
                        فعال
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
function toggleMainTimeCard(timeId) {
    const body = document.getElementById(`mainBody_${timeId}`);
    const btn = document.querySelector(`#mainToggle_${timeId} i`);

    if (body.style.display === 'none') {
        body.style.display = 'block';
        btn.classList.remove('fa-chevron-left');
        btn.classList.add('fa-chevron-down');
    } else {
        body.style.display = 'none';
        btn.classList.remove('fa-chevron-down');
        btn.classList.add('fa-chevron-left');
    }
}

// توگل باز/بسته شدن بخش
function toggleSection(timeId, sectionName) {
    const body = document.getElementById(`body_${sectionName}_${timeId}`);
    const btn = document.querySelector(`#toggleBtn_${sectionName}_${timeId} i`);
    const isEnabled = document.getElementById(`switch_${sectionName}_${timeId}`).checked;

    if (!isEnabled) return; // اگر غیرفعال است، اجازه باز شدن ندهیم

    if (body.style.display === 'none') {
        body.style.display = 'block';
        btn.classList.remove('fa-chevron-left');
        btn.classList.add('fa-chevron-down');
    } else {
        body.style.display = 'none';
        btn.classList.remove('fa-chevron-down');
        btn.classList.add('fa-chevron-left');
    }
}

// فعال/غیرفعال کردن بخش
function toggleSectionEnabled(cid, fieldName, timeId, sectionName, isEnabled) {
    const body = document.getElementById(`body_${sectionName}_${timeId}`);
    const section = document.getElementById(`section_${sectionName}_${timeId}`);
    const toggleBtn = document.getElementById(`toggleBtn_${sectionName}_${timeId}`);

    if (isEnabled) {
        section.classList.add('section-enabled');
        toggleBtn.disabled = false;
        body.style.display = 'block';
        // فعال کردن فیلدها
        body.querySelectorAll('input, select, textarea, button').forEach(el => el.disabled = false);
    } else {
        section.classList.remove('section-enabled');
        toggleBtn.disabled = true;
        body.style.display = 'none';
        // غیرفعال کردن فیلدها
        body.querySelectorAll('input, select, textarea, button').forEach(el => el.disabled = true);
    }

    updateTimeData(cid, fieldName, isEnabled)
}

function getRoleIcon(role) {
    return TeamRoleInfo.find(x => x.key == role)?.icon || 'user';
}

function getRoleTitle(role) {
    return TeamRoleInfo.find(x => x.key == role)?.title || role;
}

function updateTimeSummary() {
    const bar = document.getElementById('projectTimesSummary');
    if (!bar) return;

    const items = [];

    let totalSelectedCount = 0;
    let totalThemeCount = 0;
    let totalShootCount = 0;
    let totalPhotoDuration = 0;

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
        const tid = time.id;

        // ── عکس‌ها ──
        totalSelectedCount += parseFloat(document.getElementById(`photoSelectedCount_${tid}`)?.value) || 0;
        totalThemeCount += parseFloat(document.getElementById(`photoThemeCount_${tid}`)?.value) || 0;
        totalShootCount += parseFloat(document.getElementById(`photoShootCount_${tid}`)?.value) || 0;
        totalPhotoDuration += parseFloat(document.getElementById(`photoDuration_${tid}`)?.value) || 0;

        // ── فیلم‌ها ──
        if (time.videos?.length > 0) {
            totalVideos += time.videos.length;
            totalFinalDuration += time.videos.reduce((s, v) => s + (parseFloat(v.finalDuration) || 0), 0);
            totalClips += time.videos.reduce((s, v) => s + (parseInt(v.clipsCount) || 0), 0);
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

    // ── بخش عکس‌ها ──
    const photoItems = [];
    if (totalSelectedCount > 0) photoItems.push(`<span class="sum-item"><i class="fas fa-images"></i> ${totalSelectedCount} عکس</span>`);
    if (totalThemeCount > 0) photoItems.push(`<span class="sum-item"><i class="fas fa-palette"></i> ${totalThemeCount} تم</span>`);
    if (totalShootCount > 0) photoItems.push(`<span class="sum-item"><i class="fas fa-crosshairs"></i> ${totalShootCount} شوت</span>`);
    if (totalPhotoDuration > 0) photoItems.push(`<span class="sum-item"><i class="fas fa-clock"></i> ${totalPhotoDuration} دقیقه</span>`);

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
function updateTimeHeader(timeId) {
    const time = projectTimes.find(t => t.id === timeId);
    if (!time) return;

    const index = time.index;

    // دریافت مقادیر
    const date = document.getElementById(`time_date_${index}`).value;
    const timeValue = document.getElementById(`time_time_${index}`).value;
    const locationSelect = document.getElementById(`time_location_${index}`);
    const hallSelect = document.getElementById(`time_hall_${index}`);

    const location = locationSelect.options[locationSelect.selectedIndex]?.text || '';
    const hall = hallSelect.options[hallSelect.selectedIndex]?.text || '';

    // به‌روزرسانی داده‌ها
    time.date = date;
    time.time = timeValue;
    time.location = locationSelect.value;
    time.hall = hallSelect.value;

    // ساخت متن هدر
    const headerInfo = document.getElementById(`timeHeaderInfo_${timeId}`);

    const parts = [];
    if (date) parts.push(`📅 ${date}`);
    if (timeValue) parts.push(`🕐 ${timeValue}`);
    if (location && locationSelect.value) parts.push(`📍 ${location}`);
    if (hall && hallSelect.value) parts.push(`🏛️ ${hall}`);

    if (parts.length > 0) {
        headerInfo.innerHTML = parts.join(' <span class="mx-2">|</span> ');
    } else {
        headerInfo.innerHTML = '<span class="text-muted">اطلاعات تکمیل نشده</span>';
    }
}


function getTime(cid) { return projectTimes.find(t => t.clientId === cid); }

function validateTimeFields(cid) {
    const t = getTime(cid);
    if (!t) return false;

    let ok = true;
    const dateEl = document.getElementById(`time_date_${cid}`);
    const timeEl = document.getElementById(`time_time_${cid}`);
    const locEl = document.getElementById(`time_location_${cid}`);
    const halEl = document.getElementById(`time_hall_${cid}`);
    [dateEl, timeEl, locEl, halEl].forEach(el => {
        if (!el || !el.value) { el?.classList.add('is-invalid'); ok = false; }
        else el.classList.remove('is-invalid');
    });
    if (timeEl && timeEl.value && timeEl.value.length !== 5) { timeEl.classList.add('is-invalid'); ok = false; }
    return ok;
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
    if (confirm(`آیا از حذف تایم ${index + 1} اطمینان دارید؟`)) {
        projectTimes = projectTimes.filter(t => t.clientId !== cid);
        document.getElementById(`timeCard_${cid}`).remove();

        // نمایش empty state در صورت خالی بودن
        if (projectTimes.length === 0) {
            document.getElementById('emptyTimesState').style.display = 'block';
        }

        // به‌روزرسانی شماره‌گذاری
        reindexTimes();
    }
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
                            <select id="equipmentType_${cid}" class="form-select">
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">هزینه (تومان)</label>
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
}

function addEquipment(cid) {
    const el = document.getElementById(`equipmentType_${cid}`);
    if (!el.value) {
        showNotification('warning', 'لطفاً نوع تجهیزات را انتخاب کنید');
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
                <span class="equipment-name">${eq.equipment.title}</span>
                ${eq.desc ? `<span class="equipment-desc">${eq.desc}</span>` : ''}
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
    if (time) {
        time.equipments.splice(index, 1);
        renderEquipments(cid);
    }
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
                            <div class="col-md-5">
                                <label class="form-label required">عنوان فیلم</label>
                                <input type="text" id="videoCode_${cid}" class="form-control" />
                            </div>
                            <div class="col-md-5">
                                <label class="form-label">تدوینگر</label>
                                <select id="videoEditor_${cid}" class="form-select">
                                </select>
                            </div>
                             <div class="col-md-2">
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
                                <label class="form-label">تعداد کلیپ</label>
                                <select id="clipType_${cid}" class="form-select select2">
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
    initDatepicker(`#videoDeliveryDate_${cid}`);

}
function addVideo(cid) {
    const elEditor = document.getElementById(`videoEditor_${cid}`);
    const ed = { id: elEditor.value, title: elEditor.selectedOptions[0].text };

    const elClipType = document.getElementById(`clipType_${cid}`);
    const ct = elClipType.value ? { id: elClipType.value, title: elClipType.selectedOptions[0].text } : null;

    const code = document.getElementById(`videoCode_${cid}`).value;

    if (!code) {
        alert('لطفاً کد فیلم را وارد کنید');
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
                    <h6>عنوان: ${video.title}</h6>
                    <div class="video-meta">
                        ${video.editor?.title ? `<span><i class="fas fa-user"></i> ${video.editor.title}</span>` : ''}
                        ${video.videoLength ? `<span><i class="fas fa-clock"></i> ${video.videoLength} دقیقه</span>` : ''}
                        ${video.clipType?.title ? `<span><i class="fas fa-film"></i> ${video.clipType?.title} کلیپ</span>` : ''}
                        ${video.deliveryDate ? `<span><i class="fas fa-calendar-day"></i> تحویل: ${video.deliveryDate}</span>` : ''}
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
    if (time) {
        time.videos.splice(index, 1);
        renderVideos(cid);
        updateTimeSummary();
    }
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
            totalExpense += time.rentalCost || 0;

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
    const familyId = $('#project_familyDisplay').attr('data-id');
    if (!familyId) {
        showNotification('warning', 'لطفاً مشتری را انتخاب کنید');
        return;
    }

    const typeIds = ($('#projectTypeSelect').val() || []).map(Number);
    if (!typeIds.length) {
        showNotification('warning', 'لطفاً نوع خدمات را انتخاب کنید');
        return;
    }

    const codeEl = document.getElementById('project_code');
    const code = codeEl ? codeEl.value.trim() : '';
    if (!code) {
        showNotification('warning', 'کد پروژه را وارد کنید');
        return;
    }

    if (projectTimes.length === 0) {
        showNotification('warning', 'لطفاً حداقل یک تایم برای پروژه ثبت کنید');
        return;
    }


    for (let i = 0; i < projectTimes.length; i++) {
        if (!validateTimeFields(projectTimes[i].clientId)) {
            showNotification('warning', `لطفاً فیلدهای ضروری تایم ${i + 1} را تکمیل کنید`);
            return;
        }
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
            if (isUpdate) {
                await loadProjectAsync();
                await loadFinancialsAsync();
            } else {
                // reload as edit mode
                setTimeout(() => { window.location.href = `AddEditProject.aspx?id=${projectId}`; }, 800);
            }
        } else {
            showNotification('error', (res && res.message) || 'خطا در ذخیره پروژه');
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
            date: t.date,
            time: t.time,
            location: t.locationId ? { id: Number(t.locationId), title: '' } : null,
            hall: t.hallId ? { id: Number(t.hallId), title: '' } : null,
            rentalCost: t.rentalCost ? Number(t.rentalCost) : 0,
            staffsActive: t.staffsActive,
            team: t.team,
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
                duration: p.duration,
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

    let tags = (timeData.photos?.length ?? 0) === 1 ? timeData.photos[0].codes : [];

    input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const val = input.value.trim();
            if (val) {
                if (tags.includes(val)) {
                    showNotification('warning', 'این کد عکس قبلاً انتخاب شده است');
                } else {
                    tags.push(val);
                    input.value = '';
                    renderTags(cid, tags);
                }
            }
        }
    });

    window[`photoTags_${cid}`] = tags;

    renderTags(cid, tags);
}

function onFolderPickerChange(cid) {
    const files = event.target.files;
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
    tagsContainer.innerHTML = '';
    tags.forEach((tag, index) => {
        const span = document.createElement('span');
        span.className = 'photo-tag';
        span.innerHTML = `
                ${tag}
                <span class="remove-tag" onclick="removePhotoTag('${cid}', ${index})">×</span>
            `;
        tagsContainer.appendChild(span);
    });
    //hiddenInput.value = JSON.stringify(tags);

    // if (actionsBar) {
    //     actionsBar.style.display = tags.length > 0 ? 'block' : 'none';
    // }
}



// function clearAllPhotoTags(timeId) {
//     const tags = window[`photoTags_${timeId}`];
//     const renderTags = window[`renderPhotoTags_${timeId}`];

//     if (!tags || !renderTags) return;

//     if (confirm('آیا مطمئن هستید که می‌خواهید همه کدها حذف شوند؟')) {
//         tags.length = 0; // پاک کردن آرایه بدون تغییر reference
//         renderTags();
//     }
// }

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
    const duration = document.getElementById(`photoDuration_${cid}`)?.value;
    const selectCount = document.getElementById(`photoSelectedCount_${cid}`)?.value;
    const themeCount = document.getElementById(`photoThemeCount_${cid}`)?.value;
    const shotCount = document.getElementById(`photoShootCount_${cid}`)?.value;

    time.photos = [];
    time.photos.push({
        designer: designerId ? { id: Number(designerId), title: el.selectedOptions[0].text } : null,
        duration: duration || null,
        selectCount: selectCount ? Number(selectCount) : null,
        themeCount: themeCount ? Number(themeCount) : null,
        shotCount: shotCount ? Number(shotCount) : null,
        designerDescription: document.getElementById(`photoDesignerNote_${cid}`)?.value,
        deliveryDate: document.getElementById(`photoDeliveryDate_${cid}`)?.value || '',
        codes: window[`photoTags_${cid}`]
    });
}

function setTeamFormData(time) {
    const wrapper = document.querySelector('.team-columns-wrapper');
    const cid = time.clientId;
    const selectedMembers = [...wrapper.querySelectorAll(`.team-members-${cid} .team-member-badge`)]
        .map(badge => {
            const container = badge.closest(`.team-members-${cid}`);
            const feeInput = badge.querySelector('.fee-input');

            const roleTitle = TeamRoleInfo.find(x => x.key == feeInput.dataset.role)?.title;
            const roleId = TeamRoleInfo.find(x => x.key == feeInput.dataset.role)?.roleId;
            return {
                id: Number(badge.dataset.id),
                role: { id: roleId, title: roleTitle },
                beneficiary: { id: Number(badge.dataset.memberId), title: badge.querySelector('.badge-name').textContent.trim() },
                fee: Number(feeInput.value || 0),
            };
        });
    time.team = selectedMembers;
}

function setAlbumFormData(time) {
    const timeId = time.clientId;
    const el = document.getElementById(`albumDesigner_${timeId}`);

    const designerId = el?.value;
    const sizeId = document.getElementById(`albumSize_${timeId}`)?.value;
    const typeId = document.getElementById(`albumType_${timeId}`)?.value;
    const sheetCount = document.getElementById(`albumPageCount_${timeId}`)?.value;
    const extraSheetCount = document.getElementById(`albumExtraPage_${timeId}`)?.value;

    time.albums = [];
    time.albums.push({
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

        const filteredMembers = cacheUsersByRole[role];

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
    for (var i = 0; i < time.team.length; i++) {
        const staff = time.team[i];
        const role = TeamRoleInfo.find(x => x.roleId == staff.role.id).key;
        addTeamMember(staff.id, cid, role, staff.beneficiary.id, staff.fee);
    }

}

// اضافه کردن عضو تیم
function addTeamMember(id, cid, role, memberId, fee = 0) {

    const container = document.getElementById(`team${capitalizeFirst(role)}_${cid}`);
    const member = cacheUsersByRole[role].find(m => m.id == memberId);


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
    badge.innerHTML = `
        <div class="badge-top">
            <span class="badge-name" title="${member.title}">${member.title}</span>
            <button type="button" class="remove-team-member"
                    onclick="removeTeamMember('${cid}', '${role}', ${memberId})"
                    title="حذف">
                <i class="fas fa-times"></i>
            </button>
        </div>
        <div class="badge-fee">
            <input type="number"
                   class="fee-input"
                   data-member-id="${memberId}"
                   data-role="${role}"
                   placeholder="حق‌الزحمه"
                   min="0"
                   value="${fee}"
                   onchange="updateTimeSummary()"
                   oninput="formatFeeInput(this)" />
        </div>
    `;

    container.appendChild(badge);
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


// ─────────────────────────────────────────────────────────
// رندر لاگ‌ها
// ─────────────────────────────────────────────────────────
function renderLogs(logs) {
    const container = document.getElementById('logContainer');
    const emptyHint = document.getElementById('logEmpty');

    if (!logs || logs.length === 0) {
        container.innerHTML = '';
        emptyHint.style.display = 'block';
        return;
    }

    emptyHint.style.display = 'none';

    container.innerHTML = logs.map(log => {
        const logClass = `log-${log.logType.toLowerCase()}`;
        const icon = getLogIcon(log.logType);
        const canDelete = log.canDelete;

        return `
            <div class="log-card ${logClass}">
                <div class="log-header">
                    <div class="d-flex align-items-center gap-3">
                        <span class="log-type ${logClass}">
                            <i class="${icon}"></i>
                            ${log.logTypeTitle}
                        </span>
                        <span class="log-date">
                            <i class="far fa-clock"></i>
                            ${log.jalaliDate} · ${log.time}
                        </span>
                    </div>
                    ${canDelete ? `
                        <button class="btn btn-sm btn-icon btn-light-danger btn-delete-log"
                                data-log-id="${log.id}"
                                title="حذف لاگ">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    ` : ''}
                </div>
                <div class="log-text">${log.logText}</div>
                <div class="log-footer">
                    <i class="far fa-user"></i>
                    ${log.createdBy}
                </div>
            </div>
        `;
    }).join('');

    // اتصال دکمه‌های حذف
    container.querySelectorAll('.btn-delete-log').forEach(btn => {
        btn.addEventListener('click', function () {
            confirmDeleteLog(this.dataset.logId);
        });
    });
}

// ─────────────────────────────────────────────────────────
// رندر پیامک‌ها
// ─────────────────────────────────────────────────────────
function renderSMS(smsList) {
    const container = document.getElementById('smsContainer');
    const emptyHint = document.getElementById('smsEmpty');

    if (!smsList || smsList.length === 0) {
        container.innerHTML = '';
        emptyHint.style.display = 'block';
        return;
    }

    emptyHint.style.display = 'none';

    container.innerHTML = smsList.map(sms => {
        const statusClass = `status-${sms.status.toLowerCase()}`;
        const statusText = getSMSStatusText(sms.status);

        return `
            <div class="sms-card">
                <div class="sms-header">
                    <span class="sms-type-badge">
                        <i class="fas fa-tag"></i>
                        ${sms.messageType}
                    </span>
                    <span class="sms-status ${statusClass}">${statusText}</span>
                </div>
                <div class="sms-phone">
                    <i class="fas fa-mobile-alt"></i>
                    ${sms.phoneNumber}
                </div>
                <div class="sms-text">${sms.messageText}</div>
                <div class="sms-meta">
                    <span class="sms-meta-item">
                        <i class="far fa-user"></i>
                        ${sms.sender}
                    </span>
                    <span class="sms-meta-item">
                        <i class="far fa-clock"></i>
                        ثبت: ${sms.registeredDate} · ${sms.registeredTime}
                    </span>
                    ${sms.sentDate ? `
                        <span class="sms-meta-item">
                            <i class="far fa-paper-plane"></i>
                            ارسال: ${sms.sentDate} · ${sms.sentTime}
                        </span>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
}

// ─────────────────────────────────────────────────────────
// توابع کمکی
// ─────────────────────────────────────────────────────────
function getLogIcon(type) {
    const icons = {
        'info': 'fas fa-info-circle',
        'warning': 'fas fa-exclamation-triangle',
        'error': 'fas fa-times-circle',
        'success': 'fas fa-check-circle'
    };
    return icons[type.toLowerCase()] || 'fas fa-circle';
}

function getSMSStatusText(status) {
    const statuses = {
        'sent': 'ارسال شده',
        'pending': 'در انتظار',
        'failed': 'ناموفق'
    };
    return statuses[status.toLowerCase()] || status;
}

// ─────────────────────────────────────────────────────────
// مودالثبت لاگ
// ─────────────────────────────────────────────────────────
function onBtnAddLogClicked() {
    const form = document.getElementById('kt_modal_add_log_form');
    if (form) {
        form.reset();
        document.getElementById('logText').classList.remove('is-invalid');
    }
    new bootstrap.Modal(document.getElementById('kt_modal_add_log')).show();
}

document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('kt_modal_add_log_form');
    if (!form) return;

    form.addEventListener('submit', async function (e) {
        e.preventDefault();

        const submitBtn = document.getElementById('kt_modal_add_log_submit');
        const logTextEl = document.getElementById('logText');
        const logText = logTextEl.value.trim();

        // اعتبارسنجی
        if (logText.length < 10) {
            logTextEl.classList.add('is-invalid');
            return;
        }
        logTextEl.classList.remove('is-invalid');

        // لودینگ
        submitBtn.disabled = true;
        submitBtn.querySelector('.indicator-label').classList.add('d-none');
        submitBtn.querySelector('.indicator-progress').classList.remove('d-none');

        try {
            const response = await fetch(`/api/projects/${window.currentProjectId}/logs`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ logText })
            });

            if (!response.ok) throw new Error('خطا در ثبت لاگ'); Swal.fire({
                icon: 'success',
                title: 'ثبت شد',
                timer: 2000,
                timerProgressBar: true,
                showConfirmButton: false
            });

            bootstrap.Modal.getInstance(
                document.getElementById('kt_modal_add_log')
            ).hide();

            await loadProjectLogs(window.currentProjectId);
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'خطا', text: error.message });
        } finally {
            submitBtn.disabled = false;
            submitBtn.querySelector('.indicator-label').classList.remove('d-none');
            submitBtn.querySelector('.indicator-progress').classList.add('d-none');
        }
    });
});

// ─────────────────────────────────────────────────────────
// حذف لاگ
// ─────────────────────────────────────────────────────────
async function confirmDeleteLog(logId) {
    const result = await Swal.fire({
        title: 'حذف لاگ؟',
        text: 'این عملیات قابل بازگشت نیست.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'بله، حذف شود',
        cancelButtonText: 'انصراف'
    });

    if (!result.isConfirmed) return;

    try {
        const response = await fetch(
            `/api/projects/${window.currentProjectId}/logs/${logId}`,
            { method: 'DELETE' }
        );

        if (!response.ok) throw new Error('خطا در حذف لاگ'); Swal.fire({
            icon: 'success',
            title: 'حذف شد',
            timer: 2000,
            timerProgressBar: true,
            showConfirmButton: false
        });

        await loadProjectLogs(window.currentProjectId);

    } catch (error) {
        Swal.fire({ icon: 'error', title: 'خطا', text: error.message });
    }
}

// ─────────────────────────────────────────────────────────
// بارگذاری لاگ‌ها از API
// ─────────────────────────────────────────────────────────
async function loadProjectLogs(projectId) {
    try {
        const response = await fetch(`/api/projects/${projectId}/logs`);
        if (!response.ok) throw new Error('خطا در دریافت لاگ‌ها');
        const logs = await response.json();
        renderLogs(logs);
    } catch (error) {
        console.error('Error loading logs:', error);
        document.getElementById('logEmpty').style.display = 'block';
    }
}
// ─── داده‌های نمونه لاگ‌ها ───
const sampleLogs = [
    {
        id: 1,
        logType: 'info',
        logTypeTitle: 'اطلاعات',
        logText: 'پروژه با موفقیت ثبت شد و اطلاعات اولیه وارد سیستم گردید.',
        createdBy: 'علی رضایی',
        createdById: 3,
        jalaliDate: '۱۴۰۵/۰۴/۱۵',
        time: '۰۹:۳۰',
        canDelete: true
    },
    {
        id: 2,
        logType: 'success',
        logTypeTitle: 'موفقیت',
        logText: 'قرارداد توسط مشتری امضاء شد و پیش‌پرداخت واریز گردید.',
        createdBy: 'سارا احمدی',
        createdById: 5,
        jalaliDate: '۱۴۰۵/۰۴/۱۴',
        time: '۱۴:۱۵',
        canDelete: false
    },
    {
        id: 3,
        logType: 'warning',
        logTypeTitle: 'هشدار',
        logText: 'مشتری درخواست تغییر تاریخ مراسم را داشته، هماهنگی با تیم انجام شود.',
        createdBy: 'محمد کریمی',
        createdById: 1,  // ← این یکی متعلق به کاربر جاری است (دکمه حذف نشان می‌دهد)
        jalaliDate: '۱۴۰۵/۰۴/۱۳',
        time: '۱۱:۴۵',
        canDelete: true
    },
    {
        id: 4,
        logType: 'error',
        logTypeTitle: 'خطا',
        logText: 'مشکل در دریافت فایل‌های ارسالی مشتری — فایل‌ها ناقص بودند.',
        createdBy: 'محمد کریمی',
        createdById: 1,
        jalaliDate: '۱۴۰۵/۰۴/۱۲',
        time: '۱۶:۰۰',
        canDelete: false
    }
];

// ─── داده‌های نمونه پیامک‌ها ───
const sampleSMS = [
    {
        id: 1,
        messageType: 'تأیید رزرو',
        phoneNumber: '09123456789',
        messageText: 'مشتری گرامی، رزرو شما برای تاریخ ۱۴۰۵/۰۵/۱۰ با موفقیت ثبت شد. با تشکر.',
        sender: 'سیستم',
        registeredDate: '۱۴۰۵/۰۴/۱۵',
        registeredTime: '۰۹:۳۱',
        sentDate: '۱۴۰۵/۰۴/۱۵',
        sentTime: '۰۹:۳۲',
        status: 'sent'
    },
    {
        id: 2,
        messageType: 'یادآوری پرداخت',
        phoneNumber: '09187654321',
        messageText: 'مبلغ ۵،۰۰۰،۰۰۰ تومان بابت قسط دوم تا تاریخ ۱۴۰۵/۰۴/۲۰ پرداخت گردد.',
        sender: 'علی رضایی',
        registeredDate: '۱۴۰۵/۰۴/۱۴',
        registeredTime: '۱۰:۰۰',
        sentDate: '۱۴۰۵/۰۴/۱۴',
        sentTime: '۱۰:۰۱',
        status: 'sent'
    },
    {
        id: 3,
        messageType: 'اطلاع‌رسانی',
        phoneNumber: '09351112233',
        messageText: 'عکس‌های شما آماده شد. جهت دریافت فایل‌ها باما تماس بگیرید.',
        sender: 'سیستم',
        registeredDate: '۱۴۰۵/۰۴/۱۵',
        registeredTime: '۱۱:۰۰',
        sentDate: null,
        sentTime: null,
        status: 'pending'
    },
    {
        id: 4,
        messageType: 'تبریک',
        phoneNumber: '09209998877',
        messageText: 'سالگرد ازدواجتان مبارک! همیشه شاد و سرشار از عشق باشید.',
        sender: 'سارا احمدی',
        registeredDate: '۱۴۰۵/۰۴/۱۳',
        registeredTime: '۰۸:۰۰',
        sentDate: '۱۴۰۵/۰۴/۱۳',
        sentTime: '۰۸:۰۵',
        status: 'failed'
    }
];
renderLogs(sampleLogs);
renderSMS(sampleSMS);

function updateCustomerBalance(balance) {
    const balanceDisplay = document.getElementById('customerBalanceDisplay');
    const balanceAmount = document.getElementById('balanceAmount');

    if (balance > 0) {
        // اگر بدهی دارد
        balanceAmount.textContent = balance.toLocaleString('fa-IR');
        balanceDisplay.classList.remove('d-none');
    } else {
        // تسویه شده - مخفی کن
        balanceDisplay.classList.add('d-none');
    }
}

// مثال استفاده:
updateCustomerBalance(0); // نمایش بدهی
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
            <button type="button" class="btn btn-sm btn-light-primary w-100" onclick="showNotification('warning', 'این قابلیت در آپدیت بعدی اضافه خواهد شد');" id="photoUploadBtn_${timeId}">
                <i class="fas fa-upload"></i> انتخاب عکس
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
    if (!form) return;
    const submitBtn = document.getElementById('kt_modal_add_log_submit');
    submitBtn.addEventListener('click', function () {
        const logTextEl = document.getElementById('logText');
        const text = logTextEl.value.trim();
        if (text.length < 10) { logTextEl.classList.add('is-invalid'); return; }
        logTextEl.classList.remove('is-invalid');

        submitBtn.disabled = true;
        submitBtn.querySelector('.indicator-label').classList.add('d-none');
        submitBtn.querySelector('.indicator-progress').classList.remove('d-none');

        ajaxPost('/Project/CreateLog', { projectId: Number(projectId), text: text }, function (res) {
            submitBtn.disabled = false;
            submitBtn.querySelector('.indicator-label').classList.remove('d-none');
            submitBtn.querySelector('.indicator-progress').classList.add('d-none');
            if (res && res.success) {
                bootstrap.Modal.getInstance(document.getElementById('kt_modal_add_log')).hide();
                showNotification('success', 'لاگ ثبت شد');
                loadLogsAsync();
            } else {
                showNotification('error', (res && res.message) || 'خطا در ثبت لاگ');
            }
        }, function () {
            submitBtn.disabled = false;
            submitBtn.querySelector('.indicator-label').classList.remove('d-none');
            submitBtn.querySelector('.indicator-progress').classList.add('d-none');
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
    cacheUsersByRole['Editor'].forEach(loc => sel.appendChild(new Option(loc.title, loc.id)));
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

    let rolesInfo = [];
    await ajaxGet('/Role/GetAllRoles', function (roles) {
        for (var i = 0; i < roles.length; i++) {
            const role = roles[i];
            rolesInfo.push({
                roleId: role.id,
                key: role.name,
                title: role.title,
                icon: TEAM_FRONT_INFO.find(x => x.key == role.name)?.icon,
                endpoint: TEAM_FRONT_INFO.find(x => x.key == role.name)?.endpoint
            });
        }
    });

    TeamRoleInfo = rolesInfo.filter(col => col.endpoint);

    for (const col of TeamRoleInfo) {
        await ajaxGet(col.endpoint, function (users) {
            cacheUsersByRole[col.key] = users || [];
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
let TEAM_FRONT_INFO = [
    { key: 'Photographer', title: 'عکاس', icon: 'camera', endpoint: '/User/GetAllPhotographers' },
    { key: 'Videographer', title: 'فیلمبردار', icon: 'video', endpoint: '/User/GetAllVideographers' },
    { key: 'Editor', title: 'تدوینگر', icon: 'film', endpoint: '/User/GetAllEditors' },
    { key: 'Designer', title: 'طراح', icon: 'palette', endpoint: '/User/GetAllDesigners' },
    { key: 'Secretary', title: 'منشی', icon: 'clipboard', endpoint: '/User/GetAllSecretaries' },
    { key: 'Helishot', title: 'هلی شات - fpv', icon: 'clipboard', endpoint: '/User/GetAllHelishots' },
    { key: 'Crane', title: 'کرین', icon: 'clipboard', endpoint: '/User/GetAllCranes' },
];


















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
            prefillFamilyId = schedule.familyId;
            prefillLocationId = schedule.location?.id;
            prefillHallId = schedule.hall?.id;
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
    await Promise.all([loadInvoicesAsync(), loadPaymentsAsync()]);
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

function renderInvoices(invoices) {
    const total = invoices.reduce((s, i) => s + (Number(i.price) || 0), 0);
    const discount = invoices.reduce((s, i) => s + (Number(i.discount) || 0), 0);
    const payable = invoices.reduce((s, i) => s + (Number(i.finalPrice) || 0), 0);
    setCurrencyText('sumInvoices', total);
    setCurrencyText('sumDiscounts', discount);
    setCurrencyText('sumPayable', payable);

    const list = document.getElementById('invoiceList');
    const empty = document.getElementById('invoiceEmpty');
    if (!invoices.length) { list.innerHTML = ''; toggleEmpty('invoiceEmpty', true, 'فاکتوری ثبت نشده'); return; }
    toggleEmpty('invoiceEmpty', false);
    list.innerHTML = invoices.map(inv => `
        <li class="d-flex justify-content-between align-items-center py-2 border-bottom">
            <div>
                <span class="fw-bold">#${escapeHtml(inv.code || inv.id)}</span>
                <small class="text-muted ms-2">${escapeHtml(convertEnglishToPersianNumbers(inv.date || ''))}</small>
            </div>
            <div class="d-flex align-items-center gap-2">
                <span class="fw-bold">${toValidCurrency(inv.price)}</span>
                ${Number(inv.discount) > 0 ? `<span class="badge bg-danger">تخفیف ${toValidCurrency(inv.discount)}</span>` : ''}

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
    // refresh customer balance from invoice totals is NOT authoritative — server balance is.
}


async function showInvoiceDetailAsync(id) {

    $('#invoiceDetailBody').html('<div class="text-center"><span class="spinner-border"></span></div>');
    new bootstrap.Modal('#modalInvoiceDetail').show();

    const query = `?id=${id}`;
    await ajaxGet('/Invoice/Get' + query, function (res) {

        if (!res.success) {
            ShowError(res.message);
            return;
        }
        var inv = res.data;
        var items = inv.invoiceDetails;

        var rows = items.map(item => `
            <tr>
                <td>${item.productTitle}</td>
                <td>${item.count}</td>
                <td>${toValidCurrency(item.price)}</td>
                <td>${item.desc}</td>
                <td>${toValidCurrency(item.count * item.price)}</td>
            </tr>
        `).join('');

        let sumInvoice = 0;
        for (var i = 0; i < items.length; i++) {
            sumInvoice += (items[i].count * items[i].price);
        }

        $('#invoiceDetailBody').html(`
            <p><strong>فاکتور:</strong> ${inv.invoiceNumber} &nbsp;|&nbsp; <strong>تاریخ:</strong> ${convertEnglishToPersianNumbers(inv.date)}</p>
            <p><strong>توضیحات:</strong> ${inv.desc}</p>
            <table class="table table-bordered table-sm">
                <thead><tr><th>شرح</th><th>تعداد</th><th>قیمت واحد</th><th>توضیحات</th><th>جمع</th></tr></thead>
                <tbody>${rows}</tbody>
            </table>
            ${(
            inv.taxPercent == 0 ?
                `<div class="text-end"><strong>مبلغ نهایی: ${toValidCurrency(sumInvoice - inv.sumDiscount)}</strong></div>` :
                `<div class="text-end"><strong>مبلغ نهایی با احتساب مالیات: ${toValidCurrency(inv.finalPrice)}</strong></div>`
            )}
        `);
        // }).fail(function () {
        //     $('#invoiceDetailBody').html('<div class="alert alert-danger">خطا در دریافت اطلاعات</div>');
    });
}


function renderPayments(payments) {
    const sum = payments.reduce((s, p) => s + (Number(p.price) || 0), 0);
    setCurrencyText('sumPayments', sum);
    // remaining debt = invoice payable - payments (informational)
    const payable = readCurrencyNumber('sumPayable');
    const remaining = Math.max(0, payable - sum);
    setCurrencyText('remainingDebt', remaining);

    const list = document.getElementById('paymentList');
    if (!payments.length) { list.innerHTML = ''; toggleEmpty('paymentEmpty', true, 'پرداختی ثبت نشده'); return; }
    toggleEmpty('paymentEmpty', false);
    list.innerHTML = payments.map(p => `
        <li class="d-flex justify-content-between align-items-center py-2 border-bottom">
            <div>
                <span class="fw-bold">${toValidCurrency(p.price)}</span>
                <small class="text-muted ms-2">${escapeHtml(p.payType || '')}</small>
                ${p.trackingCode ? `<small class="text-muted">کد: ${escapeHtml(p.trackingCode)}</small>` : ''}
                <small class="text-muted d-block">${escapeHtml(convertEnglishToPersianNumbers(p.dateTime || ''))} · ${escapeHtml(p.creator || '')}</small>
            </div>
            <button class="btn btn-icon btn-sm btn-light-danger" onclick="deletePayment(${p.id})" title="حذف">
                <i class="fas fa-trash fs-7"></i>
            </button>
        </li>`).join('');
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
    loadInvoicesAsync().then(() => refreshCustomerBalanceAsync());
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
            loadPaymentsAsync().then(() => refreshCustomerBalanceAsync());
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
            await loadInvoicesAsync();
            await refreshCustomerBalanceAsync();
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
            await loadPaymentsAsync();
            await refreshCustomerBalanceAsync();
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
    if (amount) amount.textContent = (Number(balance) || 0).toLocaleString('fa-IR');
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
    // so non-admins get 403 -> auto logout. We avoid even calling it.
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

    // re-init family selector with the project's family
    setupFamilySelector('project_family', d.familyId, onFamilyChanged);

    $('#projectTypeSelect').val(d.projectTypeIds && d.projectTypeIds.length ? d.projectTypeIds : [d.projectTypeId]).trigger('change');
    $('#ProjectDescription').val(d.description || '');
    $('#project_code').val(d.projectCode || '');
    $('#urgentCheckbox').prop('checked', !!d.isForce);

    // customer balance
    if (typeof d.customerDebitBalance !== 'undefined') {
        familyDebitPrice = Number(d.customerDebitBalance) || 0;
        updateCustomerBalance(familyDebitPrice);
    }

    // rules notification block (shown only when the project type defines rules)
    fillRulesBlock(d);

    // project times (nested tree)
    projectTimes = [];
    document.getElementById('projectTimesContainer').innerHTML = '';
    (d.projectTimes || []).forEach(pt => {
        const clientId = 't_' + (nextClientId++);
        const time = {
            clientId,
            id: pt.id,
            date: pt.date || '',
            time: pt.time || '',
            locationId: pt.location?.id ? String(pt.location.id) : '',
            hallId: pt.hall?.id ? String(pt.hall.id) : '',
            rentalCost: pt.rentalCost,
            duration: pt.duration ?? null,
            description: pt.description || '',
            staffsActive: pt.staffsActive,
            team: (pt.team || []).map(b => ({
                id: b.id,
                beneficiary: b.beneficiary,
                role: b.role,
                fee: Number(b.fee) || 0,
                desc: b.desc || ''
            })),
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
                duration: p.duration,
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
                designer: f.designer, size: f.size, type: f.type,
                sheetCount: f.sheetCount, extraSheetCount: f.extraSheetCount,
                designerDescription: f.designerDescription,
                deliveryDate: f.deliveryDate || ''
            }))
        };

        projectTimes.push(time);
        renderProjectTime(time);
        // restore selects values after render populated options
        if (time.locationId) {
            const hallId = time.hallId;
            document.getElementById(`time_location_${clientId}`).value = time.locationId;
            onLocationChanged(clientId);
            if (hallId) {
                document.getElementById(`time_hall_${clientId}`).value = hallId;
            }
        }
    });
    if (projectTimes.length === 0) document.getElementById('emptyTimesState').style.display = 'block';
    else document.getElementById('emptyTimesState').style.display = 'none';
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

async function loadSmsAsync() {
    // SMS history is not a separate endpoint in the current API surface; left empty intentionally.
    const container = document.getElementById('smsContainer');
    if (container) container.innerHTML = '<div class="empty-hint" id="smsEmpty">پیامکی ارسال نشده</div>';
}

function setCurrencyText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = toValidCurrency(val);
}


function onFamilyChanged() {

}
function toValidCurrency(value) {
    const n = Number(value) || 0;
    return n.toLocaleString('fa-IR') + ` ${getCurrency()}`;
}
function toggleEmpty(emptyId, show, msg) {
    const el = document.getElementById(emptyId);
    if (!el) return;
    el.style.display = show ? 'block' : 'none';
    if (show && msg) el.textContent = msg;
}

function readCurrencyNumber(id) {
    // parses currency text back to number (best effort)
    const el = document.getElementById(id);
    if (!el) return 0;
    const digits = convertPersianToEnglishNumbers(el.textContent).replace(/[^0-9]/g, '');
    return Number(digits) || 0;
}









function fillPhotoDesignerSelect(cid) {
    const sel = document.getElementById(`photoDesigner_${cid}`);
    if (!sel) return;
    sel.querySelectorAll('option:not([value=""])').forEach(o => o.remove());
    cacheUsersByRole['Designer'].forEach(x => sel.appendChild(new Option(x.title, x.id)));
}

function fillAlbumDesignerSelect(cid) {
    const sel = document.getElementById(`albumDesigner_${cid}`);
    if (!sel) return;
    sel.querySelectorAll('option:not([value=""])').forEach(o => o.remove());
    cacheUsersByRole['Designer'].forEach(x => sel.appendChild(new Option(x.title, x.id)));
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
let currentStepId = 0;

function changeProjectStatus(statusId, number, isClicked) {
    if (isClicked) {
        showProgress();
        let changeProjectStatusCommand =
        {
            id: projectId,
            statusId: statusId
        };

        let route = '/Project/ChangeStatus';
        ajaxAuthCall('PATCH', route, changeProjectStatusCommand, function (res) {
            hideProgress();
            if (!res.success) {
                ShowError(res.message);
                return;
            }
            toastr.success('تغییر وضعیت پروژه ذخیره شد');
            showChangeProjectStatus(number);
            setTimeout(function () {
                window.location.reload();
            }, 59);
        });
    } else {
        showChangeProjectStatus(number);
    }
}

function showChangeProjectStatus(number) {
    const allSteps = document.querySelectorAll('.status-step');
    const selectedStep = document.querySelector(`.status-step[data-status="${number}"]`);
    const selectedOrder = parseInt(selectedStep.getAttribute('data-order'));

    // ریست همه
    allSteps.forEach(step => {
        step.classList.remove('active', 'completed');
        const circle = step.querySelector('.status-circle');
        const title = step.querySelector('h6');
        const number = circle.querySelector('span');

        circle.style.width = '50px';
        circle.style.height = '50px';
        circle.style.background = step.color;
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
            circle.style.background = step.color;
            number.style.color = 'white';
            title.style.color = step.color;
        }
    });

    // فعال کردن وضعیت فعلی
    selectedStep.classList.add('active');
    const activeCircle = selectedStep.querySelector('.status-circle');
    const activeNumber = activeCircle.querySelector('span');
    const activeTitle = selectedStep.querySelector('h6');
    let selectedItem = statusColors[number - 1];

    activeCircle.style.background = selectedItem.color;
    activeNumber.style.color = 'white';
    activeTitle.style.color = '#181C32';

    // به‌روزرسانی خط پیشرفت
    const progressLine = document.getElementById('progress_line');
    const progressPercent = ((selectedOrder - 1) / (allSteps.length - 1)) * 100;
    progressLine.style.width = progressPercent + '%';

    // تغییر رنگ خط پیشرفت بر اساس وضعیت
    if (selectedItem.failed) {
        progressLine.style.background = selectedItem.color;
    } else if (selectedItem.isSuccess) {
        progressLine.style.background = selectedItem.color;
    } else {
        progressLine.style.background = 'linear-gradient(to left, ' + selectedItem.color + ', #50CD89)';
    }
}

async function getStatusesAsync(projectStatusId) {
    let html =
        `
 <!-- خط پیشرفت پس‌زمینه -->
 <div class="position-absolute top-50 start-0 translate-middle-y" style="height: 6px; background: #E4E6EF; z-index: 0; width: calc(100% - 80px); right: 40px;"></div>

 <!-- خط پیشرفت رنگی (تا وضعیت فعلی) -->
 <div class="position-absolute top-50 start-0 translate-middle-y" id="progress_line" style="height: 6px; background: linear-gradient(to left, #3E97FF, #50CD89); z-index: 0; width: 0%; right: 40px; transition: width 0.5s ease;"></div>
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
 <div class="status-step text-center position-relative" data-status="${number}" data-order="${number}" onclick="changeProjectStatus(${item.id},${number}, true)" style="z-index: 1; flex: 1;">
     <div class="status-circle mx-auto mb-3 d-flex align-items-center justify-content-center"
         style="width: 50px; height: 50px; border-radius: 50%; background: ${item.color}; border: 4px solid #fff; cursor: pointer; transition: all 0.3s; box-shadow: 0 2px 8px rgba(0,0,0,0.15);">
         <span class="text-white fw-bold fs-5">${number}</span>
     </div>
     <h6 class="fw-semibold text-gray-800 mb-0">${item.title}</h6>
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
    if (currentStepId == 0) {
        currentStepId = stepId;
    }

    let html =
        `
<!-- خط پیشرفت پس‌زمینه -->
<div class="position-absolute top-50 start-0 translate-middle-y" style="height: 6px; background: #E4E6EF; z-index: 0; width: calc(100% - 80px); right: 40px;"></div>

<!-- خط پیشرفت رنگی (تا وضعیت فعلی) -->
<div class="position-absolute top-50 start-0 translate-middle-y" id="progress_step_line_${stepTypeId}" style="height: 6px; background: linear-gradient(to left, #3E97FF, #50CD89); z-index: 0; width: 0%; right: 40px; transition: width 0.5s ease;"></div>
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
        for (var i = 0; i < items.length; i++) {
            const number = i + 1;
            var item = items[i];
            html +=
                `
<div class="worker-step_${stepTypeId} text-center position-relative" data-status="${number}" data-order="${number}" onclick="changeStep(${item.id},${stepTypeId},${number}, true)" style="z-index: 1; flex: 1;">
    <div class="status-circle mx-auto mb-3 d-flex align-items-center justify-content-center"
        style="width: 50px; height: 50px; border-radius: 50%; background: ${item.color}; border: 4px solid #fff; cursor: pointer; transition: all 0.3s; box-shadow: 0 2px 8px rgba(0,0,0,0.15);">
        <span class="text-white fw-bold fs-5">${number}</span>
    </div>
    <h6 class="fw-semibold text-gray-800 mb-0">${item.title}</h6>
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

function changeStep(targetStepId, stepTypeId, number, isClicked) {
    if (isClicked) {
        showProgress();
        let changeStepCommand =
        {
            id: projectId,
            targetStepId: targetStepId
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
                                    <label for="${item.itemId}" class="form-check-label">${item.title}</label>
                                </div>
                            `
                ).join('');

                $('#checklistForm').attr('projectId', projectId);
                $('#checklistForm').attr('number', number);
                $('#checklistForm').attr('stepTypeId', stepTypeId);
                $('#checklistForm').attr('currentStep', currentStepId);
                $('#checklistForm').attr('targetStep', targetStepId);

                $('#checklistForm').html(htmlCheckList);

                const checklistForm = document.getElementById('checklistForm');
                checklistForm.reset();
                document.getElementById('checklistSubmit').disabled = true;

                const checklistModal = new bootstrap.Modal(document.getElementById('checklistModal'));
                checklistModal.show();
            } else {
                currentStepId = targetStepId;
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
            }

        });
    } else {
        showChangeStep(number, stepTypeId);
    }
}

function showChangeStep(number, stepTypeId) {
    const allSteps = document.querySelectorAll(`.worker-step_${stepTypeId}`);
    const selectedStep = document.querySelector(`.worker-step_${stepTypeId}[data-status="${number}"]`);
    const selectedOrder = parseInt(selectedStep.getAttribute('data-order'));

    // ریست همه
    allSteps.forEach(step => {
        step.classList.remove('active', 'completed');
        const circle = step.querySelector('.status-circle');
        const title = step.querySelector('h6');
        const number = circle.querySelector('span');

        circle.style.width = '50px';
        circle.style.height = '50px';
        circle.style.background = step.color;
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
            circle.style.background = step.color;
            number.style.color = 'white';
            title.style.color = step.color;
        }
    });

    // فعال کردن وضعیت فعلی
    selectedStep.classList.add('active');
    const activeCircle = selectedStep.querySelector('.status-circle');
    const activeNumber = activeCircle.querySelector('span');
    const activeTitle = selectedStep.querySelector('h6');
    let selectedItem = stepColors[number - 1];

    activeCircle.style.background = selectedItem.color;
    activeNumber.style.color = 'white';
    activeTitle.style.color = '#181C32';

    // به‌روزرسانی خط پیشرفت
    const progressLine = document.getElementById(`progress_step_line_${stepTypeId}`);
    const progressPercent = ((selectedOrder - 1) / (allSteps.length - 1)) * 100;
    progressLine.style.width = progressPercent + '%';


    progressLine.style.background = selectedItem.color;
    progressLine.style.background = 'linear-gradient(to left, ' + selectedItem.color + ', #50CD89)';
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