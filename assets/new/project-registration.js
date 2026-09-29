// ===== متغیرهای سراسری =====
let projectTimes = [];
let currentTimeIndex = 0;
let participants = [];
let equipments = [];
let videos = [];
let albumInfo = null;

// ===== مدیریت کلیدهای میانبر =====
document.addEventListener('DOMContentLoaded', function () {
    initializeShortcuts();
    initializeSelect2();
    loadInitialData();
    setupFamilySelector('project_family', null, null);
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
            openEquipmentModal();
        }
        // Alt + V: افزودن فیلم
        else if (e.altKey && e.key === 'v') {
            e.preventDefault();
            openVideoModal();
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

// ===== بارگذاری داده‌های اولیه =====
function loadInitialData() {
    // بارگذاری انواع پروژه
    loadProjectTypes();
    // دریافت آخرین کد پروژه
    getLastProjectCode();
}

// ===== ادامه فایل project-registration.js =====

function loadProjectTypes() {
    // داده‌های نمونه - در پروژه واقعی از API دریافت می‌شود
    const projectTypes = [
        { id: 1, title: 'عروسی' },
        { id: 2, title: 'نامزدی' },
        { id: 3, title: 'تولد' },
        { id: 4, title: 'عکس خانوادگی' },
        { id: 5, title: 'بارداری' },
        { id: 6, title: 'مهمانی' },
        { id: 7, title: 'فارغ‌التحصیلی' }
    ];

    const select = $('#projectTypeSelect');
    select.empty();

    projectTypes.forEach(type => {
        const option = new Option(type.title, type.id, false, false);
        select.append(option);
    });

    select.trigger('change');
}


// ===== دریافت آخرین کد پروژه =====
function getLastProjectCode() {
    // در پروژه واقعی از API دریافت می‌شود
    // شبیه‌سازی تاخیر API
    setTimeout(() => {
        const lastCode = Math.floor(Math.random() * 9000) + 1000;
        document.getElementById('project_code').value = lastCode;
    }, 300);
}

// ===== شمارنده کاراکتر =====
function updateCharCounter(textareaId, counterId) {
    const textarea = document.getElementById(textareaId);
    const counter = document.getElementById(counterId);
    counter.textContent = textarea.value.length;
}

// ===== مدیریت تایم‌های پروژه =====
function addNewProjectTime() {
    const timeIndex = projectTimes.length;
    const timeId = `time_${Date.now()}`;

    const timeData = {
        id: timeId,
        index: timeIndex,
        date: '',
        time: '',
        location: '',
        hall: '',
        rentalCost: 0,
        participants: [],
        equipments: [],
        videos: [],
        album: null
    };

    projectTimes.push(timeData);
    renderProjectTime(timeData, timeIndex);

    // مخفی کردن empty state
    document.getElementById('emptyTimesState').style.display = 'none';

    // فوکوس روی اولین فیلد
    setTimeout(() => {
        document.getElementById(`time_date_${timeIndex}`).focus();
    }, 100);
}

function renderProjectTime(timeData, index) {
    const container = document.getElementById('projectTimesContainer');

    const timeCard = document.createElement('div');
    timeCard.className = 'project-time-card';
    timeCard.id = `timeCard_${timeData.id}`;
    timeCard.innerHTML = `
        <div class="time-card-header">
            <div class="time-card-number">
                <i class="fas fa-calendar-check"></i>
                <span>تایم ${index + 1}</span>
            </div>
            <div class="time-card-info" id="timeHeaderInfo_${timeData.id}">
                <span class="text-muted">اطلاعات تکمیل نشده</span>
            </div>
            <div class="time-card-actions">
                <button type="button" class="btn btn-sm btn-icon btn-light" 
                        onclick="toggleMainTimeCard('${timeData.id}')"
                        id="mainToggle_${timeData.id}"
                        title="بستن/باز کردن">
                    <i class="fas fa-chevron-down"></i>
                </button>
                <button type="button" class="btn btn-sm btn-icon btn-danger" 
                        onclick="removeProjectTime('${timeData.id}', ${index})"
                        title="حذف تایم">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
        
        <div class="time-card-body" id="mainBody_${timeData.id}">
            <!-- اطلاعات پایه -->
            <div class="time-basic-info">
                <div class="row g-3">
                    <div class="col-md-2">
                        <label class="form-label required">تاریخ</label>
                        <input class="form-control datepicker selectedDateWithoutInitialValue" 
                               id="time_date_${index}" 
                               placeholder="۱۴۰۵/۰۴/۰۳"
                               data-time-id="${timeData.id}"
                               onchange="updateTimeHeader('${timeData.id}')" />
                    </div>
                    <div class="col-md-2">
                        <label class="form-label required">ساعت</label>
                        <input type="text" class="form-control time-input" 
                               id="time_time_${index}"
                               placeholder="16:30"
                               maxlength="5"
                               data-time-id="${timeData.id}"
                               oninput="formatTimeInput(this)"
                               onchange="updateTimeHeader('${timeData.id}')" />
                    </div>
                    <div class="col-md-3">
                        <label class="form-label required">لوکیشن</label>
                        <select class="form-select location-select" 
                                id="time_location_${index}"
                                data-time-id="${timeData.id}"
                                onchange="updateTimeHeader('${timeData.id}')">
                            <option value="">انتخاب کنید...</option>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">نام سالن</label>
                        <select class="form-select hall-select" 
                                id="time_hall_${index}"
                                data-time-id="${timeData.id}"
                                onchange="updateTimeHeader('${timeData.id}')">
                            <option value="">انتخاب کنید...</option>
                        </select>
                    </div>
                    <div class="col-md-2">
                        <label class="form-label">هزینه اجاره لوکیشن</label>
                        <input type="number" class="form-control" 
                               id="time_rental_${index}"
                               placeholder="۰"
                               data-time-id="${timeData.id}"
                               onchange="updateTimeData('${timeData.id}', 'rentalCost', this.value)" />
                    </div>
                </div>
            </div>
            
            <!-- بخش‌های تکمیلی -->
            <div class="time-sections-wrapper mt-4">
                
                <!-- بخش تیم اجرایی -->
                ${renderCollapsibleSection(timeData.id, 'team', 'تیم اجرایی', 'users', `
                    <div class="team-inline-form" id="teamForm_${timeData.id}">
                        <div class="team-columns-wrapper">
                            ${['photographer', 'videographer', 'drone', 'secretary', 'crane'].map(role => `
                                <div class="team-role-column">
                                    <div class="team-role-header">
                                        <i class="fas fa-${getRoleIcon(role)}"></i>
                                        ${getRoleTitle(role)}
                                    </div>
                                    <div class="team-members-container" id="team${capitalize(role)}_${timeData.id}">
                                    </div>
                                    <select class="form-select form-select-sm team-member-select" 
                                            data-role="${role}" 
                                            data-time-id="${timeData.id}"
                                            disabled>
                                        <option value="">انتخاب کنید...</option>
                                    </select>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `)}

                <!-- بخش عکس‌ها -->
                ${renderCollapsibleSection(timeData.id, 'photo', 'عکس‌ها', 'image', `
                    <div class="photo-inline-form" id="photoForm_${timeData.id}">
                        <div class="row g-2">
                            <div class="col-md-3">
                                <label class="form-label">طراح</label>
                                <select class="form-select" id="photoDesigner_${timeData.id}" disabled>
                                    <option value="">انتخاب طراح...</option>
                                </select>
                            </div>
                            <div class="col-md-2">
                                <label class="form-label">مدت زمان (دقیقه)</label>
                                <input type="number" oninput="updateTimeSummary()" class="form-control" id="photoDuration_${timeData.id}" disabled>
                            </div>
                            <div class="col-md-2">
                                <label class="form-label">تعداد عکس انتخابی</label>
                                <input type="number" oninput="updateTimeSummary()" class="form-control" id="photoSelectedCount_${timeData.id}" disabled>
                            </div>
                            <div class="col-md-2">
                                <label class="form-label">تعداد تم</label>
                                <input type="number" oninput="updateTimeSummary()" class="form-control" id="photoThemeCount_${timeData.id}" disabled>
                            </div>
                            <div class="col-md-3">
                                <label class="form-label">تعداد شات</label>
                                <input type="number" oninput="updateTimeSummary()" class="form-control" id="photoShootCount_${timeData.id}" disabled>
                            </div>
                            <div class="col-md-6">
                                <label class="form-label">کد عکس‌ها</label>
                                <div class="input-group">
                                    <input type="text" class="form-control" id="photoCodesInput_${timeData.id}" disabled>
                                    <button type="button" class="btn btn-light-primary" disabled>
                                        <i class="fas fa-folder-open"></i>
                                    </button>
                                </div>
                                <div class="photo-tags-container mt-1" id="photoTags_${timeData.id}"></div>
                            </div>
                            <div class="col-md-3">
                                <label class="form-label">برگه انتخاب عکس</label>
                                <input type="file" class="form-control form-control-sm d-none" id="photoFileInput_${timeData.id}" accept="image/*" disabled onchange="handlePhotoFileSelect('${timeData.id}')">
                                <div class="photo-preview-container" id="photoPreview_${timeData.id}">
                                    <button type="button" class="btn btn-sm btn-light-primary w-100" onclick="document.getElementById('photoFileInput_${timeData.id}').click()" disabled id="photoUploadBtn_${timeData.id}">
                                        <i class="fas fa-upload"></i> انتخاب عکس
                                    </button>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <label class="form-label">توضیحات طراح</label>
                                <textarea class="form-control form-control-sm" id="photoDesignerNote_${timeData.id}" rows="2" disabled></textarea>
                            </div>
                        </div>
                    </div>
                `)}


                <!-- بخش فیلم‌ها -->
                ${renderCollapsibleSection(timeData.id, 'video', 'فیلم‌ها', 'video', `
                    <div class="d-flex justify-content-end mb-3">
                        <button type="button" class="btn btn-sm btn-light-danger" 
                                onclick="openVideoModal('${timeData.id}')"
                                id="btnAddVideo_${timeData.id}"
                                disabled>
                            <i class="fas fa-plus"></i> افزودن
                        </button>
                    </div>
                    <ul class="video-list" id="videoList_${timeData.id}">
                        <li class="empty-hint">فیلمی ثبت نشده</li>
                    </ul>
                `)}

                <!-- بخش آلبوم -->
                ${renderCollapsibleSection(timeData.id, 'album', 'اطلاعات آلبوم', 'book', `
                    <div class="album-inline-form" id="albumForm_${timeData.id}">
                        <div class="row g-2">
                            <div class="col-md-3">
                                <label class="form-label">طراح آلبوم</label>
                                <select class="form-select" id="albumDesigner_${timeData.id}" disabled>
                                    <option value="">انتخاب طراح...</option>
                                </select>
                            </div>
                            <div class="col-md-2">
                                <label class="form-label">سایز آلبوم</label>
                                <select class="form-select" id="albumSize_${timeData.id}" disabled>
                                    <option value="">انتخاب سایز...</option>
                                </select>
                            </div>
                            <div class="col-md-3">
                                <label class="form-label">نوع آلبوم</label>
                                <select class="form-select" id="albumType_${timeData.id}" disabled>
                                    <option value="">انتخاب نوع...</option>
                                </select>
                            </div>
                            <div class="col-md-2">
                                <label class="form-label">تعداد برگ</label>
                                <input type="number" oninput="updateTimeSummary()" class="form-control" id="albumPageCount_${timeData.id}" disabled>
                            </div>
                            <div class="col-md-2">
                                <label class="form-label">برگ اضافی</label>
                                <input type="number" oninput="updateTimeSummary()" class="form-control" id="albumExtraPage_${timeData.id}" disabled>
                            </div>
                            <div class="col-12">
                                <label class="form-label">توضیحات طراح آلبوم</label>
                                <textarea class="form-control"  id="albumDesignerNote_${timeData.id}" rows="2" disabled></textarea>
                            </div>
                        </div>
                    </div>
                `)}

                <!-- بخش تجهیزات -->
                ${renderCollapsibleSection(timeData.id, 'equipment', 'تجهیزات استفاده شده', 'camera', `
                    <div class="d-flex justify-content-end mb-3">
                        <button type="button" class="btn btn-sm btn-light-warning"
                                onclick="openEquipmentModal('${timeData.id}')"
                                id="btnAddEquipment_${timeData.id}"
                                disabled>
                            <i class="fas fa-plus"></i> افزودن
                        </button>
                    </div>
                    <ul class="equipment-list" id="equipmentList_${timeData.id}">
                        <li class="empty-hint">تجهیزاتی ثبت نشده</li>
                    </ul>
                `)}

            </div>
        </div>
    `;

    container.appendChild(timeCard);

    loadLocationsAndHalls(index);
    initPhotoTagInput(timeData.id);
    initTeamForm(timeData.id);

    $('.selectedDateWithoutInitialValue').persianDatepicker({
        format: 'YYYY/MM/DD',
        initialValue: false,
        autoClose: true,
        responsive: true,
        calendar: { persian: { locale: 'fa' } }
    });
}

// تابع کمکی برای رندر بخش‌های collapsible
function renderCollapsibleSection(timeId, sectionName, title, icon, content) {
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
                    <input class="form-check-input" type="checkbox" 
                           id="switch_${sectionName}_${timeId}"
                           onchange="toggleSectionEnabled('${timeId}', '${sectionName}', this.checked)">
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
function toggleSectionEnabled(timeId, sectionName, isEnabled) {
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
}

// توابع کمکی
function getRoleIcon(role) {
    const icons = {
        photographer: 'camera',
        videographer: 'video',
        drone: 'helicopter',
        secretary: 'clipboard',
        crane: 'film'
    };
    return icons[role] || 'user';
}

function getRoleTitle(role) {
    const titles = {
        photographer: 'عکاس',
        videographer: 'فیلمبردار',
        drone: 'هلی‌شات / FPV',
        secretary: 'منشی',
        crane: 'کرین'
    };
    return titles[role] || role;
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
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

// helper
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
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

// ===== بارگذاری لوکیشن‌ها و سالن‌ها =====
function loadLocationsAndHalls(index) {
    // داده‌های نمونه - در پروژه واقعی از API دریافت می‌شود
    const locations = [
        { id: 1, name: 'شعبه یک' },
        { id: 2, name: 'شعبه دو' },
        { id: 3, name: 'شعبه سه' }
    ];

    const halls = [
        { id: 1, name: 'سالن 1' },
        { id: 2, name: 'سالن 2' },
        { id: 3, name: 'سالن 3' }
    ];

    // لوکیشن
    const locationSelect = document.getElementById(`time_location_${index}`);
    locations.forEach(loc => {
        const option = document.createElement('option');
        option.value = loc.id;
        option.textContent = loc.name;
        locationSelect.appendChild(option);
    });

    // سالن
    const hallSelect = document.getElementById(`time_hall_${index}`);
    halls.forEach(hall => {
        const option = document.createElement('option');
        option.value = hall.id;
        option.textContent = hall.name;
        hallSelect.appendChild(option);
    });
}

// ===== اعتبارسنجی فیلدهای تایم =====
function validateTimeFields(timeId) {
    const time = projectTimes.find(t => t.id === timeId);
    if (!time) return false;

    const index = time.index;

    const dateInput = document.getElementById(`time_date_${index}`);
    const timeInput = document.getElementById(`time_time_${index}`);
    const locationSelect = document.getElementById(`time_location_${index}`);

    let isValid = true;

    if (!dateInput.value) {
        dateInput.classList.add('is-invalid');
        isValid = false;
    } else {
        dateInput.classList.remove('is-invalid');
    }

    if (!timeInput.value || timeInput.value.length !== 5) {
        timeInput.classList.add('is-invalid');
        isValid = false;
    } else {
        timeInput.classList.remove('is-invalid');
    }

    if (!locationSelect.value) {
        locationSelect.classList.add('is-invalid');
        isValid = false;
    } else {
        locationSelect.classList.remove('is-invalid');
    }

    return isValid;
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

function removeProjectTime(timeId, index) {
    if (confirm(`آیا از حذف تایم ${index + 1} اطمینان دارید؟`)) {
        projectTimes = projectTimes.filter(t => t.id !== timeId);
        document.getElementById(`timeCard_${timeId}`).remove();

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
        const card = document.getElementById(`timeCard_${time.id}`);
        const numberSpan = card.querySelector('.time-card-number span');
        numberSpan.textContent = `تایم ${idx + 1}`;
        time.index = idx;
    });
}

function updateTimeData(timeId, field, value) {
    const time = projectTimes.find(t => t.id === timeId);
    if (time) {
        time[field] = value;
    }
}


// ===== مدیریت تجهیزات =====
let currentTimeIdForEquipment = null;

function openEquipmentModal(timeId) {
    currentTimeIdForEquipment = timeId;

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
                            <select id="equipmentType" class="form-select">
                                <option value="">انتخاب کنید...</option>
                                <option value="دوربین">دوربین</option>
                                <option value="لنز">لنز</option>
                                <option value="نور">نور</option>
                                <option value="دی‌جی">دی‌جی</option>
                                <option value="سایر">سایر</option>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">هزینه (تومان)</label>
                            <input type="number" id="equipmentCost" class="form-control" placeholder="۰" />
                        </div>
                        <div class="mb-3">
                            <label class="form-label">توضیحات</label>
                            <textarea id="equipmentDesc" class="form-control" rows="2"></textarea>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-light" data-bs-dismiss="modal">انصراف</button>
                        <button type="button" class="btn btn-primary" onclick="addEquipment()">افزودن</button>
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
}

function addEquipment() {
    const type = document.getElementById('equipmentType').value;
    const cost = document.getElementById('equipmentCost').value || 0;
    const desc = document.getElementById('equipmentDesc').value;

    if (!type) {
        alert('لطفاً نوع تجهیزات را انتخاب کنید');
        return;
    }

    const time = projectTimes.find(t => t.id === currentTimeIdForEquipment);
    if (!time) return;

    const equipment = {
        id: Date.now(),
        type: type,
        cost: parseInt(cost),
        description: desc
    };

    time.equipments.push(equipment);
    renderEquipments(currentTimeIdForEquipment);

    bootstrap.Modal.getInstance(document.getElementById('equipmentModal')).hide();
}

function renderEquipments(timeId) {
    const time = projectTimes.find(t => t.id === timeId);
    if (!time) return;

    const list = document.getElementById(`equipmentList_${timeId}`);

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
                <span class="equipment-name">${eq.type}</span>
                ${eq.description ? `<span class="equipment-desc">${eq.description}</span>` : ''}
            </div>
            <span class="equipment-price">${formatNumber(eq.cost)}</span>
            <button class="btn btn-sm btn-icon btn-light-danger" 
                    onclick="removeEquipment('${timeId}', ${idx})"
                    title="حذف">
                <i class="fas fa-times"></i>
            </button>
        `;
        list.appendChild(li);
    });
}

