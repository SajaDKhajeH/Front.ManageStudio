<%@ Page Language="C#" AutoEventWireup="true" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" %>
<asp:Content ID="SettingsPageContent" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
    <link rel="stylesheet" type="text/css" href="<%= ResolveUrl("~/assets/css/studio-settings.css") %>?v=<%=Constants.Version%>&amp;fix=execution2" />
    <link rel="stylesheet" type="text/css" href="<%= ResolveUrl("~/assets/css/components/studio-contract.css") %>?v=<%=Constants.Version%>" />

    <style>
        #studioSettingsRoot button.ss-nav-link { width: 100%; border: 0; background: transparent; text-align: right; font-family: inherit; }
        #studioSettingsRoot button.ss-nav-link:hover { background: var(--st-surface-soft); }
        #studioSettingsRoot button.ss-nav-link.is-active { background: var(--st-primary-soft); }
        #studioSettingsRoot button.ss-nav-link:focus-visible { outline: 2px solid var(--st-primary); outline-offset: -2px; }
        @media (max-width: 760px) {
            #studioSettingsRoot button.ss-nav-link { width: auto; flex: 0 0 auto; min-height: 44px; }
        }
        /* Payment profiles: scoped, responsive and independent of existing settings. */
        #studioSettingsRoot .ss-payment-profiles { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px; }
        #studioSettingsRoot .ss-payment-profile { padding:18px; min-width:0; }
        #studioSettingsRoot .ss-profile-head { display:flex; align-items:center; gap:10px; padding-bottom:14px; border-bottom:1px solid var(--ss-border); margin-bottom:16px; }
        #studioSettingsRoot .ss-profile-head h3 { margin:0; font-size:15px; }
        #studioSettingsRoot .ss-profile-head p { margin:3px 0 0; }
        #studioSettingsRoot .ss-profile-icon { width:38px; height:38px; border-radius:11px; display:grid; place-items:center; font-weight:800; flex-shrink:0; color:var(--st-primary); background:var(--st-primary-soft); }
        #studioSettingsRoot .ss-payment-profile[data-profile="debt"] .ss-profile-icon { color:var(--st-success); background:var(--st-success-soft); }
        #studioSettingsRoot .ss-profile-field { margin:0 0 14px; }
        #studioSettingsRoot .ss-profile-field label { display:block; font-size:13px; font-weight:700; margin-bottom:7px; color:var(--st-ink); }
        #studioSettingsRoot .ss-profile-tab .ss-segment label { margin:0; }
        #studioSettingsRoot .ss-profile-tab .ss-segment span { min-height:44px; display:flex; align-items:center; justify-content:center; }
        #studioSettingsRoot .ss-profile-tab .ss-segment input:disabled + span { opacity:.65; cursor:not-allowed; }
        #studioSettingsRoot .ss-profile-tab small { display:block; margin-top:6px; color:var(--st-ink-2); }
        #studioSettingsRoot .ss-profile-field select { min-height:45px; width:100%; }
        #studioSettingsRoot .ss-profile-field select:disabled { opacity:.65; cursor:not-allowed; }
        #studioSettingsRoot .ss-profile-note { font-size:12px; color:var(--st-ink-2); margin:9px 0 13px; line-height:1.9; }
        #studioSettingsRoot #ssPaymentDefaultsStatus { margin:0 0 14px; }
        #studioSettingsRoot .ss-profile-actions { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; }
        #studioSettingsRoot .ss-profile-actions .ss-btn { min-height:40px; height:auto; white-space:normal; }
        @media (max-width:1100px) { #studioSettingsRoot .ss-payment-profiles { grid-template-columns:1fr; } }
        #studioSettingsRoot .ss-team-preview { display:flex; flex-wrap:wrap; gap:8px; padding:12px 0; }
        #studioSettingsRoot .ss-team-preview span { padding:8px 11px; border:1px solid var(--st-border); border-radius:8px; background:var(--st-surface-soft); color:var(--st-ink-2); font-size:12px; }
        #studioSettingsRoot #ssBookingMethod { min-height:44px; }
        #studioSettingsRoot .ss-role-controls { padding-bottom:16px; }
    </style>

    <main class="ss-page" id="studioSettingsRoot" dir="rtl" aria-labelledby="ssPageTitle">
        <div class="ss-page-head">
            <div class="st-header-title"><span class="st-header-icon" aria-hidden="true"><span class="st-i st-i-gear" aria-hidden="true"></span></span><div>
                <div class="ss-breadcrumb">مدیریت سامانه / تنظیمات</div>
                <h1 id="ssPageTitle">تنظیمات مجموعه</h1>
                <p>رفتار پیش‌فرض بخش‌های پرداخت، نوبت‌دهی، ثبت پروژه و ثبت مشتری را متناسب با شیوه کاری آتلیه تنظیم کنید.</p>
            </div></div>
            <div class="ss-header-actions">
                <span id="ssDirtyBadge" class="ss-dirty-badge" hidden>تغییرات ذخیره نشده</span>
            </div>
        </div>

        <div id="ssSystemMessage" class="ss-alert ss-alert-info" role="status" aria-live="polite">
            <span class="ss-alert-symbol">i</span><span id="ssSystemMessageText">در حال بررسی اتصال تنظیمات...</span>
        </div>

        <div class="ss-grid">
            <nav class="ss-nav" aria-label="دسته‌بندی تنظیمات">
                <div class="ss-nav-title">دسته‌بندی‌ها</div>
                <button type="button" class="ss-nav-link is-active" data-ss-nav="financial" aria-controls="ssFinancial" aria-current="location"><span class="ss-nav-glyph ss-financial"><span class="st-i st-i-money" aria-hidden="true"></span></span><span>مالی و پرداخت</span><span class="ss-nav-arrow">‹</span></button>
                <button type="button" class="ss-nav-link" data-ss-nav="paymentDefaults" aria-controls="ssPaymentDefaults"><span class="ss-nav-glyph ss-financial"><span class="st-i st-i-card" aria-hidden="true"></span></span><span>پیش‌فرض مدال پرداخت</span><span class="ss-nav-arrow">‹</span></button>
                <button type="button" class="ss-nav-link" data-ss-nav="appointments" aria-controls="ssAppointments"><span class="ss-nav-glyph ss-appointments"><span class="st-i st-i-calendar" aria-hidden="true"></span></span><span>نوبت‌دهی</span><span class="ss-nav-arrow">‹</span></button>
                <button type="button" class="ss-nav-link" data-ss-nav="projects" aria-controls="ssProjects"><span class="ss-nav-glyph ss-customers"><span class="st-i st-i-folder" aria-hidden="true"></span></span><span>ثبت پروژه</span><span class="ss-nav-arrow">‹</span></button>
                <button type="button" class="ss-nav-link" data-ss-nav="customers" aria-controls="ssCustomers"><span class="ss-nav-glyph ss-customers"><span class="st-i st-i-user-plus" aria-hidden="true"></span></span><span>ثبت مشتری</span><span class="ss-nav-arrow">‹</span></button>
                <button type="button" class="ss-nav-link" data-ss-nav="contracts" aria-controls="ssContracts"><span class="ss-nav-glyph ss-customers"><span class="st-i st-i-file" aria-hidden="true"></span></span><span>قالب‌های قرارداد</span></button>
                <button type="button" class="ss-nav-link" data-ss-nav="invoiceTemplate" aria-controls="ssInvoiceTemplate"><span class="ss-nav-glyph ss-financial"><span class="st-i st-i-receipt" aria-hidden="true"></span></span><span>قالب فاکتور</span></button>
                <button type="button" class="ss-nav-link" data-ss-nav="loyalty" aria-controls="ssLoyaltyClub" hidden><span class="ss-nav-glyph"><span class="st-i st-i-gift" aria-hidden="true"></span></span><span>باشگاه مشتریان</span><span class="ss-nav-arrow">‹</span></button>
                <button type="button" class="ss-nav-link" data-ss-nav="survey" aria-controls="ssSurvey" hidden><span class="ss-nav-glyph ss-financial"><span class="st-i st-i-star" aria-hidden="true"></span></span><span>نظرسنجی</span><span class="ss-nav-arrow">›</span></button>
                <div class="ss-nav-foot">این ساختار برای افزودن تنظیمات جدید در نسخه‌های بعدی در نظر گرفته شده است.</div>
            </nav>

            <div class="ss-content">
                <section class="ss-section" id="ssFinancial" aria-labelledby="ssFinancialTitle" data-help-target="set-finance">
                    <div class="ss-section-heading">
                        <div class="ss-section-icon ss-financial"><span class="st-i st-i-money" aria-hidden="true"></span></div>
                        <div><h2 id="ssFinancialTitle">تنظیمات مالی و پرداخت</h2><p>مقدار بیعانه و مالیات فاکتور</p></div>
                    </div>
                    <div class="ss-card">
                        <div class="ss-field"><div class="ss-field-copy"><label for="ssDepositAmount">مبلغ بیعانه در حالت بدون بدهی</label><p>اگر هنگام باز شدن پنجره پرداخت، مشتری بدهی نداشت، این مبلغ به‌عنوان پیشنهاد بیعانه قرار بگیرد؛ قابلیت ویرایش مبلغ نهایی مطابق منطق فعلی سامانه حفظ شود.</p></div><div class="ss-control-col"><div class="ss-input-unit"><input id="ssDepositAmount" type="text" inputmode="numeric" autocomplete="off" placeholder="مثلاً 500000" aria-describedby="ssDepositHelp" /><span>واحد پول سامانه</span></div><small id="ssDepositHelp">مقدار خالی یا صفر یعنی پیشنهادی وارد نشود.</small></div></div>
                        <div class="ss-divider"></div>
                        <div class="ss-field"><div class="ss-field-copy"><label for="ssTaxEnabled">محاسبه مالیات روی فاکتور</label><p>در صورت فعال بودن، درصد تعیین‌شده روی اقلام مشمول مالیات فاکتور طبق قوانین موجود سیستم محاسبه شود.</p></div><div class="ss-control-col"><label class="ss-switch-row" for="ssTaxEnabled"><span id="ssTaxEnabledLabel">فعال</span><span class="ss-switch"><input id="ssTaxEnabled" type="checkbox" checked  data-help-target="set-tax"/><span class="ss-slider"></span></span></label><div class="ss-inline-control"><label for="ssTaxRate">درصد مالیات</label><div class="ss-input-unit ss-compact"><input id="ssTaxRate" type="text" inputmode="numeric" value="10" autocomplete="off" aria-describedby="ssTaxHelp" /><span>درصد</span></div></div><small id="ssTaxHelp">مقدار پیش‌فرض پیشنهادی: ۱۰٪؛ عدد صحیح بین ۰ تا ۱۰۰.</small></div></div>
                    </div>
                </section>

                <section class="ss-section" id="ssPaymentDefaults" aria-labelledby="ssPaymentDefaultsTitle" data-help-target="set-payment">
                    <div class="ss-section-heading"><div class="ss-section-icon ss-financial"><span class="st-i st-i-card" aria-hidden="true"></span></div><div><h2 id="ssPaymentDefaultsTitle">پیش‌فرض‌های مدال پرداخت</h2><p>تنظیم مستقل تب فعال، روش پرداخت و حساب مقصد برای بیعانه و بدهی</p></div></div>
                    <div class="ss-alert ss-alert-info" id="ssPaymentDefaultsStatus" role="status" aria-live="polite"><span class="ss-alert-symbol">i</span><span id="ssPaymentDefaultsStatusText">در حال دریافت تنظیمات و اطلاعات پایه...</span></div>
                    <div class="ss-payment-profiles">
                        <div class="ss-card ss-payment-profile" data-profile="deposit">
                            <div class="ss-profile-head"><span class="ss-profile-icon" aria-hidden="true">۱</span><div><h3>پرداخت بیعانه</h3><p>دریافت بیعانه نوبت، یا دریافت وجه از مشتری بدون بدهی</p></div></div>
                            <div class="ss-profile-field ss-profile-tab"><label for="ssDepositOnline">تب پیش‌فرض پرداخت</label><fieldset class="ss-segment" aria-label="تب پیش‌فرض پرداخت بیعانه"><legend class="ss-visually-hidden">تب پیش‌فرض پرداخت بیعانه</legend><label><input id="ssDepositOnline" type="radio" name="ssDepositTab" value="online" disabled /><span>پرداخت آنلاین</span></label><label><input id="ssDepositInPerson" type="radio" name="ssDepositTab" value="inPerson" disabled /><span>پرداخت حضوری</span></label></fieldset><small>تب فعال هنگام باز شدن مدال</small></div>
                            <div class="ss-profile-field"><label for="ssDepositPayType">طریقه پرداخت پیش‌فرض</label><div class="ss-select-wrap"><select id="ssDepositPayType" disabled><option value="">بدون پیش‌فرض (انتخاب دستی)</option></select></div></div>
                            <div class="ss-profile-field"><label for="ssDepositCashBank">صندوق / بانک پیش‌فرض</label><div class="ss-select-wrap"><select id="ssDepositCashBank" disabled><option value="">بدون پیش‌فرض (انتخاب دستی)</option></select></div></div>
                            <div class="ss-profile-actions"><p>در مدال پرداخت قابل تغییر است.</p><button type="button" class="ss-btn ss-btn-subtle" id="ssDepositClearDefaults" disabled>پاک کردن روش و حساب</button></div>
                        </div>
                        <div class="ss-card ss-payment-profile" data-profile="debt">
                            <div class="ss-profile-head"><span class="ss-profile-icon" aria-hidden="true">۲</span><div><h3>پرداخت بدهی</h3><p>دریافت وجه بابت بدهی مشتری، پروژه یا فاکتور</p></div></div>
                            <div class="ss-profile-field ss-profile-tab"><label for="ssDebtOnline">تب پیش‌فرض پرداخت</label><fieldset class="ss-segment" aria-label="تب پیش‌فرض پرداخت بدهی"><legend class="ss-visually-hidden">تب پیش‌فرض پرداخت بدهی</legend><label><input id="ssDebtOnline" type="radio" name="ssDebtTab" value="online" disabled /><span>پرداخت آنلاین</span></label><label><input id="ssDebtInPerson" type="radio" name="ssDebtTab" value="inPerson" disabled /><span>پرداخت حضوری</span></label></fieldset><small>تب فعال هنگام باز شدن مدال</small></div>
                            <div class="ss-profile-field"><label for="ssDebtPayType">طریقه پرداخت پیش‌فرض</label><div class="ss-select-wrap"><select id="ssDebtPayType" disabled><option value="">بدون پیش‌فرض (انتخاب دستی)</option></select></div></div>
                            <div class="ss-profile-field"><label for="ssDebtCashBank">صندوق / بانک پیش‌فرض</label><div class="ss-select-wrap"><select id="ssDebtCashBank" disabled><option value="">بدون پیش‌فرض (انتخاب دستی)</option></select></div></div>
                            <div class="ss-profile-actions"><p>در مدال پرداخت قابل تغییر است.</p><button type="button" class="ss-btn ss-btn-subtle" id="ssDebtClearDefaults" disabled>پاک کردن روش و حساب</button></div>
                        </div>
                    </div>
                    <div class="ss-card" id="ssDepositReminderCard">
                        <div class="ss-field"><div class="ss-field-copy"><label for="ssDepositReminderEnabled">یادآوری لینک بیعانه فعال باشد</label><p>وضعیت پیش‌فرض گزینه «ارسال پیامک یادآوری» در تب پرداخت آنلاین. در مدال پرداخت قابل تغییر است.</p></div><div class="ss-control-col"><label class="ss-switch-row ss-off" for="ssDepositReminderEnabled"><span id="ssDepositReminderEnabledLabel">غیرفعال</span><span class="ss-switch"><input id="ssDepositReminderEnabled" type="checkbox" disabled /><span class="ss-slider"></span></span></label></div></div>
                        <div class="ss-divider"></div>
                        <div class="ss-field"><div class="ss-field-copy"><label for="ssDepositRemindHours">ارسال یادآوری، چند ساعت مانده به نوبت</label><p>تاریخ و ساعت یادآوری از روی زمان نوبت پر می‌شود.</p></div><div class="ss-control-col"><div class="ss-input-unit ss-compact"><input id="ssDepositRemindHours" type="number" min="2" max="720" step="1" inputmode="numeric" disabled /><span>ساعت</span></div></div></div>
                        <div class="ss-divider"></div>
                        <div class="ss-field"><div class="ss-field-copy"><label for="ssDepositCancelHours">لغو نوبت پرداخت‌نشده، چند ساعت مانده به نوبت</label><p>مهلت پرداخت لینک؛ باید بعد از یادآوری باشد (عدد کوچک‌تر).</p></div><div class="ss-control-col"><div class="ss-input-unit ss-compact"><input id="ssDepositCancelHours" type="number" min="1" max="719" step="1" inputmode="numeric" disabled /><span>ساعت</span></div></div></div>
                    </div>
                    <p class="ss-profile-note">تب پیش‌فرض فقط تعیین می‌کند کدام بخش ابتدا باز شود؛ هر دو تب همچنان قابل انتخاب هستند. طریقه پرداخت و صندوق / بانک فقط برای پرداخت حضوری اعمال می‌شوند. ثبت پرداخت نیاز به تأیید کاربر دارد.</p>
                </section>

                <section class="ss-section" id="ssAppointments" aria-labelledby="ssAppointmentsTitle" data-help-target="set-booking">
                    <div class="ss-section-heading"><div class="ss-section-icon ss-appointments"><span class="st-i st-i-calendar" aria-hidden="true"></span></div><div><h2 id="ssAppointmentsTitle">تنظیمات ثبت نوبت</h2><p>مقادیر اولیه فرم ثبت نوبت و رفتار پرداخت بیعانه</p></div></div>
                    <div class="ss-card">
                        <div class="ss-field"><div class="ss-field-copy"><label for="ssDefaultDuration">مدت زمان پیش‌فرض نوبت</label><p>هنگام باز شدن پنجره ثبت نوبت جدید، این مدت در فیلد «مدت زمان» انتخاب شود. مقدار ساعت پایان متناسب با آن محاسبه شود.</p></div><div class="ss-control-col"><div class="ss-select-wrap"><select id="ssDefaultDuration"><option value="0" selected>بدون پیش‌فرض (انتخاب دستی)</option><option value="15">۱۵ دقیقه</option><option value="30">۳۰ دقیقه</option><option value="45">۴۵ دقیقه</option><option value="60">۶۰ دقیقه</option><option value="75">۷۵ دقیقه</option><option value="90">۹۰ دقیقه</option><option value="105">۱۰۵ دقیقه</option><option value="120">۱۲۰ دقیقه</option><option value="135">۱۳۵ دقیقه</option><option value="150">۱۵۰ دقیقه</option><option value="165">۱۶۵ دقیقه</option><option value="180">۱۸۰ دقیقه</option></select></div><small>همان گزینه‌های فیلد «مدت زمان» در پنجره ثبت نوبت.</small></div></div>
                        <div class="ss-divider"></div>
                        <div class="ss-field"><div class="ss-field-copy"><label for="ssBookingMethod">طریقه نوبت‌گیری پیش‌فرض</label><p>روش دریافت نوبت مشتری را برای ثبت نوبت جدید مشخص کنید. این مقدار فقط یک پیش‌فرض است و کاربر می‌تواند آن را تغییر دهد.</p></div><div class="ss-control-col"><div class="ss-select-wrap"><select id="ssBookingMethod" disabled><option value="">بدون پیش‌فرض (انتخاب دستی)</option></select></div><small id="ssBookingMethodStatus" role="status">در حال دریافت تنظیمات...</small></div></div>
                        <div class="ss-divider"></div>
                        <div class="ss-field"><div class="ss-field-copy"><label for="ssRequireDeposit">پرداخت بیعانه الزامی باشد؟</label><p>هنگام ثبت نوبت، اگر این گزینه فعال باشد، ثبت نهایی بدون رعایت شرط پرداخت بیعانه مجاز نباشد. شرط باید در بک‌اند هم کنترل شود.</p></div><div class="ss-control-col"><label class="ss-switch-row" for="ssRequireDeposit"><span id="ssRequireDepositLabel">فعال</span><span class="ss-switch"><input id="ssRequireDeposit" type="checkbox" checked /><span class="ss-slider"></span></span></label><small>این گزینه مستقل از «مبلغ پیش‌فرض بیعانه» است.</small></div></div>
                        <div class="ss-divider"></div>
                        <div class="ss-field">
                            <div class="ss-field-copy"><label for="ssShowMinimumPhotoCount">نمایش فیلد حداقل تعداد عکس</label><p>در صورت فعال بودن، فیلد عددی «حداقل تعداد عکس» در مدال ثبت و ویرایش نوبت نمایش داده می‌شود. در حالت پیش‌فرض نمایش داده نمی‌شود.</p></div>
                            <div class="ss-control-col"><label class="ss-switch-row ss-off" for="ssShowMinimumPhotoCount"><span id="ssShowMinimumPhotoCountLabel">مخفی</span><span class="ss-switch"><input id="ssShowMinimumPhotoCount" type="checkbox" disabled aria-describedby="ssMinimumPhotoStatus" /><span class="ss-slider"></span></span></label><small id="ssMinimumPhotoStatus" role="status">در حال دریافت تنظیمات...</small></div>
                        </div>
                    </div>
                </section>

                <section class="ss-section" id="ssProjects" aria-labelledby="ssProjectsTitle" data-help-target="set-projects">
                    <div class="ss-section-heading"><div class="ss-section-icon ss-customers"><span class="st-i st-i-folder" aria-hidden="true"></span></div><div><h2 id="ssProjectsTitle">تنظیمات ثبت و ویرایش پروژه</h2><p>انتخاب بخش‌های قابل نمایش، کنترل ویرایش تایم‌ها و ترتیب نقش‌های تیم اجرایی</p></div></div>
                    <div class="ss-card ss-visibility-card">
                        <div class="ss-customer-head"><div><h3>بخش‌های قابل نمایش در تایم‌های پروژه</h3><p>به‌صورت مستقل مشخص کنید کدام بخش‌ها در ثبت و ویرایش هر تایم دیده شوند.</p></div><span class="ss-mini-label" id="ssVisibleSectionCount">۵ از ۵ بخش</span></div>
                        <div id="ssProjectVisibilityStatus" class="ss-alert ss-alert-info" role="status">در حال دریافت تنظیمات...</div>
                        <div class="ss-visibility-list">
                            <div class="ss-visibility-item"><div class="ss-visibility-copy"><label for="ssShowProjectTeam">تیم اجرایی</label><small>تخصیص پرسنل و هزینه‌های تیم</small></div><label class="ss-switch-row" for="ssShowProjectTeam"><span id="ssShowProjectTeamLabel">نمایش</span><span class="ss-switch"><input id="ssShowProjectTeam" type="checkbox" checked disabled aria-describedby="ssProjectVisibilityStatus" /><span class="ss-slider"></span></span></label></div>
                            <div class="ss-visibility-item"><div class="ss-visibility-copy"><label for="ssShowProjectPhoto">عکس‌ها</label><small>تعداد عکس، کدها و اطلاعات طراحی</small></div><label class="ss-switch-row" for="ssShowProjectPhoto"><span id="ssShowProjectPhotoLabel">نمایش</span><span class="ss-switch"><input id="ssShowProjectPhoto" type="checkbox" checked disabled aria-describedby="ssProjectVisibilityStatus" /><span class="ss-slider"></span></span></label></div>
                            <div class="ss-visibility-item"><div class="ss-visibility-copy"><label for="ssShowProjectVideo">فیلم‌ها</label><small>اطلاعات فیلم و تدوین</small></div><label class="ss-switch-row" for="ssShowProjectVideo"><span id="ssShowProjectVideoLabel">نمایش</span><span class="ss-switch"><input id="ssShowProjectVideo" type="checkbox" checked disabled aria-describedby="ssProjectVisibilityStatus" /><span class="ss-slider"></span></span></label></div>
                            <div class="ss-visibility-item"><div class="ss-visibility-copy"><label for="ssShowProjectAlbum">اطلاعات آلبوم</label><small>مشخصات و طراحی آلبوم</small></div><label class="ss-switch-row" for="ssShowProjectAlbum"><span id="ssShowProjectAlbumLabel">نمایش</span><span class="ss-switch"><input id="ssShowProjectAlbum" type="checkbox" checked disabled aria-describedby="ssProjectVisibilityStatus" /><span class="ss-slider"></span></span></label></div>
                            <div class="ss-visibility-item"><div class="ss-visibility-copy"><label for="ssShowProjectEquipment">تجهیزات استفاده شده</label><small>تجهیزات و هزینه‌های مربوط به تایم</small></div><label class="ss-switch-row" for="ssShowProjectEquipment"><span id="ssShowProjectEquipmentLabel">نمایش</span><span class="ss-switch"><input id="ssShowProjectEquipment" type="checkbox" checked disabled aria-describedby="ssProjectVisibilityStatus" /><span class="ss-slider"></span></span></label></div>
                        </div>
                        <div class="ss-preview-label">پیش‌نمایش بخش‌های قابل نمایش (از بالا به پایین)</div>
                        <div id="ssProjectVisibilityPreview" class="ss-team-preview ss-visibility-preview" aria-live="polite"></div>
                        <div class="ss-profile-actions ss-role-controls"><p>مخفی کردن بخش‌ها، اطلاعات قبلی پروژه یا وضعیت فعال بودن آن‌ها را تغییر نمی‌دهد.</p><button type="button" class="ss-btn ss-btn-subtle" id="ssProjectVisibilityReset" disabled>نمایش همه بخش‌ها</button></div>
                    </div>
                    <div class="ss-card ss-project-lock-card">
                        <div class="ss-customer-head"><div><h3>کنترل ویرایش اطلاعات تایم پروژه</h3><p>مشخص کنید اطلاعات تایم‌هایی که از نوبت ایجاد می‌شوند قابل تغییر باشند یا خیر.</p></div><span class="ss-mini-label">تنظیم اختیاری</span></div>
                        <div class="ss-field">
                            <div class="ss-field-copy">
                                <label for="ssLockScheduleLinkedTimeFields">قفل ویرایش اطلاعات تایم‌های متصل به نوبت</label>
                                <p>با فعال‌سازی این گزینه، تاریخ، ساعت، لوکیشن، سالن و مدت زمان تایم‌های متصل به نوبت در فرم ثبت و ویرایش پروژه قابل تغییر نخواهند بود.</p>
                            </div>
                            <div class="ss-control-col">
                                <label class="ss-switch-row ss-off" for="ssLockScheduleLinkedTimeFields"><span id="ssLockScheduleLinkedTimeFieldsLabel">غیرفعال</span><span class="ss-switch"><input id="ssLockScheduleLinkedTimeFields" type="checkbox" disabled aria-describedby="ssProjectTimeLockStatus" /><span class="ss-slider"></span></span></label>
                                <small id="ssProjectTimeLockStatus" role="status">پیش‌فرض: خاموش؛ در انتظار دریافت تنظیمات.</small>
                            </div>
                        </div>
                        <div class="ss-lock-scope"><strong>فیلدهایی که در صورت فعال بودن قفل می‌شوند:</strong><span>تاریخ</span><span>ساعت</span><span>لوکیشن</span><span>نام سالن</span><span>مدت زمان</span></div>
                        <div class="ss-lock-help"><b>نکته</b><span>تایم‌های دستی و مستقل از نوبت همچنان قابل ویرایش هستند. سایر اطلاعات پروژه تحت تأثیر این گزینه نیستند.</span></div>
                    </div>
                    <div class="ss-card" style="margin-bottom:14px;padding-top:16px;padding-bottom:16px" id="erSettings"></div>
                    <div class="ss-card" id="erLegacyRoleOrder">
                        <div class="ss-customer-head"><div><h3>ترتیب نمایش تیم اجرایی</h3><p>نقش‌ها را بکشید و در جای دلخواه رها کنید تا مرتب شوند. اولین نقش، اولین ستون از راست در فرم پروژه خواهد بود.</p></div><span class="ss-mini-label">قابل مرتب‌سازی</span></div>
                        <div id="ssTeamRoleStatus" class="ss-alert ss-alert-info" role="status">در حال دریافت نقش‌ها...</div>
                        <div id="ssTeamRoleOrder" class="ss-sort-list" aria-label="ترتیب نقش‌های تیم اجرایی"></div>
                        <div class="ss-preview-label">پیش‌نمایش ترتیب ستون‌ها از راست به چپ</div>
                        <div id="ssTeamRolePreview" class="ss-team-preview" aria-label="پیش‌نمایش ترتیب نقش‌ها"></div>
                        <div class="ss-profile-actions ss-role-controls"><p>این تغییر فقط ترتیب نمایش است؛ نقش‌ها و پرسنل پروژه تغییر نمی‌کنند.</p><button type="button" id="ssTeamRoleReset" class="ss-btn ss-btn-subtle" disabled>بازگشت به ترتیب پیش‌فرض سامانه</button></div>
                    </div>
                </section>

                <section class="ss-section" id="ssCustomers" aria-labelledby="ssCustomersTitle">
                    <div class="ss-section-heading"><div class="ss-section-icon ss-customers"><span class="st-i st-i-user-plus" aria-hidden="true"></span></div><div><h2 id="ssCustomersTitle">تنظیمات ثبت مشتری جدید</h2><p>ترتیب نمایش اطلاعات کودک، مادر و پدر در پنجره ثبت مشتری</p></div></div>
                    <div class="ss-card">
                        <div class="ss-customer-head"><div><h3>ترتیب فرم‌های اطلاعات</h3><p>بخش‌ها را بکشید و رها کنید تا ترتیب تغییر کند؛ اولین بخش هنگام باز شدن پنجره ثبت مشتری باز است و بقیه بسته‌اند.</p></div><span class="ss-mini-label">قابل مرتب‌سازی</span></div>
                        <div id="ssSectionOrder" class="ss-sort-list" aria-label="ترتیب بخش‌های ثبت مشتری"></div>
                        <div class="ss-preview-label">پیش‌نمایش حالت باز شدن پنجره</div>
                        <div id="ssAccordionPreview" class="ss-accordion-preview" aria-label="پیش‌نمایش اکسپندرهای ثبت مشتری"></div>
                    </div>
                </section>


                <!-- Contract templates (قالب قرارداد): independent list, not part of the settings save bar. -->
                <section class="ss-section sct-root" id="ssContracts" aria-labelledby="ssContractsTitle" data-help-target="set-contracts">
                    <div class="ss-section-heading"><div class="ss-section-icon ss-customers"><span class="st-i st-i-file" aria-hidden="true"></span></div><div><h2 id="ssContractsTitle">قالب‌های قرارداد</h2><p>فایل Word قرارداد آتلیه را معرفی کنید تا روی هر پروژه با دکمه «قرارداد» پر شود و فایل Word آن را دانلود کنید.</p></div></div>
                    <div class="ss-card">
                        <div class="sct-list-head">
                            <p>هر قالب به یک یا چند نوع پروژه وصل می‌شود. تغییرات این بخش جدا و فوری ذخیره می‌شوند و به دکمه «ذخیره تنظیمات» نیاز ندارند.</p>
                            <a class="ss-btn ss-btn-primary" href="ContractTemplateEditor.aspx">+ قالب جدید</a>
                        </div>
                        <div id="sctTemplateList" class="sct-list" aria-live="polite"></div>
                    </div>
                </section>

                <!-- Invoice print template (one per studio): its own page, not part of the settings save bar. -->
                <section class="ss-section" id="ssInvoiceTemplate" aria-labelledby="ssInvoiceTemplateTitle" data-help-target="set-invoice-template">
                    <div class="ss-section-heading"><div class="ss-section-icon ss-financial"><span class="st-i st-i-receipt" aria-hidden="true"></span></div><div><h2 id="ssInvoiceTemplateTitle">قالب فاکتور</h2><p>طرح فاکتور آتلیه (تصویر JPG یا PNG) را معرفی کنید تا فاکتورها با همان طرح چاپ شوند.</p></div></div>
                    <div class="ss-card">
                        <div class="ss-field"><div class="ss-field-copy"><strong>طراحی قالب</strong><p>آپلود طرح، جای اطلاعات و جدول اقلام. تغییرات همان‌جا ذخیره می‌شوند و به دکمه «ذخیره تنظیمات» نیاز ندارند.</p></div><div class="ss-control-col"><a class="ss-btn ss-btn-primary" href="InvoiceTemplateEditor.aspx">باز کردن قالب فاکتور</a></div></div>
                    </div>
                </section>

                <!-- Loyalty club feature gate. New independent IDs; original settings forms untouched. -->
                <section class="ss-section" id="ssLoyaltyClub" aria-labelledby="ssLoyaltyTitle" hidden>
                    <div class="ss-section-heading"><div class="ss-section-icon ss-appointments"><span class="st-i st-i-gift" aria-hidden="true"></span></div><div>
                        <h2 id="ssLoyaltyTitle">باشگاه مشتریان</h2>
                        <p>فعال‌سازی باشگاه، ثبت معرف در فرم مشتری و نمایش آفرهای مرتبط</p>
                    </div></div>
                    <div class="ss-card">
                        <div class="ss-field"><div class="ss-field-copy">
                            <label for="ssLoyaltyEnabled">فعال بودن باشگاه مشتریان</label>
                            <p>با غیرفعال‌سازی، منوها، میانبرهای صفحات، انتخاب معرف و پیش‌نمایش باشگاه پنهان می‌شوند. تراکنش‌های قدیمی حذف نمی‌شوند.</p>
                        </div><div class="ss-control-col">
                            <label class="ss-switch-row" for="ssLoyaltyEnabled"><span id="ssLoyaltyEnabledLabel">در حال بررسی...</span>
                                <span class="ss-switch"><input id="ssLoyaltyEnabled" type="checkbox" disabled /><span class="ss-slider"></span></span>
                            </label>
                            <small id="ssLoyaltySupportMessage" role="status">در حال بررسی پشتیبانی تنظیمات در API...</small>
                            <button type="button" id="ssLoyaltyDemoApply" class="ss-btn ss-btn-primary" hidden>اعمال در پیش‌نمایش آزمایشی</button>
                        </div></div>
                        <div class="ss-divider"></div>
                        <div class="ss-field"><div class="ss-field-copy"><strong>رفتار سیستم هنگام غیرفعال بودن</strong>
                            <p>هیچ اعتبار، امتیاز یا کد تخفیفی در فاکتور یا پرداخت اعمال نمی‌شود و مشتری جدید نمی‌تواند معرف ثبت کند. تاریخچه قبلی باقی می‌ماند.</p>
                        </div><div class="ss-control-col"><a class="ss-btn ss-btn-subtle" data-lc-entry href="LoyaltyDashboard.aspx">باز کردن داشبورد باشگاه</a>
                            <small>در نسخه عملیاتی، غیرفعال بودن باید در API نیز کنترل شود؛ مخفی کردن منو به‌تنهایی مجوز امنیتی نیست.</small>
                        </div></div>
                    </div>
                </section>

                <section class="ss-section" id="ssSurvey" aria-labelledby="ssSurveyTitle" hidden>
                    <div class="ss-section-heading"><div class="ss-section-icon ss-financial"><span class="st-i st-i-star" aria-hidden="true"></span></div><div><h2 id="ssSurveyTitle">نظرسنجی و رضایت مشتری</h2><p>کنترل ارسال خودکار لینک نظرسنجی براساس وضعیت پروژه</p></div></div>
                    <div class="ss-card"><div class="ss-field"><div class="ss-field-copy"><label for="ssSurveyEnabled">فعال بودن نظرسنجی</label><p>در حالت غیرفعال، دعوت‌نامه و یادآوری جدید ارسال نمی‌شود. پاسخ‌های قبلی حفظ می‌شوند و لینک‌های ارسال‌شده تا پایان اعتبار قابل استفاده هستند.</p></div><div class="ss-control-col"><label class="ss-switch-row" for="ssSurveyEnabled"><span id="ssSurveyEnabledLabel">در حال بررسی...</span><span class="ss-switch"><input id="ssSurveyEnabled" type="checkbox" disabled /><span class="ss-slider"></span></span></label><small id="ssSurveySupportMessage" role="status">در انتظار تنظیمات سرور...</small></div></div>
                    <div class="ss-divider"></div><div class="ss-field"><div class="ss-field-copy"><strong>تعریف پرسشنامه و قوانین ارسال</strong><p>برای تعیین وضعیت پروژه، گیرنده، زمان ارسال و متن پیامک به بخش نظرسنجی بروید.</p></div><div class="ss-control-col"><a class="ss-btn ss-btn-subtle" href="<%= ResolveUrl("~/SurveySettings.aspx") %>">تنظیمات نظرسنجی</a></div></div></div>
                </section>

                <div class="ss-bottom-bar" id="ssBottomBar">
                    <div role="status" aria-live="polite"><strong id="ssBarTitle">تغییرات چه زمانی اعمال می‌شوند؟</strong><p id="ssBarText">پس از ذخیره موفق در سرور، برای باز شدن بعدی پنجره‌های مربوطه اعمال می‌شوند.</p></div>
                    <div class="ss-bar-actions"><button id="ssResetBottom" type="button" class="ss-btn ss-btn-subtle" hidden>انصراف</button><button id="ssSaveBottom" type="button" class="ss-btn ss-btn-primary" disabled data-help-target="set-save">ذخیره تنظیمات</button></div>
                </div>
            </div>
        </div>
        <div id="ssToast" class="ss-toast" role="status" aria-live="polite" hidden></div>
    </main>
</asp:Content>
<%-- "End" renders after MasPage.Master's API helpers (ajaxAuthCall, getLocalStorage), which this page needs. --%>
<asp:Content ID="SettingsPageScripts" ContentPlaceHolderID="End" runat="server">
    <script>
        // Studio.Api SettingController (Admin policy). Calls go through MasPage.Master ajaxAuthCall (token, 401 → logout).
        window.StudioSettingsConfig = {
            readEndpoint: '/Setting/StudioSettings',
            saveEndpoint: '/Setting/StudioSettings'
        };
    </script>
    <script src="<%= ResolveUrl("~/assets/js/loyalty/loyalty-config.js") %>?v=<%=Constants.Version%>"></script>
    <script src="<%= ResolveUrl("~/assets/js/loyalty/loyalty-feature.js") %>?v=<%=Constants.Version%>"></script>
    <script src="<%= ResolveUrl("~/assets/js/cdn.jsdelivr.net/npm/sortablejs@1.15.0/Sortable.min.js") %>"></script>
    <script src="<%= ResolveUrl("~/assets/js/studio-v3/execution-settings-v2.js") %>?v=<%=Constants.Version%>"></script>
    <script src="<%= ResolveUrl("~/assets/js/studio-settings.js") %>?v=<%=Constants.Version%>&amp;fix=execution2"></script>
    <script src="<%= ResolveUrl("~/assets/js/components/studio-contract-print.js") %>?v=<%=Constants.Version%>"></script>
    <script src="<%= ResolveUrl("~/assets/js/studio-v3/contract-settings-v1.js") %>?v=<%=Constants.Version%>"></script>
</asp:Content>
