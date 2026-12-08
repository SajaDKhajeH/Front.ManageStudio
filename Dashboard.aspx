<%@ Page Title="نوبت‌دهی - نسخه جدید" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" %>

<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="Server">
    <%--<link href="assets/css/cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/all.min.css" rel="stylesheet" />--%>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <link href="assets/css/studio-v2/dashboard-base-scoped.css?v=3" rel="stylesheet" />
    <link href="assets/css/studio-v2/dashboard-studio-v2.css?v=9" rel="stylesheet" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="Server">
    <div class="st2-root" id="st2Root" dir="rtl">
    <div class="dashboard-wrapper">

        <!-- PAGE HEADER -->
        <div class="page-header">
            <div class="page-title">
                <div class="page-title-icon"><i class="fa-solid fa-camera"></i></div>
                <div>
                    <h1>مدیریت نوبت‌دهی</h1>
                </div>
            </div>
            <div class="header-actions">
                <%-- Loyalty Club: shortcut only, does not mutate booking logic --%>
                <a class="btn btn-ghost" href="LoyaltyDashboard.aspx" data-lc-entry title="باشگاه مشتریان">✦ باشگاه مشتریان</a>
                <button class="btn btn-ghost" onclick="openWorkHoursModal()">
                    <i class="fa-regular fa-clock"></i>
                    تنظیم ساعات کاری

               
                </button>
                <button class="btn btn-primary" onclick="openAddModalAtTime()">
                    <i class="fa-solid fa-plus"></i>
                    نوبت جدید
                </button>
            </div>
        </div>

        <div id="st2AlertDigestMount"></div>

        <!-- LOCATION TABS -->
        <div class="location-tabs-bar" role="tablist" aria-label="شعبه‌ها">
        </div>

        <!-- HALL TABS -->
        <div class="hall-tabs-section">
            <div class="hall-tabs-header">
                <div class="hall-tabs-header-title">
                    <i class="fa-solid fa-door-open" style="color: var(--primary)"></i>
                    سالن‌های شعبه مرکزی
                </div>
                <div id="st2HallCounts" class="st2-hall-counts" role="status" aria-live="polite" aria-atomic="true" hidden>
                    <div class="st2-hall-counts-context">
                        <span class="st2-hall-counts-dot" id="st2HallCountsDot" aria-hidden="true"></span>
                        <strong id="st2HallCountsName"></strong>
                        <small id="st2HallCountsDate"></small>
                    </div>
                    <div class="st2-hall-counts-values">
                        <span class="st2-hall-count st2-hall-count-day">
                            <i class="fa-regular fa-calendar" aria-hidden="true"></i>
                            <span>نوبت این روز</span><b id="st2HallCountDay">—</b>
                        </span>
                        <span class="st2-hall-count st2-hall-count-week" id="st2HallCountWeekBox">
                            <i class="fa-solid fa-calendar-week" aria-hidden="true"></i>
                            <span>کل نوبت‌های هفته</span><b id="st2HallCountWeek">—</b>
                        </span>
                    </div>
                    <small id="st2HallCountsStatus" class="st2-hall-counts-status" hidden></small>
                </div>
            </div>
            <div class="hall-tabs-bar" role="tablist" aria-label="سالن‌ها">
            </div>
        </div>


        <div class="shift-bar">
            <div class="shift-chip shift-chip--1" id="chips-shift-1" style="display: none">
                <span class="chip-badge">شیفت ۱</span>
                <span class="chip-sep"></span>
                <svg class="chip-icon" viewBox="0 0 16 16" aria-hidden="true">
                    <circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.5" fill="none" />
                    <path d="M8 4.5v3.75l2.5 1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none" />
                </svg>
                <span>۰۸:۰۰ – ۱۳:۰۰</span>
                <span class="chip-sep"></span>
                <svg class="chip-icon" viewBox="0 0 16 16" aria-hidden="true">
                    <rect x="2" y="3.5" width="12" height="10" rx="1.5" stroke="currentColor" stroke-width="1.5" fill="none" />
                    <path d="M2 7h12M5.5 2v3M10.5 2v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                </svg>
                <span>هر ۳۰ دقیقه</span>
                <span class="chip-sep"></span>
                <svg class="chip-icon" viewBox="0 0 16 16" aria-hidden="true">
                    <circle cx="8" cy="5.5" r="2.5" stroke="currentColor" stroke-width="1.5" fill="none" />
                    <path d="M2.5 13c0-3 2.5-4.5 5.5-4.5s5.5 1.5 5.5 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none" />
                </svg>
                <span class="chip-staff" title="علی رضایی، سارا محمدی، رضا کریمی، نیلوفر احمدی، مریم صادقی">علی رضایی، سارا محمدی، رضا کریمی، نیلوفر احمدی، مریم صادقی
                </span>
            </div>

            <div class="shift-chip shift-chip--2" id="chips-shift-2" style="display: none">
                <span class="chip-badge">شیفت ۲</span>
                <span class="chip-sep"></span>
                <svg class="chip-icon" viewBox="0 0 16 16" aria-hidden="true">
                    <circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.5" fill="none" />
                    <path d="M8 4.5v3.75l2.5 1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none" />
                </svg>
                <span>۱۴:۰۰ – ۲۰:۰۰</span>
                <span class="chip-sep"></span>
                <svg class="chip-icon" viewBox="0 0 16 16" aria-hidden="true">
                    <rect x="2" y="3.5" width="12" height="10" rx="1.5" stroke="currentColor" stroke-width="1.5" fill="none" />
                    <path d="M2 7h12M5.5 2v3M10.5 2v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                </svg>
                <span>هر ۱۵ دقیقه</span>
                <span class="chip-sep"></span>
                <svg class="chip-icon" viewBox="0 0 16 16" aria-hidden="true">
                    <circle cx="8" cy="5.5" r="2.5" stroke="currentColor" stroke-width="1.5" fill="none" />
                    <path d="M2.5 13c0-3 2.5-4.5 5.5-4.5s5.5 1.5 5.5 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none" />
                </svg>
                <span class="chip-staff" title="علی رضایی، سارا محمدی، رضا کریمی، نیلوفر احمدی، مریم صادقی">علی رضایی، سارا محمدی، رضا کریمی، نیلوفر احمدی، مریم صادقی
                </span>
            </div>
        </div>

        <section id="st2Capacity" class="st2-capacity" aria-label="ظرفیت روز انتخاب‌شده">
          <div class="st2-capacity-label"><i class="fa-solid fa-chart-simple"></i><div><b>ظرفیت نوبت‌دهی این روز</b><small id="st2CapacityContext">براساس سالن و شیفت انتخاب‌شده</small></div></div>
          <div class="st2-capacity-numbers" id="st2CapacityNumbers" aria-live="polite"><span>در حال دریافت اطلاعات...</span></div>
          <div class="st2-capacity-progress" aria-hidden="true"><span id="st2CapacityFill"></span></div>
        </section>
        <div id="st2SetupNotice" class="st2-setup-notice" role="status" hidden></div>
        <!-- WEEK NAVIGATION -->
        <div class="week-nav">
            <div class="week-nav-center">
                <button class="week-nav-btn" onclick="changeWeek(-1)" aria-label="هفته قبل">
                    <i class="fa-solid fa-chevron-right"></i>
                </button>
                <div class="week-title" id="weekTitle"></div>
                <button class="week-nav-btn" onclick="changeWeek(1)" aria-label="هفته بعد">
                    <i class="fa-solid fa-chevron-left"></i>
                </button>
            </div>
            <div class="week-nav-right">
                <!-- برو به تاریخ با پاپ‌اور -->
                <button class="btn btn-ghost btn-sm" id="btnSetProjectForAllTurn" onclick="onBtnSetProjectForAllTurnClicked(this);">
                    <i class="fa-regular fa-add"></i>
                    <span>ثبت پروژه برای همه نوبت‌ها</span>
                </button>
                <div class="goto-date-wrapper">
                    <button class="btn btn-ghost btn-sm" id="gotoDateBtn" onclick="toggleGotoDatePopover(event)">
                        <i class="fa-regular fa-calendar-days"></i>
                        <span>برو به تاریخ</span>
                    </button>
                    <div class="goto-date-popover" id="gotoDatePopover">
                        <input type="text"
                            id="gotoDateInput"
                            class="goto-date-input"
                            placeholder="۱۴۰۵/۰۴/۱۴"
                            maxlength="10"
                            oninput="autoSlashDate(this)"
                            onkeydown="if(event.key==='Enter') goToDate()">
                        <button class="btn btn-primary btn-sm" onclick="goToDate()">
                            <i class="fa-solid fa-arrow-left"></i>
                            برو
                       
                        </button>
                    </div>
                </div>
                <button class="btn btn-ghost btn-sm" onclick="goToday()">
                    برو به امروز
               
                </button>
            </div>

        </div>

        <!-- V4: one persistent operation banner, independent of any appointment card or day rendering. -->
        <section id="st2BookingMode" class="st2-booking-mode" hidden aria-label="انتخاب مقصد نوبت">
            <div class="st2-mode-heading">
                <span class="st2-mode-icon" aria-hidden="true"><i id="st2ModeIcon" class="fa-solid fa-right-left"></i></span>
                <strong id="st2ModeTitle" role="status" aria-live="polite"></strong>
            </div>
            <button type="button" id="st2CancelMode" class="st2-mode-cancel"><i class="fa-solid fa-xmark" aria-hidden="true"></i><span id="st2CancelModeText">انصراف از عملیات</span></button>
            <div class="st2-mode-copy">
                <span id="st2ModeSource"></span>
                <small id="st2ModeTarget"></small>
                <small id="st2ModeHint"></small>
            </div>
        </section>

        <!-- MAIN SCHEDULER GRID -->
        <div class="scheduler-grid">
            <!-- LEFT: DAYS PANEL -->
            <div class="days-panel">
                <div class="days-panel-header">
                    <h3>روزهای هفته</h3>
                    <p></p>
                </div>
                <div id="daysList"></div>
            </div>

            <!-- RIGHT: SCHEDULE PANEL -->
            <div class="schedule-panel">
                <div class="schedule-panel-header">
                    <div class="selected-day-title">
                        <div class="date-icon">
                            <span class="d-num" id="headerDayNum"></span>
                            <span class="d-mon"></span>
                        </div>
                        <div>
                            <h2 id="headerDayName"></h2>
                            <p id="headerDayFull"></p>
                        </div>
                    </div>
                    <div class="schedule-stats" id="scheduleStats"></div>
                </div>
                <div class="st2-slot-toolbar">
                    <div class="st2-slot-filter" role="group" aria-label="فیلتر نوبت‌ها">
                        <button type="button" id="st2ShowAll" aria-pressed="true">همه نوبت‌ها</button>
                        <button type="button" id="st2ShowFree" aria-pressed="false"><i class="fa-regular fa-clock" aria-hidden="true"></i> فقط نوبت‌های خالی</button>
                        <button type="button" id="st2ShowCanceled" aria-pressed="false"><i class="fa-solid fa-ban" aria-hidden="true"></i> نوبت‌های کنسل‌شده</button>
                    </div>
                    <span id="st2SlotFilterStatus" aria-live="polite"></span>
                </div>
                <div class="timeslots-container" id="timeslotsContainer"></div>
                <section id="st2CanceledPanel" class="st2-canceled-panel" hidden aria-label="نوبت‌های کنسل‌شده">
                    <div class="st2-canceled-head"><div><strong>نوبت‌های کنسل‌شده</strong><p>این نوبت‌ها ظرفیت سالن را اشغال نمی‌کنند. برای فعال‌سازی دوباره، «بازگردانی نوبت» را بزنید.</p></div><button type="button" id="st2ReloadCanceled" class="st2-restore-btn">به‌روزرسانی</button></div>
                    <div id="st2CanceledList" aria-live="polite"></div>
                </section>
                <div id="st2NoFree" class="st2-no-free" hidden role="status">در این روز و سالن، نوبت خالی قابل انتخاب وجود ندارد.</div>
            </div>

        </div>
    </div>

    <!-- WORK HOURS MODAL -->
    <div class="modal-overlay" id="workHoursModal" role="dialog" aria-modal="true" aria-labelledby="whModalTitle">
        <div class="modal-box">
            <div class="modal-header">
                <h3 id="whModalTitle"><i class="fa-regular fa-clock" style="color: var(--primary); margin-left: 8px"></i>تنظیم ساعات کاری</h3>
                <button class="modal-close" onclick="closeWorkHoursModal()" aria-label="بستن">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>

            <div class="form-group">
                <label class="form-label">بازه ساعات کاری</label>
                <div class="time-inputs-row">
                    <div class="time-input-wrap">
                        <i class="fa-regular fa-sun"></i>
                        <input type="time" id="workStart" value="08:00" aria-label="ساعت شروع">
                    </div>
                    <div class="time-input-wrap">
                        <i class="fa-regular fa-moon"></i>
                        <input type="time" id="workEnd" value="22:30" aria-label="ساعت پایان">
                    </div>
                </div>
            </div>

            <div class="form-group">
                <label class="form-label">مدت زمان هر اسلات (دقیقه)</label>
                <div class="slot-duration-options">
                    <button class="duration-option" onclick="setDuration(this, 5)">5 دقیقه</button>
                    <button class="duration-option" onclick="setDuration(this, 15)">15 دقیقه</button>
                    <button class="duration-option" onclick="setDuration(this, 30)">30 دقیقه</button>
                    <button class="duration-option active" onclick="setDuration(this, 60)">1 ساعت</button>
                    <button class="duration-option" onclick="setDuration(this, 90)">1.5 ساعت</button>
                    <button class="duration-option" onclick="setDuration(this, 120)">2 ساعت</button>
                    <button class="duration-option" onclick="setDuration(this, 150)">2.5 ساعت</button>
                    <button class="duration-option" onclick="setDuration(this, 180)">3 ساعت</button>
                </div>
            </div>

            <div class="modal-footer">
                <button class="btn btn-ghost" onclick="closeWorkHoursModal()">انصراف</button>
                <button class="btn btn-primary" onclick="applyWorkHours()">
                    <i class="fa-solid fa-check"></i>
                    اعمال

               
                </button>
            </div>
        </div>
    </div>

    <!-- HOLIDAYS MODAL -->
    <div class="modal-overlay" id="holidaysModal" role="dialog" aria-modal="true" aria-labelledby="holidaysModalTitle">
        <div class="modal-box">
            <div class="modal-header">
                <h3 id="holidaysModalTitle"><i class="fa-solid fa-umbrella-beach" style="color: var(--primary); margin-left: 8px"></i>مدیریت تعطیلات</h3>
                <button class="modal-close" onclick="closeHolidaysModal()" aria-label="بستن">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>

            <div class="form-group">
                <label class="form-label">افزودن تعطیلی</label>
                <div class="time-inputs-row">
                    <input type="text" id="holidayDate" class="goto-date-input" placeholder="۱۴۰۵/۰۴/۱۵" maxlength="10" oninput="autoSlashDate(this)">
                    <input type="text" id="holidayDesc" class="goto-date-input" placeholder="توضیحات (اختیاری)">
                    <button class="btn btn-primary btn-sm" onclick="addHoliday()">
                        <i class="fa-solid fa-plus"></i>افزودن
                   
                    </button>
                </div>
            </div>

            <div class="form-group">
                <label class="form-label">لیست تعطیلات</label>
                <div id="holidaysList"></div>
            </div>

            <div class="modal-footer">
                <button class="btn btn-ghost" onclick="closeHolidaysModal()">بستن</button>
            </div>
        </div>
    </div>

    <!-- نوبت‌های روز و وضعیت پروژه‌های ثبت‌شده، با داده واقعی API -->
    <div class="modal-overlay" id="st2DayProjectsModal" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="st2DayProjectsTitle" onclick="if(event.target===this)st2CloseDayProjects()">
        <div class="modal-box st2-day-projects-box" dir="rtl">
            <div class="st2-dp-modal-header">
                <div><h3 id="st2DayProjectsTitle"><i class="fa-solid fa-folder-open"></i> پروژه‌های نوبت‌های روز</h3>
                <p id="st2DayProjectsSubtitle"></p></div>
                <button type="button" class="st2-dp-close" onclick="st2CloseDayProjects()" aria-label="بستن"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="st2-day-projects-stats" id="st2DayProjectsStats" aria-live="polite"></div>
            <div class="st2-dp-toolbar">
                <label><input type="checkbox" id="st2DayProjectsOnlyMissing" onchange="st2RenderDayProjects()" /> فقط نوبت‌های فاقد پروژه</label>
                <button type="button" onclick="st2ReloadDayProjects()"><i class="fa-solid fa-rotate"></i> به‌روزرسانی</button>
            </div>
            <div class="st2-day-projects-list" id="st2DayProjectsList" role="list" aria-live="polite"></div>
            <div class="st2-dp-modal-footer">
                <span>ثبت هر پروژه از مسیر اصلی «ثبت پروژه» انجام می‌شود.</span>
                <div class="st2-dp-footer-buttons">
                    <button type="button" class="st2-dp-dismiss" onclick="st2CloseDayProjects()">بستن</button>
                    <button type="button" class="st2-dp-bulk" id="st2CreateAllProjectsBtn" onclick="st2CreateAllDayProjects()" disabled>ثبت گروهی پروژه‌ها</button>
                </div>
            </div>
        </div>
    </div>
    </div> <!-- /st2Root -->
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="Server">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
    <script>
        // ===== STATE =====
        const state = {
            selectedDayIndex: 0,
            workStart: '08:00',
            workEnd: '22:00',
            slotDuration: 60, // minutes
            currentWeekOffset: 0,
            selectedLocationId: null,
            selectedHallId: null,
            selectedHall: null,   // full hall object {id,title,color,defaultProjectTypeId,...}
            selectedDateShamsi: '',
            shift1: null,//{workStart: '08:00',workEnd: '22:00',slotDuration: 60,staffNames:''}
            shift2: null//{workStart: '08:00',workEnd: '22:00',slotDuration: 60,staffNames:''}
        };
        let weekDates = [];
        // ─── Live data caches (populated from API) ─────────────────
        let locationsData = [];   // [{id,title,count}]
        let hallsData = [];       // [{id,title,color,priority,defaultProjectTypeId,defaultProjectTypeTitle}]
        let dayCountMap = {};      // { '<jalaliDate>': count }
        // Hall/week ownership prevents late responses from showing another hall's counts.
        let st2CountRequest = 0;
        let st2CountResult = null;
        let st2CountHallLocation = null;
        let daySchedules = [];     // [{id,client,typeLabel,time,duration,note}] for the selected day
        let holidays = [];         // [{id,date,description}]

        const dayNames = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];

        const jalaliMonthNames = [
            'فروردین', 'اردیبهشت', 'خرداد', 'تیر',
            'مرداد', 'شهریور', 'مهر', 'آبان',
            'آذر', 'دی', 'بهمن', 'اسفند'
        ];

        // تابع چک کردن تعطیلی (تاریخ‌ها به لاتین مقایسه می‌شوند)
        function getHoliday(dateStr) {
            return holidays.find(h => toLatinNum(h.date) === dateStr);
        }

        // ===== HELPERS =====
        function timeToMinutes(t) {
            try {
                const [h, m] = t.split(':').map(Number);
                return h * 60 + m;
            }
            catch {
                return 0;
            }
        }

        function minutesToTime(m) {
            const h = Math.floor(m / 60).toString().padStart(2, '0');
            const min = (m % 60).toString().padStart(2, '0');
            return `${h}:${min}`;
        }

        function toPersianNum(n) {
            return String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
        }

        // نوبت‌های روز انتخاب‌شده از API بارگذاری شده و در daySchedules نگهداری می‌شود.
        // شمارش هر روز از dayCountMap خوانده می‌شود.
        function getDayCount(dayIdx) {
            const dateStr = toLatinNum(weekDates[dayIdx] || '');
            return dayCountMap[dateStr]?.count ?? 0;
        }

        function isShiftOff(dayIdx) {
            const dateStr = toLatinNum(weekDates[dayIdx] || '');
            return dayCountMap[dateStr]?.isOff ?? false;
        }

        // ===== SELECTED HALL / DAY / WEEK COUNTS =====
        function st2HallCountsKey(dates) {
            return [state.selectedLocationId, state.selectedHallId, toLatinNum(dates[0]), toLatinNum(dates[6])].join('|');
        }

        function st2RenderHallCounts() {
            const box = document.getElementById('st2HallCounts');
            if (!box) return;
            const hall = state.selectedHall;
            if (!hall || !state.selectedHallId || st2CountHallLocation === null ||
                String(st2CountHallLocation) !== String(state.selectedLocationId)) {
                box.hidden = true;
                return;
            }
            const dates = getWeekDates(state.currentWeekOffset);
            const selectedDate = dates[state.selectedDayIndex];
            const result = st2CountResult && st2CountResult.key === st2HallCountsKey(dates) ? st2CountResult : null;
            const ready = result && result.status === 'ready';
            const error = result && result.status === 'error';
            const put = (id, value) => {
                const node = document.getElementById(id);
                if (node.textContent !== value) node.textContent = value;
            };
            put('st2HallCountsName', hall.title || 'سالن انتخاب‌شده');
            put('st2HallCountsDate', `${dayNames[state.selectedDayIndex]} ${selectedDate}`);
            document.getElementById('st2HallCountsDot').style.backgroundColor = hall.color || '#4659d8';
            document.getElementById('st2HallCountWeekBox').title = `از ${dates[0]} تا ${dates[6]}`;
            put('st2HallCountDay', ready ? toPersianNum(dayCountMap[toLatinNum(selectedDate)]?.count ?? 0) : '—');
            put('st2HallCountWeek', ready ? toPersianNum(dates.reduce((sum, date) => sum + (dayCountMap[toLatinNum(date)]?.count ?? 0), 0)) : '—');
            const status = document.getElementById('st2HallCountsStatus');
            put('st2HallCountsStatus', ready ? '' : error ? 'دریافت آمار ناموفق بود' : 'در حال دریافت آمار…');
            status.hidden = !!ready;
            box.hidden = false;
        }

        // ===== RENDER DAYS =====
        // ابزار تبدیل عدد فارسی به انگلیسی
        function toLatinNum(str) {
            return String(str).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776);
        }

        function renderDays() {
            const container = document.getElementById('daysList');
            container.innerHTML = '';

            weekDates = getWeekDates(state.currentWeekOffset);
            st2RenderHallCounts();
            dayNames.forEach((name, i) => {
                const count = getDayCount(i);
                const isSelected = i === state.selectedDayIndex;

                const dateStr = weekDates[i] || '';
                const holiday = getHoliday(toLatinNum(dateStr));
                const isHoliday = !!holiday;

                const item = document.createElement('div');
                item.className = `day-item${isSelected ? ' selected' : ''}${isHoliday ? ' holiday' : ''}`;
                item.setAttribute('role', 'button');
                item.setAttribute('tabindex', '0');
                item.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
                let isOff = false;
                // tooltip علت تعطیل
                if (isHoliday) {
                    item.setAttribute('title', `🎉 ${holiday.description || 'تعطیل'}`);
                } else {
                    isOff = isShiftOff(i);

                    if (isOff) {
                        item.setAttribute('title', 'شیفت تعطیل');
                        item.className += ' holiday ';
                    }
                }

                const parts = dateStr.split('/');
                const monthIndex = parseInt(toLatinNum(parts[1] || '1'), 10) - 1;
                const dayNum = parseInt(toLatinNum(parts[2] || '1'), 10);
                const monthName = jalaliMonthNames[monthIndex] || '';

                item.innerHTML = `
            <div class="day-item-right">
                <div class="day-circle">
                    <span class="day-num">${toPersianNum(dayNum)}</span>
                    <span class="day-month">${monthName}</span>
                </div>
                <div class="day-info">
                    <h4>${name}</h4><p>
                        ${isHoliday ? `<span class="holiday-tag">تعطیل</span>` : isOff ? `<span class="holiday-tag">شیفت تعطیل</span>` : ''}
                        ${count > 0 ? toPersianNum(count) + ' نوبت' : 'خالی'}
                    </p>
                </div>
            </div>
            <div class="day-appt-count">
                <span class="appt-count-badge ${count === 0 ? 'empty' : count >= 4 ? 'busy' : ''}">
                    ${toPersianNum(count)}
                </span>
                <span class="appt-count-label">نوبت</span>
            </div>
        `;

                item.addEventListener('click', () => {
                    selectDay(i);
                });
                item.addEventListener('keydown', e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        selectDay(i);
                    }
                });
                container.appendChild(item);
            });
        }

        function minutesToLabel(totalMinutes) {
            totalMinutes = Math.max(0, Math.round(totalMinutes));
            const h = Math.floor(totalMinutes / 60);
            const m = totalMinutes % 60;
            if (h === 0) return `${toPersianNum(m)} دقیقه`;
            if (m === 0) return `${toPersianNum(h)} ساعت`;
            return `${toPersianNum(h)} ساعت و ${toPersianNum(m)} دقیقه`;
        }
        // ===== RENDER SCHEDULE (timeslots) =====
        function renderSchedule() {
            const dayIdx = state.selectedDayIndex;
            const dayAppts = daySchedules;
            const container = document.getElementById('timeslotsContainer');
            container.innerHTML = '';

            // ── هدر تاریخ ──
            weekDates = getWeekDates(state.currentWeekOffset);
            const selectedDateStr = weekDates[dayIdx];
            const parts = toLatinNum(selectedDateStr).split('/');
            const year = parts[0];
            const month = parts[1];
            const day = parts[2];
            const monthName = jalaliMonthNames[parseInt(month) - 1];

            document.getElementById('headerDayNum').textContent = toPersianNum(day);
            document.getElementById('headerDayName').textContent = dayNames[dayIdx];
            document.getElementById('headerDayFull').textContent =
                `${toPersianNum(day)} ${monthName} ${toPersianNum(year)}`;

            // ── محاسبه بازه‌های اشغال ──
            const blockedMinutes = new Set();
            dayAppts.forEach(appt => {
                const start = timeToMinutes(appt.time);
                for (let m = start; m < start + appt.duration; m++) {
                    blockedMinutes.add(m);
                }
            });


            function getTimes(startMin, endMin) {
                let totalWorkMinutes = Math.max(0, endMin - startMin);
                let bookedMinutesInRange = 0;
                dayAppts.forEach(appt => {
                    const start = timeToMinutes(appt.time);
                    const end = start + appt.duration;
                    const overlapStart = Math.max(start, startMin);
                    const overlapEnd = Math.min(end, endMin);
                    if (overlapEnd > overlapStart) {
                        bookedMinutesInRange += (overlapEnd - overlapStart);
                    }
                });

                return {
                    totalWorkMinutes: totalWorkMinutes,
                    bookedMinutesInRange: bookedMinutesInRange
                };
            }

            function renderByTimeAndStep(startMin, endMin, step, shiftNumber) {

                let totalWorkMinutes = 0;
                let bookedMinutesInRange = 0;
                if (shiftNumber === 0) {
                    const timeData = getTimes(startMin, endMin);
                    totalWorkMinutes = timeData.totalWorkMinutes;
                    bookedMinutesInRange = timeData.bookedMinutesInRange;
                } else {
                    if (state.shift1) {
                        const shift1StartMinute = timeToMinutes(state.shift1.workStart);
                        const shift1EndMinute = timeToMinutes(state.shift1.workEnd);
                        const shift1StepSolt = state.shift1.slotDuration;

                        const timeData = getTimes(shift1StartMinute, shift1EndMinute);
                        totalWorkMinutes += timeData.totalWorkMinutes;
                        bookedMinutesInRange += timeData.bookedMinutesInRange;
                    }

                    if (state.shift2) {
                        const shift2StartMinute = timeToMinutes(state.shift2.workStart);
                        const shift2EndMinute = timeToMinutes(state.shift2.workEnd);
                        const shift2StepSolt = state.shift2.slotDuration;

                        const timeData = getTimes(shift2StartMinute, shift2EndMinute);
                        totalWorkMinutes += timeData.totalWorkMinutes;
                        bookedMinutesInRange += timeData.bookedMinutesInRange;
                    }
                }


                const freeMinutes = Math.max(0, totalWorkMinutes - bookedMinutesInRange);

                document.getElementById('scheduleStats').innerHTML = `
    <div class="stat-chip total">
        <i class="fa-solid fa-calendar"></i>${minutesToLabel(totalWorkMinutes)}
    </div>
    <div class="stat-chip free">
        <i class="fa-solid fa-circle-check"></i>${minutesToLabel(freeMinutes)} آزاد
    </div>
    <div class="stat-chip booked">
        <i class="fa-solid fa-circle-xmark"></i>${minutesToLabel(bookedMinutesInRange)} پر
    </div>
`;


                // ── بررسی ساعت کاری ──
                if (startMin >= endMin) {
                    container.innerHTML = `
        <div class="empty-state">
            <div class="empty-state-icon"><i class="fa-regular fa-clock"></i></div>
            <h3>ساعت کاری تنظیم نشده</h3>
            <p>لطفاً ساعات کاری را تنظیم کنید.</p>
            <button class="btn btn-primary" onclick="openWorkHoursModal()">تنظیم ساعات</button>
        </div>`;
                    return;
                }

                // ── lookup نوبت‌ها ──
                const apptByTime = {};
                dayAppts.forEach(a => { apptByTime[a.time] = a; });

                // ── مجموعه زمان‌ها ──
                const timePoints = new Set();
                for (let t = startMin; t < endMin; t += step) {
                    timePoints.add(t);
                }
                dayAppts.forEach(appt => {
                    timePoints.add(timeToMinutes(appt.time));
                });


                const sortedTimes = [...timePoints].sort((a, b) => a - b);

                // دریافت رنگ سالن (رنگ پیش‌فرض در صورت عدم وجود: #4a90d9)
                const hallColor = state.selectedHall?.color || '#4a90d9';
                // ── رندر اسلات‌ها ──
                sortedTimes.forEach(t => {
                    const timeStr = minutesToTime(t);
                    const appt = apptByTime[timeStr];
                    const isBlocked = !appt && blockedMinutes.has(t);
                    const isOutOfRange = t < startMin || t >= endMin;
                    const isMisaligned = !isOutOfRange && (t - startMin) % step !== 0;
                    const isAbnormal = isOutOfRange || isMisaligned;


                    // ۱. حذف کامل اسلات‌های بلاک‌شده (عدم تولید ردیف در DOM)
                    if (isBlocked) return;

                    if (isAbnormal && shiftNumber === 2) {
                        return;
                    }
                    const row = document.createElement('div');
                    row.className = 'timeslot-row';
                    if (isAbnormal) row.classList.add('out-of-range-row');

                    const timeLabel = document.createElement('div');
                    timeLabel.className = 'time-label';
                    timeLabel.textContent = timeStr;

                    const cell = document.createElement('div');

                    if (appt) {

                        // ── نوبت‌دار ──
                        cell.className = 'slot-cell booked-slot';
                        const slotsUsed = Math.ceil(appt.duration / step);
                        cell.style.minHeight = `${52 * slotsUsed}px`;
                        const fillPct = Math.min(100, (appt.duration / (step * slotsUsed)) * 100);

                        // استایل‌دهی داینامیک کارت نوبت بر اساس رنگ سالن

                        const depositClass = getDepositClass(appt);

                        const depositBg = depositClass === 'deposit-ok'
                            ? 'oklch(95% 0.06 142)'
                            : depositClass === 'deposit-warning'
                                ? 'oklch(96% 0.06 25)'
                                : '#f4f5f7';

                        const depositBorder = depositClass === 'deposit-ok'
                            ? 'oklch(72% 0.14 142)'
                            : depositClass === 'deposit-warning'
                                ? 'oklch(68% 0.17 25)'
                                : '#d1d5db';

                        const cardStyle = `
                    background: ${depositBg};
                    border-right: 4px solid ${depositBorder};
                    color: #1f2937;
                `;

                        // محاسبه و تولید بج بیعانه
                        const deposit = Number(appt.PaidPrice) || 0;
                        const depositHtml = deposit > 0
                            ? `<span class="appt-deposit-badge" style="display: inline-flex; align-items: center; gap: 4px; background: #dcfce7; color: #15803d; padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: 600;">
                         <i class="fa-solid fa-receipt" style="font-size: 10px;"></i>
                         ${toPersianNum(deposit.toLocaleString('en-US', { maximumFractionDigits: 0 }).replace(/,/g, '٬'))} ${getCurrency()}
                       </span>`
                            : '';



                        cell.innerHTML = `
                <div class="appointment-card ${depositClass}"
                     style="${cardStyle}; border-radius: 8px; padding: 8px 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);"
                     onclick="viewAppointment(${appt.id})"
                     role="button" tabindex="0"
                     aria-label="نوبت ${appt.client} — ${appt.time}">

                    <!-- ۱. هدر کارت: نام مشتری و تگ نوع پروژه -->
                    <div class="appt-card-top" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                        <span class="appt-name" style="color: #111827; font-weight: 700; font-size: 14px;">${appt.client}</span>
                        <span class="appt-type-tag" style="background: #e5e7eb; color: #374151; font-size: 11px; padding: 2px 8px; border-radius: 4px; font-weight: 500;">
                            ${appt.typeLabel || ''}
                        </span>
                    </div>

                    <!-- ۲. اطلاعات زمان‌بندی و مالی -->
                    <div class="appt-card-meta" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; color: #4b5563; font-size: 12px; margin-bottom: 6px;">
                        <span class="appt-meta-item" style="display: inline-flex; align-items: center; gap: 4px;">
                            <i class="fa-regular fa-clock" style="color: #6b7280;"></i> ${toPersianNum(timeStr)}
                        </span>
                        <span class="appt-meta-item" style="display: inline-flex; align-items: center; gap: 4px;">
                            <i class="fa-solid fa-hourglass-half" style="color: #6b7280;"></i> ${toPersianNum(appt.duration)} دقیقه
                        </span>
                        ${depositHtml}
                    </div>

                    <!-- ۳. یادداشت در خط مجزا (در صورت وجود) -->
                    ${appt.note ? `
                    <div class="appt-card-note" style="color: #6b7280; font-size: 11px; margin-bottom: 6px; display: flex; align-items: center; gap: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        <i class="fa-regular fa-comment-dots" style="flex-shrink: 0;"></i>
                        <span style="overflow: hidden; text-overflow: ellipsis;">${appt.note}</span>
                    </div>` : ''}

                    <!-- ۴. پروگرس بار مدت زمان -->
                    <div class="appt-duration-bar" style="background: #e5e7eb; height: 3px; border-radius: 2px; overflow: hidden; margin-top: 4px;">
                        <div class="appt-duration-fill" style="width:${fillPct}%; background: #9ca3af; height: 100%;"></div>
                    </div>


                     <!-- ۵. نوبت‌های مشتری در سایر سالن‌ها (همان روز) -->
                    ${(() => {
                                const otherHalls = daySchedulesForAllHalls.filter(x => x.hallId !== appt.hallId && x.familyId === appt.familyId);
                                if (otherHalls.length === 0) return '';
                                return `
                        <div class="appt-other-halls" style="display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px;">
                            ${otherHalls.map(x => `
                                <span class="other-hall-chip" style="display: inline-flex; align-items: center; gap: 4px; background: #eef2ff; color: #4338ca; font-size: 10.5px; font-weight: 500; padding: 3px 7px; border-radius: 20px; white-space: nowrap;">
                                    <i class="fa-solid fa-building" style="font-size: 9px;"></i>
                                    ${x.hallTitle} · ${x.time} · ${toPersianNum(x.duration)} دقیقه
                                </span>
                            `).join('')}
                        </div>`;
                            })()}


                    <!-- ۵. فوتر کارت -->
                    <div class="appt-card-footer" style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px;">
                        ${isAbnormal
                                ? `<div class="out-of-range-badge" style="background: #fee2e2; color: #b91c1c; font-size: 10px; padding: 2px 6px; border-radius: 4px;">
                                 <i class="fa-solid fa-triangle-exclamation"></i> خارج از ساعت کاری
                               </div>`
                                : `<span></span>`}
                        <button class="appt-menu-btn"
                                style="color: #9ca3af; background: none; border: none; cursor: pointer; padding: 2px;"
                                onclick="toggleApptMenu(event, ${appt.id})" 
                                aria-label="منوی عملیات">
                            <i class="fa-solid fa-ellipsis-vertical"></i>
                        </button>
                    </div>
                </div>
                `;


                    } else if (!isAbnormal) {
                        // ── خالی و مجاز ──
                        cell.className = 'slot-cell free-slot';
                        cell.dataset.st2Time = timeStr;
                        cell.dataset.st2Shift = String(shiftNumber);
                        cell.setAttribute('role', 'button');
                        cell.setAttribute('tabindex', '0');
                        cell.setAttribute('aria-label', `افزودن نوبت — ${timeStr}`);
                        cell.addEventListener('click', () => openAddModalAtTime(timeStr, shiftNumber));
                        cell.addEventListener('keydown', e => {
                            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAddModalAtTime(timeStr, shiftNumber); }
                        });

                    } else {
                        // ── خارج از بازه کاری / غیرمجاز ──
                        cell.className = 'slot-cell out-of-range-empty';
                    }

                    row.appendChild(timeLabel);
                    row.appendChild(cell);
                    container.appendChild(row);
                });

                // ── Empty State ──
                if (dayAppts.length === 0) {
                    const empty = document.createElement('div');
                    empty.className = 'empty-state';
                    empty.innerHTML = `
        <div class="empty-state-icon"><i class="fa-regular fa-calendar-xmark"></i></div>
        <h3>نوبتی ثبت نشده</h3>
        <p>برای این روز در ${state.selectedHall?.title ?? 'این سالن'} نوبتی وجود ندارد.</p>
    `;
                    container.appendChild(empty);
                }
            }

            if (checkIsHoliday(dayIdx)) {
                tatile();
                return;
            }

            if (!state.shift1 && !state.shift2) {
                const startMinute = timeToMinutes(state.workStart);
                const endMinute = timeToMinutes(state.workEnd);
                const stepSolt = state.slotDuration;
                renderByTimeAndStep(startMinute, endMinute, stepSolt, 0)
                return;
            }

            if (state.shift1) {
                const startMinute = timeToMinutes(state.shift1.workStart);
                const endMinute = timeToMinutes(state.shift1.workEnd);
                const stepSolt = state.shift1.slotDuration;
                renderByTimeAndStep(startMinute, endMinute, stepSolt, 1)
            }

            if (state.shift2) {
                const startMinute = timeToMinutes(state.shift2.workStart);
                const endMinute = timeToMinutes(state.shift2.workEnd);
                const stepSolt = state.shift2.slotDuration;
                renderByTimeAndStep(startMinute, endMinute, stepSolt, 2)
            }
        }

        function checkIsHoliday(i) {
            const dateStr = weekDates[i] || '';
            const holiday = getHoliday(toLatinNum(dateStr));
            const isHoliday = !!holiday;
            let isOff = false;
            if (isHoliday) {
                //item.setAttribute('title', `🎉 ${holiday.description || 'تعطیل'}`);
                return true;
            } else {
                isOff = isShiftOff(i);

                if (isOff) {
                    // item.setAttribute('title', 'شیفت تعطیل');
                    // item.className += ' holiday ';
                    return true;
                }
            }
        }

        function getDepositClass(appt) {
            const requiredDeposit = !!appt.requiredGetDeposit;
            const paidPrice = Number(appt.PaidPrice) || 0;
            const isOk = !requiredDeposit || paidPrice > 0;
            return isOk ? 'deposit-ok' : 'deposit-warning';
        }



        // ═══════════════════════════════════════════════════
        //  توابع منوی نوبت
        // ═══════════════════════════════════════════════════

        // یه منو global بساز، یه بار
        function ensureGlobalMenu() {
            let menu = document.getElementById('globalApptMenu');
            if (!menu) {
                menu = document.createElement('div');
                menu.id = 'globalApptMenu';
                menu.className = 'appt-menu-dropdown';
                menu.style.display = 'none'; // V4: عنصر خارج از st2-root است؛ پیش‌فرض واقعاً مخفی باشد
                menu.innerHTML = `
        <button type="button" class="appt-menu-item" id="menuEdit">
            <i class="fa-solid fa-pen-to-square"></i><span>ویرایش</span>
        </button>
        <button type="button" class="appt-menu-item st2-menu-move" id="menuMove">
            <i class="fa-solid fa-right-left" aria-hidden="true"></i><span>انتقال نوبت</span>
        </button>
        <button type="button" class="appt-menu-item st2-menu-copy" id="menuSimilar">
            <i class="fa-solid fa-clone" aria-hidden="true"></i><span>ثبت نوبت مشابه</span>
        </button>
        <button type="button" class="appt-menu-item" id="menuProject">
            <i class="fa-solid fa-folder-plus"></i><span>ثبت پروژه</span>
        </button>
        <button type="button" class="appt-menu-item" id="menuDeposit">
            <i class="fa-solid fa-money-bill-wave"></i><span>پرداخت بیعانه</span>
        </button>
        <button type="button" class="appt-menu-item danger" id="menuCancel">
            <i class="fa-solid fa-cancel"></i><span>کنسل کردن</span>
        </button>
        <button type="button" class="appt-menu-item danger" id="menuDelete">
            <i class="fa-solid fa-trash-can"></i><span>حذف</span>
        </button>
    `;
                document.body.appendChild(menu);

                function closeOnOutside(e) {
                    const path = e.composedPath();

                    const isInsideMenu = path.includes(menu);

                    const isMenuButton = path.some(el =>
                        el?.classList?.contains('appt-menu-btn')
                    );

                    if (!isInsideMenu && !isMenuButton) {
                        closeAllMenus();
                    }
                }

                window.addEventListener('pointerdown', closeOnOutside, true);
                window.addEventListener('click', closeOnOutside, true);

                window.addEventListener('keydown', function (e) {
                    if (e.key === 'Escape') closeAllMenus();
                }, true);

                document.addEventListener('scroll', function(e) {
                    if (!menu.classList.contains('show') || menu.contains(e.target)) return;
                    const anchor = menu.st2Anchor;
                    if (!anchor || !anchor.isConnected) { closeAllMenus(); return; }
                    const r = anchor.getBoundingClientRect();
                    if (r.bottom < 0 || r.top > window.innerHeight) { closeAllMenus(); return; }
                    positionApptMenu(menu, anchor);
                }, true);
            }
            return menu;
        }

        function closeAllMenus() {
            const menu = document.getElementById('globalApptMenu');
            if (menu) {
                menu.classList.remove('show');
                menu.style.display = 'none'; // V4: حذف show به‌تنهایی با CSS نسخه V2 کافی نیست
            }
        }

        function toggleApptMenu(event, apptId) {
            event.stopPropagation();
            event.preventDefault();

            const menu = ensureGlobalMenu();
            const btn = event.currentTarget;
            const wasOpen = menu.classList.contains('show') &&
                menu.dataset.apptId == apptId;

            closeAllMenus();

            if (!wasOpen) {
                // ثبت aptId روی منو
                menu.dataset.apptId = apptId;

                // پیدا کردن اطلاعات نوبت
                const a = findAppt(apptId);
                const hasProject = a && a.projectId;

                // دکمه‌های منو
                const menuProjectBtn = document.getElementById('menuProject');

                if (hasProject) {
                    // نوبت پروژه دارد: تغییر "ثبت پروژه" به "مشاهده پروژه"
                    menuProjectBtn.innerHTML = `<i class="fa-solid fa-folder-open"></i><span>مشاهده پروژه</span>`;
                    menuProjectBtn.onclick = (e) => {
                        e.stopPropagation();
                        closeAllMenus();
                        window.location.href = `AddEditProject.aspx?id=${a.projectId}`;
                    };
                } else {
                    // نوبت پروژه ندارد: نمایش "ثبت پروژه"
                    menuProjectBtn.innerHTML = `<i class="fa-solid fa-folder-plus"></i><span>ثبت پروژه</span>`;
                    menuProjectBtn.onclick = (e) => {
                        e.stopPropagation();
                        closeAllMenus();
                        registerProject(apptId);
                    };
                }

                // اتصال رویدادهای دیگر
                // Bind to the actual clicked source, not a document-level delegated event.
                for (const [menuId, kind] of [['menuMove', 'move'], ['menuSimilar', 'copy']]) {
                    const action = document.getElementById(menuId);
                    action.onclick = function (e) {
                        e.preventDefault();
                        e.stopPropagation();
                        closeAllMenus();
                        if (typeof window.st2StartBookingAction === 'function') {
                            window.st2StartBookingAction(kind, apptId);
                        } else {
                            const message = 'امکانات انتقال و نوبت مشابه بارگذاری نشده‌اند؛ صفحه را با Ctrl+F5 دوباره باز کنید.';
                            if (window.toastr?.error) window.toastr.error(message); else window.alert(message);
                        }
                    };
                }
                document.getElementById('menuEdit').onclick = (e) => {
                    e.stopPropagation();
                    closeAllMenus();
                    editAppointment(apptId);
                };
                document.getElementById('menuDeposit').onclick = (e) => {
                    e.stopPropagation();
                    closeAllMenus();
                    payDeposit(apptId);
                };
                document.getElementById('menuCancel').onclick = (e) => {
                    e.stopPropagation();
                    closeAllMenus();
                    cancelAppointment(apptId);
                };
                document.getElementById('menuDelete').onclick = (e) => {
                    e.stopPropagation();
                    closeAllMenus();
                    deleteAppointment(apptId);
                };

                menu.classList.add('show');
                menu.style.display = 'block';
                menu.st2Anchor = btn;
                positionApptMenu(menu, btn);
            }
        }

        function positionApptMenu(menu, btn) {
            const rect = btn.getBoundingClientRect();
            const vw = document.documentElement.clientWidth, vh = window.innerHeight;
            const pad = 8;
            menu.style.maxHeight = Math.max(100, vh - 2 * pad) + 'px';
            const w = menu.offsetWidth, h = menu.offsetHeight;
            const below = rect.bottom + 4, above = rect.top - h - 4;
            menu.style.top = Math.max(pad, Math.min(below + h <= vh - pad ? below : (above >= pad ? above : below), vh - h - pad)) + 'px';
            menu.style.left = Math.max(pad, Math.min(rect.left, vw - w - pad)) + 'px';
        }

        // ─── توابع عملیات منو ───
        // نوبت جاری را از daySchedules پیدا می‌کند
        function findAppt(apptId) {
            return daySchedules.find(a => a.id == apptId);
        }

        // رفرش تایم‌لاین + شمارش روزها پس از هر تغییر (توسط فلوی مشترک کنسل هم صدا زده می‌شود)
        async function showSchedulesAsync() {
            await loadLocations();
            renderLocationTabs();
            await loadDayCounts();
            await loadDaySchedules();
            renderDays();
            renderSchedule();
        }

        function editAppointment(apptId) {
            const a = findAppt(apptId);
            if (!a) return;
            updateTurn(
                a.id,
                a.time,
                state.selectedDateShamsi,
                a.client,
                a.photoTopicId,
                a.note || '',
                a.photographerId || 0,
                a.duration,
                a.hallId || state.selectedHallId || 0,
                a.projectId || 0,
                a.familyId || 0,
                false,
                a.requiredGetDeposit,
                showSchedulesAsync,
                a
            );
        }

        function registerProject(apptId) {
            const a = findAppt(apptId);
            if (!a) return;
            // ثبت پروژه از طریق فلوی موجود پروژه؛ فعلاً کاربر را به صفحه پروژه هدایت می‌کنیم
            if (a.familyId) {
                window.location.href = `AddEditProject.aspx?scheduleId=${a.id}&projectTypeId=${a.typeId}&familyId=${a.familyId}`;
            }
        }

        function payDeposit(apptId) {
            const a = findAppt(apptId);
            if (!a) return;
            const scheduleId = a.id;
            const projectId = a.projectId;
            const familyId = a.familyId;
            const familyTitle = a.client;
            let title = 'دریافت وجه از ' + familyTitle;
            ajaxGet('/Setting/DefaultDepositAmount', function (defaultDepositAmount) {
                showModalBeiane(familyId, a.projectId, 0, defaultDepositAmount, title, scheduleId, true, function () {
                    setTimeout(function () {
                        window.location.reload();
                    }, 59);
                });

            });
        }


        function cancelAppointment(apptId) {
            // از مدال مشترک کنسل استفاده می‌کنیم؛ موفقیت آن showSchedulesAsync را صدا می‌زند
            btnModalCancelScheduleClicked(apptId.toString());
        }

        // Asks what to do with the deposit. Resolves 'delete' | 'keep' | null (cancelled).
        function askDepositDecision(amount) {
            return new Promise(function (resolve) {
                const overlay = document.createElement('div');
                overlay.setAttribute('role', 'dialog');
                overlay.setAttribute('aria-modal', 'true');
                overlay.dir = 'rtl';
                overlay.style.cssText = 'position:fixed;inset:0;z-index:20000;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:16px;';
                const box = document.createElement('div');
                box.style.cssText = 'background:#fff;border-radius:16px;max-width:420px;width:100%;padding:22px;box-shadow:0 20px 50px rgba(15,23,42,.25);font-family:inherit;';
                const h = document.createElement('h3');
                h.style.cssText = 'font-size:16px;font-weight:800;color:#1b2c4d;margin:0 0 10px;';
                h.textContent = 'برای این نوبت پیش‌پرداخت ثبت شده است';
                const p = document.createElement('p');
                p.style.cssText = 'font-size:13px;color:#4b5a75;line-height:2;margin:0 0 16px;';
                p.textContent = 'مبلغ پیش‌پرداخت: ' +
                    toPersianNum(Number(amount || 0).toLocaleString('en-US', { maximumFractionDigits: 0 }).replace(/,/g, '٬')) +
                    ' ' + getCurrency() + '. با حذف نوبت، با این مبلغ چه شود؟';
                const row = document.createElement('div');
                row.style.cssText = 'display:flex;flex-direction:column;gap:8px;';

                function done(v) { overlay.remove(); document.removeEventListener('keydown', onKey); resolve(v); }
                function onKey(e) { if (e.key === 'Escape') done(null); }
                function btn(text, bg, color, value) {
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.textContent = text;
                    b.style.cssText = 'height:40px;border-radius:9px;border:1px solid ' + (value === null ? '#dce5f3' : bg) +
                        ';background:' + bg + ';color:' + color + ';font-size:12px;font-weight:800;cursor:pointer;';
                    b.addEventListener('click', function () { done(value); });
                    return b;
                }
                const keepBtn = btn('حذف نوبت و نگه‌داشتن پیش‌پرداخت', '#465bdd', '#fff', 'keep');
                row.appendChild(keepBtn);
                row.appendChild(btn('حذف نوبت و حذف پیش‌پرداخت', '#dc4760', '#fff', 'delete'));
                row.appendChild(btn('انصراف', '#fff', '#1b2c4d', null));
                box.append(h, p, row);
                overlay.appendChild(box);
                overlay.addEventListener('click', function (e) { if (e.target === overlay) done(null); });
                document.addEventListener('keydown', onKey);
                document.body.appendChild(overlay);
                keepBtn.focus();
            });
        }

        function sendDeleteAppointment(apptId, deleteDeposit) {
            let url = `/Schedule/Delete?id=${encodeURIComponent(apptId)}&isConfirmedSendNotif=true`;
            if (deleteDeposit !== null) url += `&deleteDeposit=${deleteDeposit}`;
            return ajaxDelete(url, function (res) {
                if (!res || res.success === false) { ShowError(res && res.message); return; }
                const data = res.data || {};
                // The API found a deposit and nothing was deleted yet: ask the user, then repeat with the decision.
                if (data.isConfirmationNeeded) {
                    askDepositDecision(data.depositAmount).then(function (choice) {
                        if (choice === null) return;
                        sendDeleteAppointment(apptId, choice === 'delete');
                    });
                    return;
                }
                toastr.success('نوبت حذف شد', 'موفق');
                showSchedulesAsync();
            });
        }

        function deleteAppointment(apptId) {
            const a = findAppt(apptId);
            const deposit = a ? Number(a.PaidPrice) || 0 : 0;
            if (deposit > 0) {
                // Deposit known from the card: skip the plain confirm and go straight to the keep/delete choice.
                askDepositDecision(deposit).then(function (choice) {
                    if (choice === null) return;
                    sendDeleteAppointment(apptId, choice === 'delete');
                });
                return;
            }
            if (!confirm('آیا از حذف این نوبت اطمینان دارید؟')) return;
            // No deposit seen locally; the API still asks if one exists (e.g. recorded elsewhere meanwhile).
            sendDeleteAppointment(apptId, null);
        }

        async function selectDay(idx) {
            state.selectedDayIndex = idx;
            st2RenderHallCounts();
            await loadDaySchedules();
            renderDays();
            renderSchedule();
        }

        function tatile() {
            const container = document.getElementById('timeslotsContainer');
            container.innerHTML = '';
            document.getElementById('scheduleStats').innerHTML = `
    <div class="stat-chip total">
        <i class="fa-solid fa-calendar"></i>${minutesToLabel(0)}
    </div>
    <div class="stat-chip free">
        <i class="fa-solid fa-circle-check"></i>${minutesToLabel(0)} آزاد
    </div>
    <div class="stat-chip booked">
        <i class="fa-solid fa-circle-xmark"></i>${minutesToLabel(0)} پر
    </div>
`;

            container.innerHTML = `
        <div class="empty-state">
            <div class="empty-state-icon"><i class="fa-regular fa-clock"></i></div>
            <h3>روز تعطیل</h3>
        </div>`;


        }

        async function goToday() {
            state.currentWeekOffset = 0;
            state.selectedDayIndex = getTodayDayIndex(); // ایندکس روز جاری در هفته

            // عنوان هفته رو داینامیک حساب می‌کنه
            weekDates = getWeekDates(0);
            st2RenderHallCounts();
            const start = weekDates[0]; // شنبه
            const end = weekDates[6];   // جمعه

            document.getElementById('weekTitle').textContent = `هفته: ${start} - ${end}`;

            await loadDayCounts();
            await loadDaySchedules();
            renderDays();
            renderSchedule();
        }
        function getTodayDayIndex() {
            const today = new Date();
            // 0=شنبه, 1=یکشنبه, ... 6=جمعه
            // getDay(): 0=Sun, 1=Mon, ..., 6=Sat
            const map = [1, 2, 3, 4, 5, 6, 0]; // Sun→1, Mon→2, ..., Sat→0
            return map[today.getDay()];
        }

        // ===== WORK HOURS MODAL =====
        function openWorkHoursModal() {
            if (state.shift1 != null) {
                toastr.warning('امکان تنظیم ساعات کاری برای روزهایی که شیفت دارند، وجود ندارد!');
                return;
            }

            document.getElementById('workStart').value = state.workStart;
            document.getElementById('workEnd').value = state.workEnd;

            // sync duration buttons
            document.querySelectorAll('.duration-option').forEach(btn => {
                btn.classList.toggle('active', parseInt(btn.dataset.val ?? btn.textContent) === state.slotDuration);
            });

            document.getElementById('workHoursModal').classList.add('open');
            document.getElementById('workHoursModal').setAttribute('aria-hidden', 'false');
        }

        function closeWorkHoursModal() {
            document.getElementById('workHoursModal').classList.remove('open');
            document.getElementById('workHoursModal').setAttribute('aria-hidden', 'true');
        }

        function setDuration(btn, val) {
            document.querySelectorAll('.duration-option').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.slotDuration = val;
        }

        function applyWorkHours() {
            const s = document.getElementById('workStart').value;
            const e = document.getElementById('workEnd').value;

            if (!s || !e) { alert('ساعت شروع و پایان را وارد کنید.'); return; }
            if (timeToMinutes(s) >= timeToMinutes(e)) {
                alert('ساعت شروع باید قبل از ساعت پایان باشد.'); return;
            }

            state.workStart = s;
            state.workEnd = e;

            // ذخیره در سرور (Setting سراسری مستأجر)
            const cmd = {
                startTime: s,
                endTime: e,
                slotIntervalMinutes: state.slotDuration
            };
            ajaxAuthCall('PUT', '/Setting/WorkingHours', cmd, function (res) {
                if (res.success) {
                    toastr.success('ساعات کاری ذخیره شد', 'موفق');
                } else {
                    toastr.error(res.message);
                }
            });

            // به‌روزرسانی نشان ساعت کاری در صورت وجود
            const badge = document.querySelector('.work-hours-badge');
            if (badge) badge.textContent = ` ${s} — ${e}`;

            closeWorkHoursModal();
            renderSchedule();
        }

        // === ADD APPOINTMENT MODAL (از مدال مشترک نوبت استفاده می‌کند) =====
        // کلیک روی اسلات خالی: مدال نوبت را باز می‌کند، سالن مخفی و نوع پیش‌فرض تنظیم می‌شود
        function openAddModalAtTime(timeStr = '', shiftNumber = 0) {
            if (!state.selectedHall) {
                toastr.warning('ابتدا یک سالن را انتخاب کنید');
                return;
            }
            const dateStr = weekDates[state.selectedDayIndex];
            document.getElementById("btnEditRequestModal").click();
            openModalTurn(
                0,                                   // id (نوبت جدید)
                timeStr,                             // time
                dateStr,                             // date (جلالی)
                "",                                  // turnType (از preset تنظیم می‌شود)
                "",                                  // desc
                0,                                   // photographerId
                shiftNumber === 0 ? state.slotDuration : shiftNumber === 1 ? state.shift1.slotDuration : shiftNumber === 2 ? state.shift2.slotDuration : '60', // duration
                state.selectedHall.id,               // hallId
                0,                                   // projectId
                0,                                   // familyId
                false,                               // fromProject
                showSchedulesAsync,                  // successAction → رفرش برد
                true,                                // hideHall
                state.selectedHall.defaultProjectTypeId // presetProjectTypeId
            );
        }

        // کلیک روی کارت نوبت: باز کردن ویرایش
        function viewAppointment(id) {
            editAppointment(id);
        }

        // ===== CLOSE MODALS ON OVERLAY CLICK =====
        document.getElementById('workHoursModal').addEventListener('click', function (e) {
            if (e.target === this) closeWorkHoursModal();
        });
        //document.getElementById('addModal').addEventListener('click', function (e) {
        //    if (e.target === this) closeAddModal();
        //});

        // ─── changeWeek ───────────────────────────────────────────────────────────
        // direction: +1 = هفته بعد ، -1 = هفته قبل
        async function changeWeek(direction) {
            state.currentWeekOffset += direction;

            // محاسبه تاریخ شنبه هفته جاری + offset
            weekDates = getWeekDates(state.currentWeekOffset);
            st2RenderHallCounts();
            const firstDate = weekDates[0];
            const lastDate = weekDates[6];

            // به‌روزرسانی نمایش بازه هفته
            document.getElementById("weekTitle").textContent =
                `هفته: ${firstDate} - ${lastDate}`;

            await loadLocations();
            renderLocationTabs();
            await loadDayCounts();
            await loadDaySchedules();
            renderDays();
            renderSchedule();
        }

        // مستقل از توابع صفحه مستر؛ جلوگیری از توقف تقویم در صورت تغییر اسکریپت‌های مستر.
        function dashboardToJalaliDate(date) {
            const parts = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
                year: 'numeric', month: '2-digit', day: '2-digit'
            }).formatToParts(date);
            const part = type => parts.find(x => x.type === type)?.value || '';
            const year = toLatinNum(part('year'));
            const month = toLatinNum(part('month')).padStart(2, '0');
            const day = toLatinNum(part('day')).padStart(2, '0');
            return toPersianNum(`${year}/${month}/${day}`);
        }

        // ─── getWeekDates (کمکی برای changeWeek) ─────────────────────────────────
        // برمی‌گرداند آرایه ۷ تاریخ جلالی از شنبه تا جمعه
        function getWeekDates(weekOffset) {
            const today = new Date();
            const diffToSat = (today.getDay() + 1) % 7;
            const saturday = new Date(today);
            saturday.setDate(today.getDate() - diffToSat + weekOffset * 7);

            const dates = [];
            for (let i = 0; i < 7; i++) {
                const d = new Date(saturday);
                d.setDate(saturday.getDate() + i);
                dates.push(dashboardToJalaliDate(d)); // مثلاً "۱۴۰۵/۰۴/۰۷"
            }
            return dates;
        }
        // ===== KEYBOARD: ESC =====
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') {
                closeWorkHoursModal();
                closeHolidaysModal();
            }
        });

        // ═══════════════════════════════════════════════════════════════
        //  API LOADERS
        // ═══════════════════════════════════════════════════════════════
        async function loadWorkingHours() {
            await ajaxGet('/Setting/WorkingHours', function (wh) {
                if (!wh) return;
                state.workStart = wh.startTime || state.workStart;
                state.workEnd = wh.endTime || state.workEnd;
                state.slotDuration = wh.slotIntervalMinutes || state.slotDuration;
            });
        }

        async function loadLocations() {
            weekDates = getWeekDates(state.currentWeekOffset);
            const qs = weekDates.map(d => `dates=${encodeURIComponent(d)}`).join('&');
            await ajaxGet(`/Dashboard/Locations?1=1&${qs}`, function (items) {
                locationsData = items || [];
            });
        }

        async function loadHalls() {
            hallsData = [];
            if (!state.selectedLocationId) return;
            await ajaxGet(`/Dashboard/Halls?locationId=${state.selectedLocationId}`, function (items) {

                hallsData = items || [];
            });
        }

        async function loadDayCounts() {
            const request = ++st2CountRequest;
            dayCountMap = {};
            st2CountResult = null;
            if (!state.selectedHallId) { st2RenderHallCounts(); return; }
            weekDates = getWeekDates(state.currentWeekOffset);
            const dates = weekDates.slice();
            const hallId = state.selectedHallId;
            const key = st2HallCountsKey(dates);
            const isCurrent = () => request === st2CountRequest && key === st2HallCountsKey(getWeekDates(state.currentWeekOffset));
            st2CountResult = { key, status: 'loading' };
            st2RenderHallCounts();
            const qs = dates.map(d => `dates=${encodeURIComponent(d)}`).join('&');
            try {
                await ajaxGet(`/Dashboard/DayCounts?hallId=${hallId}&${qs}`, function (items) {
                    if (!isCurrent()) return;
                    if (!Array.isArray(items)) {
                        st2CountResult = { key, status: 'error' };
                        st2RenderHallCounts();
                        return;
                    }
                    const allowedDates = new Set(dates.map(toLatinNum));
                    const nextMap = {};
                    let valid = true;
                    items.forEach(x => {
                        if (!x || !allowedDates.has(toLatinNum(x.date))) return;
                        const count = Number(x.count);
                        if (x.count == null || x.count === '' || !Number.isSafeInteger(count) || count < 0) { valid = false; return; }
                        nextMap[toLatinNum(x.date)] = { ...x, count };
                    });
                    dayCountMap = nextMap;
                    st2CountResult = { key, status: valid ? 'ready' : 'error' };
                    st2RenderHallCounts();
                });
            } catch (error) {
                if (isCurrent()) {
                    st2CountResult = { key, status: 'error' };
                    st2RenderHallCounts();
                    throw error;
                }
            }
        }
        let daySchedulesForAllHalls = [];
        let st2ScheduleSequence = 0;
        let st2LoadedSchedule = null;
        async function loadDaySchedules() {
            const sequence = ++st2ScheduleSequence;
            st2LoadedSchedule = null;
            daySchedules = [];
            daySchedulesForAllHalls = [];
            state.shift1 = null;
            state.shift2 = null;
            updateShiftBar(null);
            if (!state.selectedHallId) return;
            const dateStr = weekDates[state.selectedDayIndex];
            state.selectedDateShamsi = dateStr;
            const hallId = state.selectedHallId;
            await ajaxGet(`/Dashboard/DaySchedules?hallId=${hallId}&date=${encodeURIComponent(dateStr)}`, function (res) {
                if (sequence !== st2ScheduleSequence || String(state.selectedHallId) !== String(hallId) || toLatinNum(getWeekDates(state.currentWeekOffset)[state.selectedDayIndex]) !== toLatinNum(dateStr)) return;
                if (!res.success) {
                    alert(res.message);//todo: show a beauty dialog
                    return;
                }
                const days = res.data.days;
                daySchedulesForAllHalls = (days || []).filter(x => x.isCanceled !== true).map(x => ({
                    id: x.id,
                    client: x.family.title,
                    typeLabel: x.projectType.title,
                    typeId: x.projectType.id,
                    time: x.time,
                    duration: x.duration,
                    note: x.description,
                    projectId: x.projectId,
                    photoTopicId: x.photoTopicId,
                    hallId: x.hall.id,
                    hallTitle: x.hall.title,
                    photographerId: x.photographerId,
                    familyId: x.family.id,
                    PaidPrice: x.scheduleDepositPaidPrice,
                    requiredGetDeposit: x.requiredGetDeposit,
                    bookingMethodId: x.bookingMethodId,
                    minimumPhotoCount: x.minimumPhotoCount
                }));
                daySchedules = daySchedulesForAllHalls
                    .filter(x => String(x.hallId) === String(hallId));
                state.shift1 = null;
                state.shift2 = null;

                const shiftInfo = res.data.shiftInfo;

                updateShiftBar(shiftInfo);

                if (shiftInfo && !shiftInfo.isOff && !shiftInfo.IsOff && shiftInfo.shift1) {
                    const shiftCount = shiftInfo.shiftCount ?? 1;
                    const shift1Data = shiftInfo.shift1;

                    var staffList = shiftInfo.shift1.staff || shiftInfo.shift1.Staff || [];
                    var staffNames = staffList.map(s => s.name || s.Name).filter(Boolean);
                    var staffText = staffNames.length > 0 ? staffNames.join('، ') : 'بدون پرسنل';


                    state.shift1 = {
                        slotDuration: shift1Data.slotDuration,
                        workStart: shift1Data.startTime,
                        workEnd: shift1Data.endTime,
                        staffNames: staffText
                    };
                    if (shiftCount === 2 && shiftInfo.shift2) {
                        const shift2Data = shiftInfo.shift2;
                        staffText = "";
                        staffList = shiftInfo.shift2.staff || shiftInfo.shift2.Staff || [];
                        staffNames = staffList.map(s => s.name || s.Name).filter(Boolean);
                        staffText = staffNames.length > 0 ? staffNames.join('، ') : 'بدون پرسنل';

                        state.shift2 = {
                            slotDuration: shift2Data.slotDuration,
                            workStart: shift2Data.startTime,
                            workEnd: shift2Data.endTime,
                            staffNames: staffText
                        };
                    }
                }
                st2LoadedSchedule = { hallId: hallId, date: toLatinNum(dateStr), off: !!(shiftInfo && (shiftInfo.isOff || shiftInfo.IsOff)) };
            });
        }

        /**
         * مقداردهی چیپ شیفت‌ها در بالای تقویم/فرم
         * @param {Object} shiftInfo - آبجکت ShiftInfo برگشتی از سرور
         */
        function updateShiftBar(shiftInfo) {

            const chip1 = document.getElementById('chips-shift-1');
            const chip2 = document.getElementById('chips-shift-2');

            // در صورتی که روز تعطیل باشد
            if (!shiftInfo || shiftInfo.isOff || shiftInfo.IsOff) {
                if (chip1) chip1.style.display = 'none';
                if (chip2) chip2.style.display = 'none';
                return;
            }

            const shiftCount = shiftInfo.shiftCount ?? shiftInfo.ShiftCount ?? 1;
            const shift1Data = shiftInfo.shift1 || shiftInfo.Shift1;
            const shift2Data = shiftInfo.shift2 || shiftInfo.Shift2;

            // رندر شیفت ۱
            if (chip1 && shift1Data) {
                chip1.style.display = 'inline-flex';
                renderSingleChip(chip1, 1, shift1Data);
            }

            // رندر شیفت ۲ بر اساس shiftCount
            if (chip2) {
                if (shiftCount >= 2 && shift2Data) {
                    chip2.style.display = 'inline-flex';
                    renderSingleChip(chip2, 2, shift2Data);
                } else {
                    chip2.style.display = 'none';
                }
            }
        }

        function renderSingleChip(chipElement, shiftNumber, shiftData) {
            const startTime = toPersianNum(shiftData.startTime || shiftData.StartTime || '00:00');
            const endTime = toPersianNum(shiftData.endTime || shiftData.EndTime || '00:00');
            const slotDuration = toPersianNum(shiftData.slotDuration || shiftData.SlotDuration || 30);

            // استخراج لیست پرسنل
            const staffList = shiftData.staff || shiftData.Staff || [];
            const staffNames = staffList.map(s => s.name || s.Name).filter(Boolean);
            const staffText = staffNames.length > 0 ? staffNames.join('، ') : 'بدون پرسنل';

            chipElement.innerHTML = `
        <span class="chip-badge">شیفت ${toPersianNum(shiftNumber)}</span>
        <span class="chip-sep"></span>
        <svg class="chip-icon" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.5" fill="none"/>
            <path d="M8 4.5v3.75l2.5 1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/>
        </svg>
        <span>${startTime} – ${endTime}</span>
        <span class="chip-sep"></span>
        <svg class="chip-icon" viewBox="0 0 16 16" aria-hidden="true">
            <rect x="2" y="3.5" width="12" height="10" rx="1.5" stroke="currentColor" stroke-width="1.5" fill="none"/>
            <path d="M2 7h12M5.5 2v3M10.5 2v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        <span>هر ${slotDuration} دقیقه</span>
        <span class="chip-sep"></span>
        <svg class="chip-icon" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="5.5" r="2.5" stroke="currentColor" stroke-width="1.5" fill="none"/>
            <path d="M2.5 13c0-3 2.5-4.5 5.5-4.5s5.5 1.5 5.5 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/>
        </svg>
        <span class="chip-staff" title="${staffText}">${staffText}</span>
    `;
        }

        async function loadHolidays() {
            await ajaxGet('/Holiday/GetAll', function (items) {
                holidays = items || [];
            });
        }

        // ─── Render Location Tabs ────────────────────────────────────
        function renderLocationTabs() {
            const bar = document.querySelector('.location-tabs-bar');
            bar.innerHTML = locationsData
                .map(loc => `
      <button
        class="location-tab ${loc.id === state.selectedLocationId ? 'active' : ''}"
        role="tab"
        aria-selected="${loc.id === state.selectedLocationId}"
        onclick="selectLocation(${loc.id})"
      >
        <i class="fa-solid fa-building"></i>
        ${loc.title}
        <span class="loc-badge">${toPersianNum(loc.count)}</span>
      </button>
    `)
                .join('');
        }

        // ─── Render Hall Tabs ────────────────────────────────────────
        function renderHallTabs() {
            const loc = locationsData.find(l => l.id === state.selectedLocationId);

            document.querySelector('.hall-tabs-header-title').innerHTML = `
        <i class="fa-solid fa-door-open" style="color: var(--primary)"></i>
        سالن‌های ${loc ? loc.title : ''}
    `;

            const bar = document.querySelector('.hall-tabs-bar');
            bar.innerHTML = hallsData
                .map(hall => `
            <div class="hall-tab-wrapper" style="display:inline-flex;align-items:center;gap:4px;">
                <button
                    class="hall-tab ${hall.id === state.selectedHallId ? 'active' : ''}"
                    role="tab"
                    aria-selected="${hall.id === state.selectedHallId}"
                    onclick="selectHall(${hall.id})"
                >
                    <span class="hall-dot" style="background:${hall.color || '#ccc'}"></span>
                    ${hall.title}
                    ${hall.defaultProjectTypeTitle ? `<span class="hall-type-tag">${hall.defaultProjectTypeTitle}</span>` : ''}
                </button>
                <button
                    class="hall-print-btn"
                    title="پرینت نوبت‌های ${hall.title}"
                    onclick="printHallSchedule(${hall.id})"
                    style="background:none;border:1px solid #ccc;border-radius:6px;padding:4px 8px;cursor:pointer;font-size:13px;"
                >
                    <i class="fa-solid fa-print"></i>
                </button>
            </div>
        `)
                .join('');
            st2RenderHallCounts();
        }


        async function printHallSchedule(hallId) {

            let families = [];

            // -----------------------------------------
            // سالن موردنظر را انتخاب کن
            // -----------------------------------------
            const previousHallId = state.selectedHall?.id;
            let switched = false;

            if (hallId !== previousHallId) {
                selectHall(hallId);
                switched = true;

                await new Promise(resolve => setTimeout(resolve, 150));
            }


            // -----------------------------------------
            // اطلاعات سالن
            // -----------------------------------------
            const hallInfo = hallsData.find(h => h.id === hallId);

            const hallTitle =
                state.selectedHall?.title ??
                hallInfo?.title ??
                '';

            const hallColor =
                hallInfo?.color ||
                '#4a90d9';


            // -----------------------------------------
            // تاریخ انتخاب شده
            // -----------------------------------------
            const dayIdx = state.selectedDayIndex;

            const selectedDateStr =
                toLatinNum(weekDates[dayIdx]);

            const parts =
                selectedDateStr.split('/');

            const monthName =
                jalaliMonthNames[
                parseInt(parts[1], 10) - 1
                ];

            const dateFull =
                `${toPersianNum(parts[2])} ${monthName} ${toPersianNum(parts[0])}`;

            const weekday =
                dayNames[dayIdx];


            // -----------------------------------------
            // اطلاعات شیفت 1
            // -----------------------------------------
            const shift1 = state.shift1 ?? {};

            const shift1Start =
                shift1.workStart ?? '';

            const shift1End =
                shift1.workEnd ?? '';

            const shift1Staff =
                shift1.staffNames ?? '';


            // -----------------------------------------
            // اطلاعات شیفت 2
            // -----------------------------------------
            const shift2 = state.shift2 ?? {};

            const shift2Start =
                shift2.workStart ?? '';

            const shift2End =
                shift2.workEnd ?? '';

            const shift2Staff =
                shift2.staffNames ?? '';


            // -----------------------------------------
            // نوبت‌های همین سالن
            // -----------------------------------------
            const appts = [...daySchedules]
                .sort(
                    (a, b) =>
                        timeToMinutes(a.time) -
                        timeToMinutes(b.time)
                );


            // -----------------------------------------
            // ID نوبت‌ها
            // -----------------------------------------
            const scheduleIds =
                appts
                    .map(a => a.scheduleId ?? a.id)
                    .filter(
                        id =>
                            id !== null &&
                            id !== undefined &&
                            id !== ''
                    )
                    .map(id => String(id));


            // -----------------------------------------
            // حذف ID های تکراری
            // -----------------------------------------
            const uniqueScheduleIds =
                [...new Set(scheduleIds)];


            // -----------------------------------------
            // گرفتن اطلاعات خانواده
            // -----------------------------------------
            if (uniqueScheduleIds.length > 0) {

                const params = new URLSearchParams();
                uniqueScheduleIds.forEach(id => params.append('scheduleIds', id));

                await ajaxGet(
                    `/Dashboard/GetScheduleFamilyInfo?${params.toString()}`,
                    function (items) {

                        families =
                            Array.isArray(items)
                                ? items
                                : [];

                    }
                );
            }


            // -----------------------------------------
            // Map اطلاعات خانواده بر اساس scheduleId
            // -----------------------------------------
            const familyMap =
                new Map();

            families.forEach(family => {

                if (
                    family &&
                    family.scheduleId !== null &&
                    family.scheduleId !== undefined
                ) {

                    familyMap.set(
                        String(family.scheduleId),
                        family
                    );

                }

            });


            // -----------------------------------------
            // محاسبه سن شمسی
            // -----------------------------------------
            function calculateJalaliAge(
                birthDate,
                referenceDate
            ) {

                if (
                    !birthDate ||
                    !referenceDate
                ) {
                    return '';
                }


                const birthParts =
                    String(birthDate)
                        .replace(
                            /[۰-۹]/g,
                            d =>
                                '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)
                        )
                        .split('/');


                const refParts =
                    String(referenceDate)
                        .replace(
                            /[۰-۹]/g,
                            d =>
                                '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)
                        )
                        .split('/');


                if (
                    birthParts.length !== 3 ||
                    refParts.length !== 3
                ) {
                    return '';
                }


                const birthYear =
                    parseInt(
                        birthParts[0],
                        10
                    );

                const birthMonth =
                    parseInt(
                        birthParts[1],
                        10
                    );

                const birthDay =
                    parseInt(
                        birthParts[2],
                        10
                    );


                const refYear =
                    parseInt(
                        refParts[0],
                        10
                    );

                const refMonth =
                    parseInt(
                        refParts[1],
                        10
                    );

                const refDay =
                    parseInt(
                        refParts[2],
                        10
                    );


                if (
                    isNaN(birthYear) ||
                    isNaN(birthMonth) ||
                    isNaN(birthDay) ||
                    isNaN(refYear) ||
                    isNaN(refMonth) ||
                    isNaN(refDay)
                ) {
                    return '';
                }


                let age =
                    refYear - birthYear;


                // هنوز تولد نرسیده
                if (
                    refMonth < birthMonth ||
                    (
                        refMonth === birthMonth &&
                        refDay < birthDay
                    )
                ) {
                    age--;
                }


                if (age < 0) {
                    return '';
                }


                return age;
            }


            // -----------------------------------------
            // HTML Excel
            // -----------------------------------------
            const excelTemplate = `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:x="urn:schemas-microsoft-com:office:excel"
      xmlns="http://www.w3.org/TR/REC-html40">

<head>

    <meta http-equiv="Content-Type"
          content="text/html; charset=utf-8">


    <!--[if gte mso 9]>
    <xml>

        <x:ExcelWorkbook>

            <x:ExcelWorksheets>

                <x:ExcelWorksheet>

                    <x:Name>${hallTitle}</x:Name>

                    <x:WorksheetOptions>

                        <x:DisplayRightToLeft/>

                    </x:WorksheetOptions>

                </x:ExcelWorksheet>

            </x:ExcelWorksheets>

        </x:ExcelWorkbook>
    </xml>
    <![endif]-->


    <style>

        table {
            border-collapse: collapse;
            width: 100%;
        }


        th {
            background: #f0f0f0;
            border: 1px solid #ccc;
            padding: 8px;
            font-family: Tahoma, Arial;
            font-size: 13px;
            white-space: nowrap;
        }


        td {
            border: 1px solid #ccc;
            padding: 6px;
            font-family: Tahoma, Arial;
            font-size: 13px;
        }


        .shift-title {
            font-weight: bold;
            text-align: center;
            background: #f0f0f0;
        }


        .shift-info {
            text-align: center;
            background: #fafafa;
            font-size: 13px;
        }

    </style>

</head>


<body dir="rtl">

<table>


    <!-- -----------------------------------------
         عنوان سالن
         ----------------------------------------- -->
    <tr>

        <td
            colspan="10"
            style="
                background:${hallColor};
                padding:15px;
                text-align:center;
                color:#fff;
                font-size:18px;
                font-weight:bold;
            "
        >

            ${hallTitle}

        </td>

    </tr>


    <!-- -----------------------------------------
         تاریخ
         ----------------------------------------- -->
    <tr>

        <td
            colspan="10"
            style="
                text-align:center;
                padding:8px;
                font-size:13px;
                background:#f9f9f9;
                font-weight:bold;
            "
        >

            ${weekday} - ${dateFull}

        </td>

    </tr>


    <!-- -----------------------------------------
         شیفت 1
         ----------------------------------------- -->
    <tr>

        <td
            colspan="3"
            class="shift-title"
        >

            شیفت ۱

        </td>


        <td
            colspan="3"
            class="shift-info"
        >

            ساعت:
            ${shift1Start}
            تا
            ${shift1End}

        </td>


        <td
            colspan="4"
            class="shift-info"
        >

            پرسنل:
            ${shift1Staff}

        </td>

    </tr>


    <!-- -----------------------------------------
         شیفت 2
         ----------------------------------------- -->
    <tr>

        <td
            colspan="3"
            class="shift-title"
        >

            شیفت ۲

        </td>


        <td
            colspan="3"
            class="shift-info"
        >

            ساعت:
            ${shift2Start}
            تا
            ${shift2End}

        </td>


        <td
            colspan="4"
            class="shift-info"
        >

            پرسنل:
            ${shift2Staff}

        </td>

    </tr>


    <!-- -----------------------------------------
         فاصله
         ----------------------------------------- -->
    <tr>

        <td colspan="10"></td>

    </tr>


    <!-- -----------------------------------------
         هدر جدول
         ----------------------------------------- -->
    <tr>

        <th>
            ساعت نوبت
        </th>


        <th>
            مدت زمان
        </th>


        <th>
            نام مشتری
        </th>


        <th>
            نام فرزند
        </th>


        <th>
            شماره آقا
        </th>


        <th>
            شماره خانم
        </th>


        <th>
            سن فرزند
        </th>


        <th>
            مبلغ بیعانه
        </th>


        <th>
            توضیحات
        </th>


        <th>
            کاربر ثبت‌کننده
        </th>

    </tr>


    <!-- -----------------------------------------
         اطلاعات نوبت‌ها
         ----------------------------------------- -->
    <tbody>

        ${appts.map(a => {

                // -----------------------------------------
                // ID همین نوبت
                // -----------------------------------------
                const scheduleId =
                    String(
                        a.scheduleId ??
                        a.id ??
                        ''
                    );


                // -----------------------------------------
                // خانواده همین نوبت
                // -----------------------------------------
                const family =
                    familyMap.get(
                        scheduleId
                    );


                // -----------------------------------------
                // شماره آقا
                // -----------------------------------------
                const fatherMobile =
                    String(
                        family?.fatherMobile ??
                        ''
                    );


            // -----------------------------------------
            // ثبت کننده
            // -----------------------------------------
            const creatorName =
                String(
                    family?.creatorName ??
                    ''
                );


                // -----------------------------------------
                // شماره خانم
                // -----------------------------------------
                const motherMobile =
                    String(
                        family?.motherMobile ??
                        ''
                    );


                // -----------------------------------------
                // بچه‌ها
                // -----------------------------------------
                const children =
                    Array.isArray(
                        family?.children
                    )
                        ? family.children
                        : [];


                // -----------------------------------------
                // نام بچه‌ها
                //
                // مثال:
                // جواد، محمد
                // -----------------------------------------
                const childNames =
                    children
                        .map(
                            child =>
                                child?.firstName
                        )
                        .filter(Boolean)
                        .join('، ');


                // -----------------------------------------
                // سن هر بچه همراه با نام
                //
                // مثال:
                // جواد ۱۰ سال، محمد ۱۵ سال
                // -----------------------------------------
                const childAges =
                    children
                        .map(child => {

                            const name =
                                child?.firstName ??
                                '';


                            const age =
                                calculateJalaliAge(
                                    child?.birthDate,
                                    selectedDateStr
                                );


                            // اگر سن قابل محاسبه نبود
                            if (
                                age === '' ||
                                age === null ||
                                age === undefined
                            ) {

                                return name;

                            }


                            return `${name} ${toPersianNum(age)} سال`;

                        })
                        .filter(Boolean)
                        .join('، ');


                // -----------------------------------------
                // بیعانه
                // -----------------------------------------
                const depositVal =
                    Number(
                        a.PaidPrice
                    ) || 0;


                // -----------------------------------------
                // خروجی ردیف
                // -----------------------------------------
                return `

                <tr>


                    <!-- 1. ساعت نوبت -->
                    <td
                        style="
                            text-align:center;
                        "
                    >

                        ${a.time ?? ''}

                    </td>


                    <!-- 2. مدت زمان -->
                    <td
                        style="
                            text-align:center;
                        "
                    >

                        ${toPersianNum(
                    a.duration ?? ''
                )}

                        دقیقه

                    </td>


                    <!-- 3. نام مشتری -->
                    <td>

                        ${a.client ?? ''}

                    </td>


                    <!-- 4. نام فرزند -->
                    <td>

                        ${childNames}

                    </td>


                    <!-- 5. شماره آقا -->
                    <td
                        style="
                            text-align:center;
                        "
                    >
                        <span
                            style="
                                mso-number-format:'@';
                            "
                        >
                            ${fatherMobile}
                        </span>
                    </td>


                    <!-- 6. شماره خانم -->
                    <td
                        style="
                            text-align:center;
                        "
                    >
                        <span
                            style="
                                mso-number-format:'@';
                            "
                        >
                            ${motherMobile}
                        </span>
                    </td>


                    <!-- 7. سن فرزند -->
                    <td
                        style="
                            text-align:center;
                        "
                    >

                        ${childAges}

                    </td>


                    <!-- 8. مبلغ بیعانه -->
                    <td
                        style="
                            text-align:center;
                            mso-number-format:'#,##0';
                        "
                    >

                        ${depositVal > 0
                        ? depositVal.toLocaleString(
                            'en-US', { maximumFractionDigits: 0 }
                        )
                        : ''
                    }

                    </td>


                    <!-- 9. توضیحات -->
                    <td>

                        ${a.note ?? ''}

                    </td>


                    <!-- 10. کاربر ثبت‌کننده -->
                    <td
                        style="
                            text-align:center;
                        "
                    >

                        ${creatorName ?? ''}

                    </td>


                </tr>

            `;

            }).join('')}

    </tbody>


</table>


</body>

</html>
`;


            // -----------------------------------------
            // ساخت فایل
            // -----------------------------------------
            const blob =
                new Blob(
                    ['\ufeff' + excelTemplate],
                    {
                        type:
                            'application/vnd.ms-excel;charset=utf-8;'
                    }
                );


            const link =
                document.createElement('a');


            const safeDate =
                selectedDateStr.replace(
                    /\//g,
                    '-'
                );


            link.download =
                `schedule-${hallTitle}-${safeDate}.xls`;


            link.href =
                URL.createObjectURL(blob);


            document.body.appendChild(link);

            link.click();

            document.body.removeChild(link);

            URL.revokeObjectURL(
                link.href
            );


            // -----------------------------------------
            // بازگشت به سالن قبلی
            // -----------------------------------------
            if (switched) {
                selectHall(previousHallId);
            }

        }

        // ─── Select Handlers ─────────────────────────────────────────
        async function selectLocation(locationId) {
            state.selectedLocationId = locationId;
            st2CountHallLocation = null;
            ++st2CountRequest;
            st2CountResult = null;
            st2RenderHallCounts();
            renderLocationTabs();
            await loadHalls();
            // اولین سالن به‌صورت پیش‌فرض انتخاب می‌شود
            if (hallsData.length) {
                await selectHall(hallsData[0].id);
            } else {
                state.selectedHallId = null;
                state.selectedHall = null;
                st2LoadedSchedule = null;
                state.shift1 = state.shift2 = null;
                updateShiftBar(null);
                renderHallTabs();
                daySchedules = [];
                dayCountMap = {};
                renderDays();
                renderSchedule();
            }
        }

        async function selectHall(hallId) {
            masterPageHallId = hallId;
            state.selectedHallId = hallId;
            state.selectedHall = hallsData.find(h => h.id === hallId) || null;
            st2CountHallLocation = state.selectedLocationId;
            st2CountResult = null;
            renderHallTabs();
            await loadDayCounts();
            await loadDaySchedules();
            renderDays();
            renderSchedule();
        }

        // ─── Init ────────────────────────────────────────────────────
        async function initDashboard() {
            showProgress();
            await loadWorkingHours();
            await loadHolidays();
            await loadLocations();
            renderLocationTabs();

            // مبدأ هفته + روز جاری
            state.currentWeekOffset = 0;
            state.selectedDayIndex = getTodayDayIndex();
            weekDates = getWeekDates(0);
            document.getElementById('weekTitle').textContent = `هفته: ${weekDates[0]} - ${weekDates[6]}`;

            if (locationsData.length) {
                await selectLocation(locationsData[0].id);
            } else {
                renderDays();
                renderSchedule();
            }
            hideProgress();
        }

        document.addEventListener('DOMContentLoaded', initDashboard);



        /*── پاپ‌اور ── */
        function toggleGotoDatePopover(e) {
            e.stopPropagation();
            const pop = document.getElementById('gotoDatePopover');
            pop.classList.toggle('open');
            if (pop.classList.contains('open')) {
                setTimeout(() => document.getElementById('gotoDateInput').focus(), 50);
            }
        }

        document.addEventListener('click', e => {
            if (!e.target.closest('.goto-date-wrapper')) {
                document.getElementById('gotoDatePopover')?.classList.remove('open');
            }
        });

        /* ── فرمت خودکار اسلش هنگام تایپ ── */
        function autoSlashDate(input) {
            let v = toLatinNum(input.value).replace(/\D/g, '');
            if (v.length > 4) v = v.slice(0, 4) + '/' + v.slice(4);
            if (v.length > 7) v = v.slice(0, 7) + '/' + v.slice(7);
            input.value = v.slice(0, 10);
        }

        /* ── Julian Day Number برای تاریخ جلالی (بدون وابستگی خارجی) ── */
        function jdFromJalali(jy, jm, jd) {
            const epbase = jy - (jy >= 0 ? 474 : 473);
            const epyear = 474 + (epbase % 2820);
            return jd
                + (jm <= 6 ? (jm - 1) * 31 : (jm - 1) * 30 + 6)
                + Math.floor((epyear * 682 - 110) / 2816)
                + (epyear - 1) * 365
                + Math.floor(epbase / 2820) * 1029983
                + 1948319.5;
        }

        function dayDiffJalali(fromStr, toStr) {
            const [fy, fm, fd] = fromStr.split('/').map(Number);
            const [ty, tm, td] = toStr.split('/').map(Number);
            return Math.round(jdFromJalali(ty, tm, td) - jdFromJalali(fy, fm, fd));
        }

        /* ── برو به تاریخ مورد نظر ── */
        function goToDate() {
            const inp = document.getElementById('gotoDateInput');
            const latin = toLatinNum(inp.value.trim());
            const parts = latin.split('/');

            const valid = parts.length === 3
                && parts[0].length === 4
                && +parts[1] >= 1 && +parts[1] <= 12
                && +parts[2] >= 1 && +parts[2] <= 31;

            if (!valid) {
                inp.classList.add('error');
                setTimeout(() => inp.classList.remove('error'), 800);
                return;
            }

            // شنبه هفته جاری به عنوان مبدا
            const baseDates = getWeekDates(0);
            const saturdayStr = toLatinNum(baseDates[0]);

            // اختلاف روز از شنبه هفته جاری
            const diff = dayDiffJalali(saturdayStr, latin);

            // هر7 روز = یک هفته؛ باقیمانده =ایندکس روز در هفته
            state.currentWeekOffset = Math.floor(diff / 7);
            state.selectedDayIndex = ((diff % 7) + 7) % 7;  // مقاوم در برابر اعداد منفی

            weekDates = getWeekDates(state.currentWeekOffset);
            st2RenderHallCounts();
            document.getElementById('weekTitle').textContent =
                `هفته: ${weekDates[0]} - ${weekDates[6]}`;

            loadLocations().then(renderLocationTabs).then(() => {
                loadDayCounts().then(loadDaySchedules).then(() => {
                    renderDays();
                    renderSchedule();
                });
            });


            document.getElementById('gotoDatePopover').classList.remove('open');
            inp.value = '';
        }

        // ═══════════════════════════════════════════════════════════════
        //  HOLIDAYS MODAL
        // ═══════════════════════════════════════════════════════════════
        function openHolidaysModal() {
            renderHolidaysList();
            document.getElementById('holidaysModal').classList.add('open');
            document.getElementById('holidaysModal').setAttribute('aria-hidden', 'false');
        }

        function closeHolidaysModal() {
            const m = document.getElementById('holidaysModal');
            if (!m) return;
            m.classList.remove('open');
            m.setAttribute('aria-hidden', 'true');
        }

        function renderHolidaysList() {
            const list = document.getElementById('holidaysList');
            if (!list) return;
            if (!holidays.length) {
                list.innerHTML = '<p style="text-align:center;color:var(--muted)">تعطیلی ثبت نشده است.</p>';
                return;
            }
            list.innerHTML = holidays.map(h => `
                <div class="holiday-row" style="display:flex;justify-content:space-between;align-items:center;padding:8px 4px;border-bottom:1px solid var(--border)">
                    <span><strong>${h.date}</strong>${h.description ? ' — ' + h.description : ''}</span>
                    <button class="btn btn-ghost btn-sm" onclick="deleteHoliday(${h.id})" aria-label="حذف">
                        <i class="fa-solid fa-trash-can" style="color:var(--danger)"></i>
                    </button>
                </div>
            `).join('');
        }

        function addHoliday() {
            const date = document.getElementById('holidayDate').value.trim();
            const desc = document.getElementById('holidayDesc').value.trim();
            if (!date || date.length !== 10) {
                toastr.warning('تاریخ تعطیلی را به شکل صحیح وارد کنید');
                return;
            }
            ajaxPost('/Holiday/Create', { date, description: desc }, async function (res) {
                if (res && res.success === false) { ShowError(res.message); return; }
                toastr.success('تعطیلی ثبت شد', 'موفق');
                document.getElementById('holidayDate').value = '';
                document.getElementById('holidayDesc').value = '';
                await loadHolidays();
                renderHolidaysList();
                renderDays();
            });
        }

        function deleteHoliday(id) {
            if (!confirm('این تعطیلی حذف شود؟')) return;
            ajaxDelete(`/Holiday/Delete?id=${id}`, async function (res) {
                if (res && res.success === false) { ShowError(res.message); return; }
                toastr.success('تعطیلی حذف شد', 'موفق');
                await loadHolidays();
                renderHolidaysList();
                renderDays();
            });
        }

    </script>

    <script>
        // نوبت‌های روز و سالن انتخاب‌شده؛ فقط داده‌های واقعی API نمایش داده می‌شود.
        let st2ProjectRows = [];
        let st2ProjectContext = null;
        let st2ProjectRequestVersion = 0;

        function st2Escape(value) {
            return String(value == null ? '' : value)
                .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
        }
        function st2NotifyProject(type, message) {
            if (window.toastr && typeof window.toastr[type] === 'function') window.toastr[type](message);
            else if (type === 'error') window.alert(message);
        }
        function st2ReadDayProjectRows(context) {
            return new Promise((resolve, reject) => {
                const url = '/Dashboard/DaySchedules?hallId=' + encodeURIComponent(context.hallId)
                    + '&date=' + encodeURIComponent(context.date);
                try {
                    ajaxGet(url, res => {
                        if (!res || res.success === false || !Array.isArray(res.data?.days)) {
                            reject(new Error(res?.message || 'اطلاعات نوبت‌های روز دریافت نشد'));
                            return;
                        }
                        resolve(res.data.days.filter(x => x.isCanceled !== true && Number(x.hall?.id) === Number(context.hallId)).map(x => ({
                            id: Number(x.id) || 0,
                            client: String(x.family?.title || 'بدون عنوان مشتری'),
                            familyId: Number(x.family?.id) || 0,
                            projectId: Number(x.projectId) || 0,
                            type: String(x.projectType?.title || '—'),
                            typeId: Number(x.projectType?.id) || 0,
                            time: String(x.time || '—'),
                            duration: Number(x.duration) || 0,
                            hall: String(x.hall?.title || context.hallName)
                        })).filter(x => x.id > 0).sort((a,b) => a.time.localeCompare(b.time)));
                    }, err => reject(err instanceof Error ? err : new Error('خطا در ارتباط با سرور')));
                } catch(e) { reject(e); }
            });
        }
        function onBtnSetProjectForAllTurnClicked() {
            if (!state.selectedHallId || !state.selectedDateShamsi) {
                st2NotifyProject('warning', 'ابتدا یک روز و سالن را انتخاب کنید.');
                return;
            }
            st2ProjectContext = {
                hallId: Number(state.selectedHallId),
                hallName: state.selectedHall?.title || 'سالن انتخاب‌شده',
                date: toLatinNum(state.selectedDateShamsi)
            };
            const modal = document.getElementById('st2DayProjectsModal');
            document.getElementById('st2DayProjectsSubtitle').textContent =
                st2ProjectContext.date + ' • ' + st2ProjectContext.hallName;
            document.getElementById('st2DayProjectsOnlyMissing').checked = false;
            modal.classList.add('open');
            modal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('st2-day-projects-open');
            st2ReloadDayProjects();
        }
        function st2CloseDayProjects() {
            st2ProjectRequestVersion++;
            const modal = document.getElementById('st2DayProjectsModal');
            modal.classList.remove('open');
            modal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('st2-day-projects-open');
        }
        async function st2ReloadDayProjects() {
            if (!st2ProjectContext) return;
            const requestVersion = ++st2ProjectRequestVersion;
            const list = document.getElementById('st2DayProjectsList');
            const action = document.getElementById('st2CreateAllProjectsBtn');
            action.disabled = true;
            list.innerHTML = '<div class="st2-day-projects-empty"><span class="spinner-border spinner-border-sm" aria-hidden="true"></span> در حال دریافت نوبت‌های روز...</div>';
            try {
                const rows = await st2ReadDayProjectRows(st2ProjectContext);
                if (requestVersion !== st2ProjectRequestVersion) return;
                st2ProjectRows = rows;
                st2RenderDayProjects();
            } catch(e) {
                if (requestVersion !== st2ProjectRequestVersion) return;
                st2ProjectRows = [];
                document.getElementById('st2DayProjectsStats').textContent = 'اطلاعات قابل نمایش نیست';
                list.innerHTML = '<div class="st2-day-projects-error">' + st2Escape(e.message || 'خطا در دریافت نوبت‌ها') + '</div>';
                st2NotifyProject('error', e.message || 'خطا در دریافت نوبت‌ها');
            }
        }
        function st2RenderDayProjects() {
            const all = st2ProjectRows;
            const registered = all.filter(x => x.projectId > 0).length;
            const missing = all.length - registered;
            document.getElementById('st2DayProjectsStats').innerHTML =
                '<span>کل نوبت‌ها: <b>' + toPersianNum(all.length) + '</b></span>' +
                '<span class="st2-dp-success">پروژه ثبت‌شده: <b>' + toPersianNum(registered) + '</b></span>' +
                '<span class="st2-dp-pending">فاقد پروژه: <b>' + toPersianNum(missing) + '</b></span>';
            const filtered = document.getElementById('st2DayProjectsOnlyMissing').checked ? all.filter(x => !x.projectId) : all;
            const list = document.getElementById('st2DayProjectsList');
            const action = document.getElementById('st2CreateAllProjectsBtn');
            action.disabled = !missing;
            action.textContent = 'ثبت گروهی پروژه‌ها (' + toPersianNum(missing) + ')';
            if (!filtered.length) {
                list.innerHTML = '<div class="st2-day-projects-empty">' +
                    (all.length ? 'همه نوبت‌ها دارای پروژه هستند.' : 'برای این روز و سالن نوبتی ثبت نشده است.') + '</div>';
                return;
            }
            list.innerHTML = filtered.map(row => {
                const has = row.projectId > 0;
                const valid = has || (row.familyId && row.typeId);
                return '<div class="st2-dp-row" role="listitem">' +
                    '<div class="st2-dp-clock"><i class="fa-regular fa-clock"></i> ' + st2Escape(row.time) + '</div>' +
                    '<div class="st2-dp-person"><strong>' + st2Escape(row.client) + '</strong><small>' + st2Escape(row.type) + ' · ' +
                    toPersianNum(row.duration) + ' دقیقه</small></div>' +
                    '<span class="st2-dp-status ' + (has ? 'st2-dp-status-has' : 'st2-dp-status-no') + '">' +
                    (has ? 'پروژه ثبت شده' : 'فاقد پروژه') + '</span>' +
                    '<button type="button" class="st2-dp-row-btn" data-schedule="' + row.id + '"' +
                    (!valid ? ' disabled title="اطلاعات مشتری یا نوع پروژه ناقص است"' : '') + '>' +
                    (has ? 'مشاهده پروژه' : 'ثبت پروژه') + ' <i class="fa-solid fa-arrow-up-left-from-square"></i></button></div>';
            }).join('');
        }
        function st2OpenProjectForDayRow(id) {
            const row = st2ProjectRows.find(x => x.id === id);
            if (!row) return;
            if (row.projectId) {
                window.location.href = 'AddEditProject.aspx?id=' + encodeURIComponent(row.projectId);
            } else if (row.familyId && row.typeId) {
                // همان مسیر ثبت پروژه از منوی تک‌نوبت، بدون تغییر قرارداد API.
                window.location.href = 'AddEditProject.aspx?scheduleId=' + encodeURIComponent(row.id)
                    + '&projectTypeId=' + encodeURIComponent(row.typeId)
                    + '&familyId=' + encodeURIComponent(row.familyId);
            }
        }
        async function st2CreateAllDayProjects() {
            if (!st2ProjectContext || !st2ProjectRows.length) return;
            const missing = st2ProjectRows.filter(x => !x.projectId).length;
            if (!missing) return;
            // API شناخته‌شده پروژه‌ها فقط date و hallId می‌پذیرد؛ هیچ API جدید یا مصنوعی ساخته نمی‌شود.
            const confirmed = window.confirm('برای ' + toPersianNum(missing) +
                ' نوبت فاقد پروژه، درخواست ثبت گروهی به سرور ارسال شود؟\n');
            if (!confirmed) return;
            const btn = document.getElementById('st2CreateAllProjectsBtn');
            btn.disabled = true;
            btn.textContent = 'در حال ثبت...';
            try {
                await new Promise((resolve,reject) => {
                    ajaxPost('/Project/CreateProjectsForDaySchedules', {
                        date: st2ProjectContext.date,
                        hallId: st2ProjectContext.hallId
                    }, res => {
                        if (res?.success) resolve(res);
                        else reject(new Error(res?.message || 'ثبت گروهی توسط API انجام نشد'));
                    }, () => reject(new Error('ارتباط با API ثبت گروهی برقرار نشد')));
                });
                st2NotifyProject('success', 'درخواست ثبت گروهی با موفقیت انجام شد.');
                await st2ReloadDayProjects();
                if (typeof showSchedulesAsync === 'function') await showSchedulesAsync();
            } catch(e) {
                st2NotifyProject('error', e.message || 'ثبت گروهی انجام نشد');
                st2RenderDayProjects();
            }
        }
        document.getElementById('st2DayProjectsList').addEventListener('click', e => {
            const btn = e.target.closest('[data-schedule]');
            if (btn && !btn.disabled) st2OpenProjectForDayRow(Number(btn.dataset.schedule));
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && document.getElementById('st2DayProjectsModal')?.classList.contains('open')) {
                st2CloseDayProjects();
            }
        });
    </script>
<script src="assets/js/studio-v2/family-selector-options.js?v=2"></script>
<script src="assets/js/studio-v2/family-title-priority.js?v=2"></script>
<script src="assets/js/studio-v2/dashboard-studio-v2.js?v=3"></script>
<script defer src="assets/js/studio-v2/dashboard-booking-actions.js?v=5"></script>
</asp:Content>