function removeEquipment(timeId, index) {
    const time = projectTimes.find(t => t.id === timeId);
    if (time) {
        time.equipments.splice(index, 1);
        renderEquipments(timeId);
    }
}

// ===== مدیریت عکس‌ها =====
let currentTimeIdForPhoto = null;

// ===== مدیریت فیلم‌ها =====
let currentTimeIdForVideo = null;

function openVideoModal(timeId) {
    currentTimeIdForVideo = timeId;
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
                            <div class="col-md-6">
                                <label class="form-label required">عنوان فیلم</label>
                                <input type="text" id="videoCode" class="form-control" />
                            </div>
                            <div class="col-md-6">
                                <label class="form-label">تدوینگر</label>
                                <select id="videoEditor" class="form-select">
                                    <option value="1">سجاد خواجه</option>
                                    <option value="1">احمد زاهد</option>
                                    <option value="1">رضا حسنی</option>
                                    <option value="1">حمید حسنی</option>
                                </select>
                            </div>
                            <div class="col-md-4">
                                <label class="form-label">مدت زمان فیلمبرداری (دقیقه)</label>
                                <input type="number" id="videoShootDuration" class="form-control" placeholder="۰" />
                            </div>
                            <div class="col-md-4">
                                <label class="form-label">طول فیلم نهایی (دقیقه)</label>
                                <input type="number" id="videoFinalDuration" class="form-control" placeholder="۰" />
                            </div>
                            <div class="col-md-4">
                                <label class="form-label">تعداد کلیپ</label>
                                <select class="form-select select2"
                                        name="photo_designer">
                                    <option value="">نوع کلیپ</option>
                                    <option value="1">علی رضایی</option>
                                    <option value="2">سارا محمدی</option>
                                    <option value="3">رضا کریمی</option>
                                </select>
                            </div>
                            <div class="col-12">
                                <label class="form-label">توضیحات</label>
                                <textarea id="videoNotes" class="form-control" rows="2"></textarea>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-light" data-bs-dismiss="modal">انصراف</button>
                        <button type="button" class="btn btn-primary" onclick="addVideo()">افزودن</button>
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
}
// متغیر برای ردیابی حالت ویرایش
let currentEditingVideo = null;
function addVideo() {
    const code = document.getElementById('videoCode').value;

    if (!code) {
        alert('لطفاً کد فیلم را وارد کنید');
        return;
    }

    const time = projectTimes.find(t => t.id === currentTimeIdForVideo);
    if (!time) return;

    const video = {
        id: Date.now(),
        code: code,
        editor: document.getElementById('videoEditor').value,
        shootDuration: parseInt(document.getElementById('videoShootDuration').value) || 0,
        finalDuration: parseInt(document.getElementById('videoFinalDuration').value) || 0,
        notes: document.getElementById('videoNotes').value
    };

    time.videos.push(video);
    renderVideos(currentTimeIdForVideo);
    updateTimeSummary();

    bootstrap.Modal.getInstance(document.getElementById('videoModal')).hide();
}

