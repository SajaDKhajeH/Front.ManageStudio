/**
 * StudioScheduleManager - ماژول جامع مدیریت تقویم و شیفت‌های کاری سالن
 */
const StudioScheduleManager = (function () {

    // ==========================================
    // ۱. داده‌های پایه و پرسنل اولیه
    // ==========================================
    // ۱. تعریف متغیر به عنوان let به جای const
    let availableStaff = [];

    // ۲. پالت رنگ‌های Bootstrap برای اختصاص به نقش‌ها یا پرسنل
    const badgeColors = ['primary', 'success', 'info', 'warning', 'secondary', 'dark', 'danger'];

    // ۳. تابع دریافت پرسنل از سرور
    function loadAvailableStaff(callback) {
        ajaxGet('/User/GetAllUsersWithRole', function (usersList) {

            availableStaff = usersList.map((user, index) => {
                // تعیین عنوان نقش
                const roleTitle = user.role.title;

                // اختصاص رنگ بر اساس ایندکس یا شناسه نقش
                const color = badgeColors[index % badgeColors.length];

                return {
                    id: user.id,
                    name: user.fullName,
                    roleTitle: roleTitle,
                    color: color
                };
            });

            // اجرای عملیات بعدی پس از آماده شدن لیست (مثلاً رندر سایدبار یا تقویم)
            if (typeof callback === 'function') {
                callback(availableStaff);
            }
        });
    }

    const durations = [15, 30, 45, 60, 75, 90, 120, 150, 180];
    const weekDaysFa = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنج‌شنبه", "جمعه"];
    const monthNamesFa = ["", "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
    const weekNumbersFa = ["اول", "دوم", "سوم", "چهارم", "پنجم", "ششم"];

    let currentHallId = 0;
    let currentYear = 0;
    let currentMonth = 0;
    let scheduleState = [];
    let allFridaysAreHoliday = true;
    let changedData = false;
    let eventsBound = false;
    // شمارهٔ آخرین بارگذاری؛ پاسخ دیررسِ سالن یا ماه قبلی نباید روی تقویم فعلی بنشیند.
    let loadSerial = 0;

    // ==========================================
    // ۲. محاسبات تقویم جلالی (خورشیدی)
    // ==========================================
    function isJalaliLeapYear(jy) {
        const breaks = [1, 5, 9, 13, 17, 22, 26, 30];
        return breaks.includes((jy + 38) % 33);
    }

    function getMonthDaysCount(year, month) {
        if (month >= 1 && month <= 6) return 31;
        if (month >= 7 && month <= 11) return 30;
        if (month === 12) return isJalaliLeapYear(year) ? 30 : 29;
        return 30;
    }

    function jalaliToGregorian(jy, jm, jd) {
        jy = parseInt(jy, 10);
        jm = parseInt(jm, 10);
        jd = parseInt(jd, 10);

        let gy = (jy > 979) ? 1600 : 621;
        jy = (jy > 979) ? (jy - 979) : jy;

        let days = (365 * jy) + Math.floor(jy / 33) * 8 + Math.floor(((jy % 33) + 3) / 4) + 78 + jd + ((jm < 7) ? (jm - 1) * 31 : ((jm - 7) * 30) + 186);
        gy += 400 * Math.floor(days / 146097);
        days %= 146097;

        if (days > 36524) {
            gy += 100 * Math.floor(--days / 36524);
            days %= 36524;
            if (days >= 365) days++;
        }

        gy += 4 * Math.floor(days / 1461);
        days %= 1461;

        if (days > 365) {
            gy += Math.floor((days - 1) / 365);
            days = (days - 1) % 365;
        }

        let gd = days + 1;
        const sal_a = [0, 31, ((gy % 4 === 0 && gy % 100 !== 0) || (gy % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
        let gm = 0;
        for (gm = 0; gm < 13; gm++) {
            let v = sal_a[gm];
            if (gd <= v) break;
            gd -= v;
        }

        return { gy: gy, gm: gm, gd: gd };
    }

    function getJalaliDayOfWeekIndex(year, month, day) {
        const g = jalaliToGregorian(year, month, day);
        const gDate = new Date(g.gy, g.gm - 1, g.gd);
        const jsDay = gDate.getDay(); // 0: Sunday ... 6: Saturday
        return (jsDay + 1) % 7;       // 0: شنبه ... 6: جمعه
    }

    function getDurationOptionsHtml(selectedValue) {
        return durations.map(d => `<option value="${d}" ${d == selectedValue ? 'selected' : ''}>${d} دقیقه</option>`).join('');
    }

    // تزریق سلکت مدت نوبت به نوار تنظیم سریع ماهانه
    function renderInlineMonthlySlotDuration() {
        const applyToHolidays = document.getElementById('inlineApplyToHolidays');
        const optionsRow = applyToHolidays ? applyToHolidays.closest('.d-flex.flex-column.flex-md-row') : null;
        if (!optionsRow || document.getElementById('inlineMonthlySlotDuration')) return;

        const wrapper = document.createElement('div');
        wrapper.className = 'd-flex align-items-center gap-2';
        wrapper.innerHTML = `
            <label class="fs-8 fw-bold text-gray-700 text-nowrap mb-0" for="inlineMonthlySlotDuration">مدت هر نوبت:</label>
            <select id="inlineMonthlySlotDuration" class="form-select form-select-sm form-select-solid w-auto">
                ${getDurationOptionsHtml(60)}
            </select>
        `;
        optionsRow.insertBefore(wrapper, applyToHolidays.closest('.form-check.form-switch'));
    }

    function setSaveEnabled(enabled) {
        const btn = document.getElementById("btnSaveSchedule");
        if (btn) btn.disabled = !enabled;
    }

    // تا رسیدن برنامهٔ سالن جدید، روزهای سالن قبلی دیده نشود و چیزی ذخیره نشود.
    function beginLoad() {
        scheduleState = [];
        document.getElementById("daysScheduleContainer")?.replaceChildren();
        updateActiveDaysSummary();
        setSaveEnabled(false);
        return ++loadSerial;
    }

    function isCurrentLoad(serial) {
        return serial === loadSerial;
    }

    // ==========================================
    // ۳. راه‌اندازی ماژول و اتصال رویدادها
    // ==========================================
    function init(hallId, year, month) {
        currentHallId = hallId;
        currentYear = year;
        currentMonth = month;
        changedData = false;
        renderInlineStaffMenus(availableStaff);
        updateInlineStaffBadgeCount(1);
        updateInlineStaffBadgeCount(2);
        renderInlineMonthlySlotDuration();
        // مودال بین همهٔ سالن‌ها مشترک است؛ رویدادها فقط یک بار وصل شوند، نه با هر بار باز شدن.
        if (!eventsBound) {
            eventsBound = true;
            bindEvents();
            bindInlineStaffEvents();
        }

        const yearSelect = document.getElementById("scheduleYearSelect");
        const monthSelect = document.getElementById("scheduleMonthSelect");
        yearSelect.value = currentYear;
        monthSelect.value = currentMonth;

        generateMonthSchedule(currentYear, currentMonth);
    }

    function renderInlineStaffMenus(staffList) {
        const menus = [
            { el: document.getElementById('inlineStaff1Menu'), shift: 1, color: 'primary' },
            { el: document.getElementById('inlineStaff2Menu'), shift: 2, color: 'success' }
        ];

        menus.forEach(m => {
            if (!m.el) return;
            m.el.innerHTML = staffList.map(staff => `
                <li>
                    <a href="javascript:void(0)"
                       class="dropdown-item d-flex align-items-center justify-content-between py-2 px-3 inline-staff-item"
                       data-id="${staff.id}"
                       data-name="${staff.name}"
                       data-role="${staff.roleTitle || ''}"
                       data-color="${staff.color || 'primary'}"
                       data-shift="${m.shift}">
                        <div class="d-flex align-items-center gap-2">
                            <i class="ki-duotone ki-check fs-5 text-${m.color} staff-check">
                                <span class="path1"></span><span class="path2"></span>
                            </i>
                            <span class="fs-7 fw-semibold text-gray-800">${staff.name}</span>
                        </div>
                        <span class="badge badge-light-${staff.color || m.color} fs-8">${staff.roleTitle || 'پرسنل'}</span>
                    </a>
                </li>
            `).join('');
        });
    }

    function bindInlineStaffEvents() {
        const modalEl = document.getElementById('studioShiftScheduleModal') || document.body;
        modalEl.addEventListener('click', function (e) {
            const item = e.target.closest('.inline-staff-item');
            if (!item) return;

            e.preventDefault();
            e.stopPropagation();

            item.classList.toggle('selected');
            const shiftNumber = item.getAttribute('data-shift');
            updateInlineStaffBadgeCount(shiftNumber);
        });
    }

    function updateInlineStaffBadgeCount(shiftNumber) {
        const menu = document.getElementById(`inlineStaff${shiftNumber}Menu`);
        const badge = document.querySelector(`.badge-inline-staff-count[data-shift="${shiftNumber}"]`);
        if (!menu || !badge) return;

        const selectedCount = menu.querySelectorAll('.inline-staff-item.selected').length;
        badge.textContent = `${selectedCount} نفر`;
    }

    function getSelectedInlineStaff(shiftNumber) {
        const menu = document.getElementById(`inlineStaff${shiftNumber}Menu`);
        if (!menu) return [];

        const selectedItems = menu.querySelectorAll('.inline-staff-item.selected');
        return Array.from(selectedItems).map(el => {
            const staffId = parseInt(el.getAttribute('data-id'), 10);
            return availableStaff.find(s => s.id === staffId) || {
                id: staffId,
                name: el.getAttribute('data-name'),
                roleTitle: el.getAttribute('data-role'),
                color: el.getAttribute('data-color')
            };
        });
    }

    function bindEvents() {
        const onDateChange = function () {
            const yearEl = document.getElementById("scheduleYearSelect");
            const monthEl = document.getElementById("scheduleMonthSelect");

            if (!yearEl || !monthEl) return;

            const newYear = parseInt(yearEl.value, 10);
            const newMonth = parseInt(monthEl.value, 10);

            if (newYear === currentYear && newMonth === currentMonth) {
                return;
            }

            if (changedData) {
                const confirmDiscard = confirm(
                    "تغییرات ذخیره نشده‌ای وجود دارد.\nآیا مطمئن هستید که می‌خواهید بدون ذخیره‌سازی، ماه یا سال را تغییر دهید؟"
                );

                if (!confirmDiscard) {
                    yearEl.value = currentYear;
                    monthEl.value = currentMonth;
                    return;
                }

                changedData = false;
            }

            currentYear = newYear;
            currentMonth = newMonth;

            generateMonthSchedule(currentYear, currentMonth);
            fetchMonthSchedule();
        };

        const monthSelect = document.getElementById("scheduleMonthSelect");
        if (monthSelect) monthSelect.addEventListener("change", onDateChange);

        const yearSelect = document.getElementById("scheduleYearSelect");
        if (yearSelect) yearSelect.addEventListener("change", onDateChange);

        const btnToggleFridays = document.getElementById("btnToggleAllFridays");
        if (btnToggleFridays) {
            btnToggleFridays.addEventListener("click", toggleAllFridays);
        }

        const shiftCountButtons = document.querySelectorAll(".btn-inline-shift-count");
        if (shiftCountButtons.length > 0) {
            shiftCountButtons.forEach(btn => {
                btn.addEventListener("click", function () {
                    const count = parseInt(this.getAttribute("data-count"), 10);

                    document.querySelectorAll(".btn-inline-shift-count").forEach(b => {
                        b.className = "btn btn-sm btn-light btn-inline-shift-count";
                    });
                    this.className = "btn btn-sm btn-primary btn-inline-shift-count";

                    const shift2Box = document.getElementById("inlineShift2Wrapper") || document.getElementById("inlineShift2Box");
                    if (shift2Box) {
                        shift2Box.classList.toggle("d-none", count === 1);
                    }
                });
            });
        }

        const btnApplyMonthly = document.getElementById("btnExecuteApplyMonthly");
        if (btnApplyMonthly) {
            btnApplyMonthly.addEventListener("click", applyMonthlyQuickSettings);
        }

        const btnSave = document.getElementById("btnSaveSchedule");
        if (btnSave) {
            btnSave.addEventListener("click", saveScheduleData);
        }

        // رویداد منتقل‌شده (delegation) برای دکمه‌های تعداد شیفت روی کارت روزها
        const daysContainer = document.getElementById("daysScheduleContainer");
        if (daysContainer) {
            daysContainer.addEventListener("click", function (e) {
                const btn = e.target.closest(".btn-day-shift-count");
                if (!btn) return;
                const dayIndex = parseInt(btn.getAttribute("data-day"), 10);
                const count = parseInt(btn.getAttribute("data-count"), 10);
                const item = scheduleState.find(x => x.day === dayIndex);
                if (item) {
                    item.shiftCount = count;
                    refreshDayCard(dayIndex);
                }
            });
        }
    }

    // ==========================================
    // ۴. ساخت ساختار داده‌ای ماه
    // ==========================================
    function generateMonthSchedule(year, month) {
        scheduleState = [];
        const totalDays = getMonthDaysCount(year, month);

        for (let day = 1; day <= totalDays; day++) {
            const dayOfWeekIndex = getJalaliDayOfWeekIndex(year, month, day);
            const isFriday = (dayOfWeekIndex === 6);

            scheduleState.push({
                day: day,
                dayName: weekDaysFa[dayOfWeekIndex],
                dayOfWeekIndex: dayOfWeekIndex,
                isOff: isFriday,
                shiftCount: 2,
                shift1: {
                    startTime: "09:00",
                    endTime: "14:00",
                    slotDuration: 60,
                    staff: isFriday ? [] : [{ ...availableStaff[0] }, { ...availableStaff[2] }]
                },
                shift2: {
                    startTime: "16:00",
                    endTime: "21:00",
                    slotDuration: 60,
                    staff: isFriday ? [] : [{ ...availableStaff[1] }]
                }
            });
        }

        allFridaysAreHoliday = true;
        updateFridayButton();
        renderAllCards();
    }

    function groupScheduleByWeeks(scheduleList, monthName) {
        const weeks = [];
        let currentWeekDays = [];
        let weekIndex = 0;

        scheduleList.forEach((dayData, idx) => {
            currentWeekDays.push(dayData);
            if (dayData.dayOfWeekIndex === 6 || idx === scheduleList.length - 1) {
                const startDay = currentWeekDays[0].day;
                const endDay = currentWeekDays[currentWeekDays.length - 1].day;
                weeks.push({
                    weekNumber: weekIndex + 1,
                    title: `هفته ${weekNumbersFa[weekIndex] || (weekIndex + 1)}`,
                    dateRange: startDay === endDay ? `${startDay} ${monthName}` : `${startDay} الی ${endDay} ${monthName}`,
                    days: currentWeekDays
                });
                currentWeekDays = [];
                weekIndex++;
            }
        });

        return weeks;
    }

    function jalaliDate(day) {
        return `${currentYear}/${currentMonth}/${day}`;
    }

    function renderAllCards() {
        const container = document.getElementById("daysScheduleContainer");
        if (!container) return;
        container.innerHTML = "";

        const month = parseInt(document.getElementById("scheduleMonthSelect")?.value, 10) || 7;
        const weeks = groupScheduleByWeeks(scheduleState, monthNamesFa[month]);

        weeks.forEach(week => {
            const section = document.createElement("div");
            section.className = "week-section mb-4";
            section.innerHTML = `
                <div class="d-flex align-items-center justify-content-between bg-light-primary p-3 rounded border border-primary border-dashed mb-3 week-header" style="cursor: pointer;" onclick="StudioScheduleManager.toggleWeek(${week.weekNumber})">
                    <span class="fw-bolder fs-6 text-gray-800">${week.title} <span class="badge badge-secondary fs-8 ms-2">${week.dateRange}</span></span>
                    <button type="button" class="btn btn-sm btn-icon" aria-label="باز یا بسته کردن ${week.title}"><i class="ki-duotone ki-down week-toggle-icon fs-4" data-week="${week.weekNumber}"><span class="path1"></span><span class="path2"></span></i></button>
                </div>
                <div class="week-days-container d-none" id="weekDays_${week.weekNumber}"></div>
            `;
            // روزها در ابتدا بسته‌اند؛ مناسبت‌های رسمی هفته در عنوان هفته هم دیده شود.
            const occasions = new Set(week.days.map(d => StudioOfficialHolidays.title(jalaliDate(d.day))).filter(Boolean));
            occasions.forEach(text => section.querySelector(".week-header > span").append(" ", StudioOfficialHolidays.label(text)));

            const daysContainer = section.querySelector(`#weekDays_${week.weekNumber}`);
            week.days.forEach(d => daysContainer.appendChild(renderDayCardHtml(d)));
            container.appendChild(section);
        });

        updateActiveDaysSummary();
    }

    // ==========================================
    // ۵. رندر کارت روزانه، چیپ پرسنل و بازه زمانی
    // ==========================================
    function renderDayCardHtml(data) {
        const card = document.createElement("div");
        card.className = `day-card p-4 mb-3 border rounded ${data.isOff ? 'is-off bg-light-danger' : 'bg-white'}`;
        card.id = `dayCard_${data.day}`;

        // فیلتر پرسنل باقی‌مانده جهت انتخاب در منو
        const staffOptionsShift1 = availableStaff
            .filter(s => !data.shift1.staff.some(x => x.id === s.id))
            .map(s => `<option value="${s.id}">${s.name} (${s.roleTitle})</option>`)
            .join('');

        const staffOptionsShift2 = availableStaff
            .filter(s => !data.shift2.staff.some(x => x.id === s.id))
            .map(s => `<option value="${s.id}">${s.name} (${s.roleTitle})</option>`)
            .join('');

        card.innerHTML = `
            <div class="row align-items-center g-3 hall-day-layout">
                <!-- ستون عنوان روز و سوییچ تعطیلی -->
                <div class="col-12 hall-day-heading">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center gap-3">
                            <div class="badge badge-circle badge-light-primary fw-bolder fs-6 p-4">${data.day}</div>
                            <div>
                                <div class="fw-bold text-gray-800 fs-6">${data.dayName}</div>
                                <div class="text-muted fs-8">روز ${data.day} ماه</div>
                                <div class="hall-day-occasion"></div>
                            </div>
                        </div>
                        <div class="form-check form-switch form-check-custom form-check-danger form-check-solid hall-day-off">
                            <input class="form-check-input h-20px w-35px chk-day-off" type="checkbox" id="off_${data.day}" ${data.isOff ? 'checked' : ''}/><label class="form-check-label" for="off_${data.day}">تعطیل</label>
                        </div>
                    </div>
                    <div class="d-flex align-items-center gap-1 mt-2 hall-shift-count">
                        <span class="fs-9 text-muted me-1">تعداد شیفت:</span>
                        <div class="btn-group btn-group-sm" role="group">
                            <button type="button" class="btn btn-sm ${data.shiftCount === 1 ? 'btn-primary' : 'btn-light'} btn-day-shift-count"
                                    data-day="${data.day}" data-count="1">تک شیفت</button>
                            <button type="button" class="btn btn-sm ${data.shiftCount !== 1 ? 'btn-primary' : 'btn-light'} btn-day-shift-count"
                                    data-day="${data.day}" data-count="2">۲ شیفت</button>
                        </div>
                    </div>
                </div>

                <!-- ستون شیفت‌ها -->
                <div class="col-12 shift-section-wrapper ${data.isOff ? 'd-none' : ''}">
                    <div class="row g-3">
                        <!-- شیفت ۱ -->
                        <div class="col-12 ${data.shiftCount === 2 ? 'col-md-6' : 'col-md-12'}" id="shift1Col_${data.day}">
                            <div class="shift-box p-3 border border-dashed rounded bg-light">
                                <div class="d-flex justify-content-between align-items-center mb-2 hall-shift-head">
                                    <span class="badge badge-light-primary fw-bold fs-8">شیفت ۱ (اصلی)</span>
                                    <div class="d-flex align-items-center gap-1">
                                        <span class="fs-9 text-muted">بازه نوبت:</span>
                                        <select class="form-select form-select-sm form-select-solid py-1 px-2 fs-8 w-auto"
                                                aria-label="مدت نوبت شیفت 1 روز ${data.day}" onchange="StudioScheduleManager.updateSlotDuration(${data.day}, 1, this.value)">
                                            ${getDurationOptionsHtml(data.shift1.slotDuration)}
                                        </select>
                                    </div>
                                </div>

                                <div class="d-flex align-items-center gap-2 mb-2 hall-time-row">
                                    <input type="time" class="form-control form-control-sm text-center py-1 px-2"
                                           aria-label="ساعت شروع شیفت 1 روز ${data.day}" value="${data.shift1.startTime}"
                                           onchange="StudioScheduleManager.updateTime(${data.day}, 1, 'startTime', this.value)"/>
                                    <span class="text-muted fs-8">تا</span>
                                    <input type="time" class="form-control form-control-sm text-center py-1 px-2"
                                           aria-label="ساعت پایان شیفت 1 روز ${data.day}" value="${data.shift1.endTime}"
                                           onchange="StudioScheduleManager.updateTime(${data.day}, 1, 'endTime', this.value)"/>
                                </div>

                                <div class="staff-tag-container mb-2 d-flex flex-wrap gap-1 align-items-center" id="staffContainer_${data.day}_1">
                                    ${renderStaffChips(data.day, 1, data.shift1.staff)}
                                </div>

                                ${renderSlotChips(data.shift1)}

                                <select class="form-select form-select-sm form-select-solid py-1 px-2 fs-8 text-muted"
                                        aria-label="افزودن پرسنل شیفت 1 روز ${data.day}" onchange="if(this.value){ StudioScheduleManager.addStaffToShift(${data.day}, 1, parseInt(this.value, 10)); this.value=''; }">
                                    <option value="">+ افزودن پرسنل به شیفت...</option>
                                    ${staffOptionsShift1}
                                </select>
                            </div>
                        </div>

                        <!-- شیفت ۲ -->
                        <div class="col-12 col-md-6 shift-2-wrapper ${data.shiftCount === 2 ? '' : 'd-none'}" id="shift2Wrapper_${data.day}">
                            <div class="shift-box p-3 border border-dashed rounded bg-light">
                                <div class="d-flex justify-content-between align-items-center mb-2 hall-shift-head">
                                    <span class="badge badge-light-success fw-bold fs-8">شیفت ۲ (عصر)</span>
                                    <div class="d-flex align-items-center gap-1">
                                        <span class="fs-9 text-muted">بازه نوبت:</span>
                                        <select class="form-select form-select-sm form-select-solid py-1 px-2 fs-8 w-auto"
                                                aria-label="مدت نوبت شیفت 2 روز ${data.day}" onchange="StudioScheduleManager.updateSlotDuration(${data.day}, 2, this.value)">
                                            ${getDurationOptionsHtml(data.shift2.slotDuration)}
                                        </select>
                                    </div>
                                </div>

                                <div class="d-flex align-items-center gap-2 mb-2 hall-time-row">
                                    <input type="time" class="form-control form-control-sm text-center py-1 px-2"
                                           aria-label="ساعت شروع شیفت 2 روز ${data.day}" value="${data.shift2.startTime}"
                                           onchange="StudioScheduleManager.updateTime(${data.day}, 2, 'startTime', this.value)"/>
                                    <span class="text-muted fs-8">تا</span>
                                    <input type="time" class="form-control form-control-sm text-center py-1 px-2"
                                           aria-label="ساعت پایان شیفت 2 روز ${data.day}" value="${data.shift2.endTime}"
                                           onchange="StudioScheduleManager.updateTime(${data.day}, 2, 'endTime', this.value)"/>
                                </div>

                                <div class="staff-tag-container mb-2 d-flex flex-wrap gap-1 align-items-center" id="staffContainer_${data.day}_2">
                                    ${renderStaffChips(data.day, 2, data.shift2.staff)}
                                </div>

                                ${renderSlotChips(data.shift2)}

                                <select class="form-select form-select-sm form-select-solid py-1 px-2 fs-8 text-muted"
                                        aria-label="افزودن پرسنل شیفت 2 روز ${data.day}" onchange="if(this.value){ StudioScheduleManager.addStaffToShift(${data.day}, 2, parseInt(this.value, 10)); this.value=''; }">
                                    <option value="">+ افزودن پرسنل به شیفت...</option>
                                    ${staffOptionsShift2}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const officialHoliday = StudioOfficialHolidays.labelFor(jalaliDate(data.day));
        if (officialHoliday) card.querySelector('.hall-day-occasion').append(officialHoliday);
        card.querySelector('.chk-day-off').addEventListener('change', (e) => toggleDayOff(data.day, e.target.checked));
        return card;
    }

    // تولید چیپ‌های پرسنل با دکمه حذف اختصاصی
    function renderStaffChips(day, shiftNumber, staffList) {
        if (!staffList || staffList.length === 0) {
            return `<span class="text-muted fs-8 fst-italic py-1">پرسنلی تخصیص داده نشده</span>`;
        }
        return staffList.map(s => `
            <span class="badge badge-light-${s.color || 'primary'} d-inline-flex align-items-center gap-2 py-1 px-2 fs-8 border border-${s.color || 'primary'} border-opacity-25">
                <span class="fw-bold text-${s.color || 'primary'}">${s.roleTitle || 'پرسنل'}:</span>
                <span class="text-gray-900 fw-semibold">${s.name}</span>
                <a href="javascript:void(0)"
                       onclick="StudioScheduleManager.removeStaff(${day}, ${shiftNumber}, ${s.id})"
                       class="hall-remove-staff" aria-label="حذف پرسنل از شیفت">
                        &times;
                    </a>
            </span>
        `).join('');
    }

    function refreshDayCard(day) {
        const item = scheduleState.find(x => x.day === day);
        const oldCard = document.getElementById(`dayCard_${day}`);
        if (item && oldCard) {
            const newCard = renderDayCardHtml(item);
            oldCard.replaceWith(newCard);
        }
    }

    function toggleWeek(weekNumber) {
        const container = document.getElementById(`weekDays_${weekNumber}`);
        const icon = document.querySelector(`.week-toggle-icon[data-week="${weekNumber}"]`);
        if (!container) return;
        const isClosed = container.classList.toggle("d-none");
        if (icon) {
            icon.className = isClosed ? "ki-duotone ki-down week-toggle-icon fs-4" : "ki-duotone ki-up week-toggle-icon fs-4";
        }
    }

    function toggleDayOff(day, isOff) {
        const item = scheduleState.find(x => x.day === day);
        if (item) {
            item.isOff = isOff;
            const card = document.getElementById(`dayCard_${day}`);
            if (card) {
                if (isOff) {
                    card.classList.add('is-off', 'bg-light-danger');
                    card.classList.remove('bg-white');
                    card.querySelectorAll('.shift-section-wrapper').forEach(el => el.classList.add('d-none'));
                } else {
                    card.classList.remove('is-off', 'bg-light-danger');
                    card.classList.add('bg-white');
                    card.querySelectorAll('.shift-section-wrapper').forEach(el => el.classList.remove('d-none'));
                }
            }
            changedData = true;
            updateActiveDaysSummary();
        }
    }

    function addStaffToShift(day, shiftNumber, staffId) {
        const item = scheduleState.find(x => x.day === day);
        const selected = availableStaff.find(s => s.id === staffId);
        if (item && selected) {
            const shift = shiftNumber === 1 ? item.shift1 : item.shift2;
            if (!shift.staff.some(s => s.id === selected.id)) {
                shift.staff.push({ ...selected });
                refreshDayCard(day);
                changedData = true;
            }
        }
    }

    function removeStaff(dayNumber, shiftKey, staffId) {
        const day = scheduleState.find(d => d.day === dayNumber);
        if (!day) return;

        // پشتیبانی از هر دو: عدد (1/2) و رشته ("shift1"/"shift2")
        const resolvedKey = (shiftKey === 1 || shiftKey === '1') ? 'shift1'
            : (shiftKey === 2 || shiftKey === '2') ? 'shift2'
                : shiftKey; // اگر از قبل رشته درست باشد

        if (!day[resolvedKey]) {
            console.warn('shift not found:', resolvedKey, 'in day:', day);
            return;
        }

        day[resolvedKey].staff = day[resolvedKey].staff.filter(s => {
            const id = (typeof s === 'object') ? s.id : s;
            return id !== staffId;
        });

        refreshDayCard(dayNumber);
        changedData = true;
    }
    function updateTime(day, shiftNumber, field, value) {
        const item = scheduleState.find(x => x.day === day);
        if (item) {
            const shift = shiftNumber === 1 ? item.shift1 : item.shift2;
            shift[field] = value;

            changedData = true;
        }
    }

    function updateSlotDuration(day, shiftNumber, value) {
        const item = scheduleState.find(x => x.day === day);
        if (item) {
            const shift = shiftNumber === 1 ? item.shift1 : item.shift2;
            shift.slotDuration = parseInt(value, 10);
        }
    }

    function setDayShiftCount(dayNumber, count) {
        const day = scheduleState.find(d => d.day === dayNumber);
        if (!day) return;
        day.shiftCount = count;
        refreshDayCard(dayNumber);
    }

    // ==========================================
    // ۶. اعمال تنظیمات سریع ماهانه به کل روزها
    // ==========================================
    function applyMonthlyQuickSettings() {
        const s1Start = document.getElementById("inlineShift1Start")?.value || "09:00";
        const s1End = document.getElementById("inlineShift1End")?.value || "14:00";
        const s2Start = document.getElementById("inlineShift2Start")?.value || "16:00";
        const s2End = document.getElementById("inlineShift2End")?.value || "21:00";

        const s1Dur = parseInt(document.getElementById("inlineShift1Duration")?.value, 10) || 60;
        const s2Dur = parseInt(document.getElementById("inlineShift2Duration")?.value, 10) || 60;

        // مدت نوبت انتخاب‌شده در نوار تنظیم سریع ماهانه — روی هر دو شیفت اعمال می‌شود
        const monthlySlotDuration = parseInt(document.getElementById("inlineMonthlySlotDuration")?.value, 10) || 0;

        const staff1 = getSelectedInlineStaff(1);
        const staff2 = getSelectedInlineStaff(2);

        const applyToHolidays = document.getElementById("inlineApplyToHolidays")?.checked || false;

        const activeCountBtn = document.querySelector(".btn-inline-shift-count.btn-primary");
        const shiftCount = activeCountBtn ? parseInt(activeCountBtn.getAttribute("data-count"), 10) : 2;

        scheduleState.forEach(day => {
            if (!day.isOff || applyToHolidays) {
                day.shiftCount = shiftCount;

                // تنظیم شیفت ۱
                day.shift1.startTime = s1Start;
                day.shift1.endTime = s1End;
                day.shift1.slotDuration = monthlySlotDuration || s1Dur;
                if (staff1 && staff1.length > 0) {
                    day.shift1.staff = staff1.map(s => ({ ...s }));
                }

                // تنظیم شیفت ۲
                day.shift2.startTime = s2Start;
                day.shift2.endTime = s2End;
                day.shift2.slotDuration = monthlySlotDuration || s2Dur;
                if (staff2 && staff2.length > 0) {
                    day.shift2.staff = staff2.map(s => ({ ...s }));
                }
            }
        });

        renderAllCards();
    }

    function generateSlots(startTime, endTime, durationMinutes) {
        const slots = [];
        const [sh, sm] = startTime.split(':').map(Number);
        const [eh, em] = endTime.split(':').map(Number);
        let current = sh * 60 + sm;
        const end = eh * 60 + em;
        while (current + durationMinutes <= end) {
            const s = `${String(Math.floor(current / 60)).padStart(2, '0')}:${String(current % 60).padStart(2, '0')}`;
            current += durationMinutes;
            const e = `${String(Math.floor(current / 60)).padStart(2, '0')}:${String(current % 60).padStart(2, '0')}`;
            slots.push({ start: s, end: e });
        }
        return slots;
    }

    function renderSlotChips(slots) {
        if (!slots.length) return '';
        return `<div class="slot-chips-container mt-2">
        ${slots.map(s => `<span class="slot-chip">${s.start}–${s.end}</span>`).join('')}
    </div>`;
    }

    function toggleAllFridays() {
        allFridaysAreHoliday = !allFridaysAreHoliday;

        scheduleState.forEach(day => {
            if (day.dayName === "جمعه") {
                day.isOff = allFridaysAreHoliday;
            }
        });

        updateFridayButton();
        renderAllCards();
    }

    function updateFridayButton() {
        const btn = document.getElementById("btnToggleAllFridays");
        if (!btn) return;

        if (allFridaysAreHoliday) {
            btn.innerHTML = `<i class="ki-duotone ki-calendar-tick fs-4 me-1"><span class="path1"></span><span class="path2"></span><span class="path3"></span><span class="path4"></span><span class="path5"></span><span class="path6"></span></i> فعال‌سازی تمام جمعه‌ها`;
            btn.className = "btn btn-sm btn-light-success";
        } else {
            btn.innerHTML = `<i class="ki-duotone ki-calendar-remove fs-4 me-1"><span class="path1"></span><span class="path2"></span></i> تعطیلی تمام جمعه‌ها`;
            btn.className = "btn btn-sm btn-light-danger";
        }
    }

    function updateActiveDaysSummary() {
        const activeCount = scheduleState.filter(d => !d.isOff).length;
        const countEl = document.getElementById("activeDaysCount");
        if (countEl) countEl.innerText = activeCount;
    }

    async function fetchMonthSchedule() {
        const serial = ++loadSerial;
        // ماهی که خوانده نشده ذخیره نشود؛ وگرنه برنامهٔ پیش‌فرض جای برنامهٔ ثبت‌شده می‌نشیند.
        setSaveEnabled(false);
        const route = `/ShiftSchedule/GetMonthSchedule?year=${currentYear}&month=${currentMonth}&hallId=${currentHallId}`;
        await ajaxGet(route, function (res) {
            if (serial !== loadSerial) return;
            if (!res || !res.success) {
                toastr.error((res && res.message) || 'برنامهٔ این ماه خوانده نشد.');
                return;
            }
            setSaveEnabled(true);
            if (res.data && res.data.length > 0) {
                // اعمال داده‌های ذخیره‌شده سرور روی scheduleState
                res.data.forEach(serverDay => {
                    const localDay = scheduleState.find(d => d.day === serverDay.day);
                    if (localDay) {
                        localDay.isOff = serverDay.isOff;
                        localDay.shiftCount = serverDay.shiftCount;
                        if (serverDay.shift1) localDay.shift1 = serverDay.shift1;
                        if (serverDay.shift2) localDay.shift2 = serverDay.shift2;
                    }
                });
                renderAllCards();
            }
        }, function () {
            if (serial === loadSerial) toastr.error('برنامهٔ این ماه خوانده نشد. پنجره را ببندید و دوباره باز کنید.');
        }).catch(() => { /* پیام در بالا نشان داده شد */ });
    }

    async function saveScheduleData() {
        const btnSave = document.getElementById("btnSaveSchedule");
        if (btnSave) btnSave.disabled = true;

        const payload = {
            year: parseInt(document.getElementById("scheduleYearSelect").value),
            month: parseInt(document.getElementById("scheduleMonthSelect").value),
            hallId: currentHallId,
            scheduleDays: scheduleState
        };

        try {
            const method = 'POST';
            const route = '/ShiftSchedule/SaveMonthSchedule';
            const result = await ajaxAuthCall(method, route, payload);

            //const result = await response.json();
            if (result.success) {
                changedData = false;
                toastr.success('برنامه شیفت‌های کاری با موفقیت ذخیره شد.');
                const modalEl = document.getElementById('studioShiftScheduleModal');
                if (modalEl && window.bootstrap) {
                    bootstrap.Modal.getInstance(modalEl)?.hide();
                }
            } else {
                toastr.error(result.message || 'خطا در ذخیره‌سازی داده‌ها.');
            }
        } catch (error) {
            toastr.error('خطای ارتباط با سرور.');
        } finally {
            if (btnSave) btnSave.disabled = false;
        }
    }

    // ==========================================
    // متدهای عمومی قابل دسترسی
    // ==========================================
    return {
        init: init,
        beginLoad: beginLoad,
        isCurrentLoad: isCurrentLoad,
        scheduleState: scheduleState,
        updateTime: updateTime,
        updateSlotDuration: updateSlotDuration,
        addStaffToShift: addStaffToShift,
        removeStaff: removeStaff,
        applyMonthlyQuickSettings: applyMonthlyQuickSettings,
        toggleAllFridays: toggleAllFridays,
        toggleWeek: toggleWeek,
        toggleDayOff: toggleDayOff,
        saveScheduleData: saveScheduleData,
        loadAvailableStaff: loadAvailableStaff,
        fetchMonthSchedule: fetchMonthSchedule
    };
})();
function loadHallCalendarData(hallId, year, month) {
    showProgress();
    const serial = StudioScheduleManager.beginLoad();
    const officialHolidays = StudioOfficialHolidays.load();
    StudioScheduleManager.loadAvailableStaff(async function (staffList) {
        await officialHolidays;
        if (!StudioScheduleManager.isCurrentLoad(serial)) return;
        StudioScheduleManager.init(hallId, year, month);
        await StudioScheduleManager.fetchMonthSchedule();
        hideProgress();
    });
}