function renderVideos(timeId) {
    const time = projectTimes.find(t => t.id === timeId);
    if (!time) return;

    const list = document.getElementById(`videoList_${timeId}`);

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
                    <h6>عنوان: ${video.code}</h6>
                    <div class="video-meta">
                        ${video.editor ? `<span><i class="fas fa-user"></i> ${video.editor}</span>` : ''}
                        ${video.finalDuration ? `<span><i class="fas fa-clock"></i> ${video.finalDuration} دقیقه</span>` : ''}
                        ${video.clipsCount ? `<span><i class="fas fa-film"></i> ${video.clipsCount} کلیپ</span>` : ''}
                    </div>
                </div>
            </div>
            <div class="video-actions">
                <button class="btn btn-sm btn-icon btn-light-danger" 
                        onclick="removeVideo('${timeId}', ${idx})"
                        title="حذف">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        list.appendChild(li);
    });
}

function removeVideo(timeId, index) {
    const time = projectTimes.find(t => t.id === timeId);
    if (time) {
        time.videos.splice(index, 1);
        renderVideos(timeId);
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
    // اعتبارسنجی فیلدهای ضروری
    const projectType = $('#projectTypeSelect').val();
    const customer = window.selectedCustomer;
    const totalAmount = document.getElementById('project_totalAmount').value;

    if (!projectType) {
        showNotification('error', 'لطفاً نوع پروژه را انتخاب کنید');
        return;
    }

    if (!customer) {
        showNotification('error', 'لطفاً مشتری را انتخاب کنید');
        return;
    }

    if (!totalAmount || totalAmount <= 0) {
        showNotification('error', 'لطفاً مبلغ کل قرارداد را وارد کنید');
        return;
    }

    if (projectTimes.length === 0) {
        showNotification('error', 'لطفاً حداقل یک تایم برای پروژه ثبت کنید');
        return;
    }

    // اعتبارسنجی تایم‌ها
    for (let i = 0; i < projectTimes.length; i++) {
        const time = projectTimes[i];
        if (!validateTimeFields(time.id)) {
            showNotification('error', `لطفاً فیلدهای ضروری تایم ${i + 1} را تکمیل کنید`);
            return;
        }
    }

    // جمع‌آوری داده‌ها
    const projectData = {
        code: document.getElementById('project_code').value,
        type: projectType,
        customer: customer,
        contractDate: document.getElementById('project_date').value,
        totalAmount: parseInt(totalAmount),
        advancePayment: parseInt(document.getElementById('project_advancePayment').value) || 0,
        description: document.getElementById('project_description').value,
        times: projectTimes
    };

    // نمایش لودینگ
    const saveBtn = document.getElementById('saveProjectBtn');
    const originalText = saveBtn.innerHTML;
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> در حال ذخیره...';

    // ارسال به سرور (شبیه‌سازی)
    setTimeout(() => {
        console.log('Project Data:', projectData);

        saveBtn.disabled = false;
        saveBtn.innerHTML = originalText;

        showNotification('success', 'پروژه با موفقیت ثبت شد');

        // بازگشت به لیست پروژه‌ها بعد از 1.5 ثانیه
        setTimeout(() => {
            window.location.href = 'projects-list.html';
        }, 1500);
    }, 2000);
}

// ===== نوتیفیکیشن =====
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

function initPhotoTagInput(timeId) {
    const input = document.getElementById(`photoCodesInput_${timeId}`);
    const tagsContainer = document.getElementById(`photoTags_${timeId}`);
    const hiddenInput = document.getElementById(`photoCodes_${timeId}`);
    const actionsBar = document.getElementById(`photoTagsActions_${timeId}`);

    if (!input) return;

    let tags = [];

    function renderTags() {
        tagsContainer.innerHTML = '';
        tags.forEach((tag, index) => {
            const span = document.createElement('span');
            span.className = 'photo-tag';
            span.innerHTML = `
                ${tag}
                <span class="remove-tag" onclick="removePhotoTag('${timeId}', ${index})">×</span>
            `;
            tagsContainer.appendChild(span);
        });
        hiddenInput.value = JSON.stringify(tags);

        // نمایش/مخفی کردن دکمه "حذف همه"
        if (actionsBar) {
            actionsBar.style.display = tags.length > 0 ? 'block' : 'none';
        }
    }

    input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const val = input.value.trim();
            if (val && !tags.includes(val)) {
                tags.push(val);
                input.value = '';
                renderTags();
            }

        }
    });

    window[`photoTags_${timeId}`] = tags;
    window[`renderPhotoTags_${timeId}`] = renderTags;
}

function openFolderPicker(timeId) {
    const picker = document.getElementById(`folderPicker_${timeId}`);
    if (picker) picker.click();
}

function handleFolderSelect(input, timeId) {
    const files = Array.from(input.files);
    const tags = window[`photoTags_${timeId}`];
    const renderTags = window[`renderPhotoTags_${timeId}`];

    if (!tags || !renderTags) return;

    // فیلتر فقط فایل‌های تصویری
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'tiff', 'raw', 'cr2', 'nef', 'arw'];

    let addedCount = 0;
    files.forEach(file => {
        const ext = file.name.split('.').pop().toLowerCase();
        if (imageExtensions.includes(ext)) {
            // اسم فایل بدون پسوند به عنوان کد
            const code = file.name.replace(/\.[^/.]+$/, '');
            if (code && !tags.includes(code)) {
                tags.push(code);
                addedCount++;
            }
        }
    });

    renderTags();

    // ریست کردن input برای انتخاب مجدد همان فولدر
    input.value = '';

    if (addedCount > 0) {
        showToast(`${addedCount} کد عکس اضافه شد`, 'success');
    } else {
        showToast('کد جدیدی برای اضافه کردن پیدا نشد', 'warning');
    }
}

function clearAllPhotoTags(timeId) {
    const tags = window[`photoTags_${timeId}`];
    const renderTags = window[`renderPhotoTags_${timeId}`];

    if (!tags || !renderTags) return;

    if (confirm('آیا مطمئن هستید که می‌خواهید همه کدها حذف شوند؟')) {
        tags.length = 0; // پاک کردن آرایه بدون تغییر reference
        renderTags();
    }
}

function removePhotoTag(timeId, index) {
    const tags = window[`photoTags_${timeId}`];
    if (tags) {
        tags.splice(index, 1);
        window[`renderPhotoTags_${timeId}`]();
    }
}

function getPhotoFormData(timeId) {
    return {
        designer: document.getElementById(`photoDesigner_${timeId}`)?.value,
        duration: document.getElementById(`photoDuration_${timeId}`)?.value,
        selected_count: document.getElementById(`photoSelectedCount_${timeId}`)?.value,
        theme_count: document.getElementById(`photoThemeCount_${timeId}`)?.value,
        shoot_count: document.getElementById(`photoShootCount_${timeId}`)?.value,
        codes: JSON.parse(document.getElementById(`photoCodes_${timeId}`)?.value || '[]'),
        designer_note: document.getElementById(`photoDesignerNote_${timeId}`)?.value,
    };
}

function getAlbumFormData(timeId) {
    return {
        designer: document.getElementById(`albumDesigner_${timeId}`)?.value,
        size: document.getElementById(`albumSize_${timeId}`)?.value,
        type: document.getElementById(`albumType_${timeId}`)?.value,
        page_count: document.getElementById(`albumPageCount_${timeId}`)?.value,
        extra_page: document.getElementById(`albumExtraPage_${timeId}`)?.value,
        designer_note: document.getElementById(`albumDesignerNote_${timeId}`)?.value,
    };
}

// دیتای پیش‌فرض برای تیم (بعداً از API می‌آید)
const teamMembers = [
    { id: 1, name: 'علی احمدی', roles: ['photographer', 'videographer'] },
    { id: 2, name: 'سارا رضایی', roles: ['photographer', 'drone'] },
    { id: 3, name: 'محمد کریمی', roles: ['videographer', 'crane'] },
    { id: 4, name: 'فاطمه نوری', roles: ['secretary'] },
    { id: 5, name: 'رضا محمدی', roles: ['drone', 'crane'] },
    { id: 6, name: 'مینا حسینی', roles: ['photographer', 'secretary'] },
    { id: 7, name: 'امیر تقی‌پور', roles: ['videographer'] },
    { id: 8, name: 'نازنین صادقی', roles: ['crane', 'drone'] }
];

// مقداردهی اولیه فرم تیم اجرایی
function initTeamForm(timeId) {
    const selects = document.querySelectorAll(`[data-time-id="${timeId}"].team-member-select`);

    selects.forEach(select => {
        const role = select.getAttribute('data-role');

        // پاک کردن و بازسازی options
        select.innerHTML = '<option value="">انتخاب کنید...</option>';

        // فیلتر کردن افراد براساس نقش
        const filteredMembers = teamMembers.filter(member => member.roles.includes(role));

        filteredMembers.forEach(member => {
            const option = document.createElement('option');
            option.value = member.id;
            option.textContent = member.name;
            select.appendChild(option);
        });

        // رویداد تغییر
        select.addEventListener('change', function () {
            if (this.value) {
                addTeamMember(timeId, role, this.value);
                this.value = ''; // ریست کردن select
            }
        });
    });
}

// اضافه کردن عضو تیم
function addTeamMember(timeId, role, memberId) {
    const container = document.getElementById(`team${capitalizeFirst(role)}_${timeId}`);
    const member = teamMembers.find(m => m.id == memberId);

    if (!member) return;

    // بررسی تکراری نبودن
    const existingBadges = container.querySelectorAll('.team-member-badge');
    const exists = Array.from(existingBadges).some(badge =>
        badge.getAttribute('data-member-id') == memberId
    );

    if (exists) {
        showToast('این فرد قبلاً انتخاب شده است', 'warning');
        return;
    }

    const badge = document.createElement('div');
    badge.className = 'team-member-badge';
    badge.setAttribute('data-member-id', memberId);
    badge.innerHTML = `
        <div class="badge-top">
            <span class="badge-name" title="${member.name}">${member.name}</span>
            <button type="button" class="remove-team-member"
                    onclick="removeTeamMember('${timeId}', '${role}', ${memberId})"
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
updateCustomerBalance(5200000); // نمایش بدهی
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
        previewContainer.innerHTML = `
            <button type="button" class="btn btn-sm btn-light-primary w-100" onclick="document.getElementById('photoFileInput_${timeId}').click()" id="photoUploadBtn_${timeId}">
                <i class="fas fa-upload"></i> انتخاب عکس
            </button>
        `;
    };

    reader.readAsDataURL(file);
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
            previewContainer.innerHTML = `
                <button type="button" class="btn btn-sm btn-light-primary w-100" onclick="document.getElementById('photoFileInput_${timeId}').click()" id="photoUploadBtn_${timeId}">
                    <i class="fas fa-upload"></i> انتخاب عکس
                </button>
            `;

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
