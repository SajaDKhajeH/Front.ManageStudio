<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" Title="پرونده پرسنل" %>
<asp:Content ID="StaffProfileHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-admin.css") %>?v=<%= Constants.Version %>" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/personnel-profile-v1.css") %>?v=<%= Constants.Version %>" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/two-factor-v3.css") %>?v=<%= Constants.Version %>" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/auth-password-v3.css") %>?v=<%= Constants.Version %>" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/account-center-v3.css") %>?v=<%= Constants.Version %>" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/two-factor-enroll-v3.css") %>?v=<%= Constants.Version %>" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/staff-day-v1.css") %>?v=<%= Constants.Version %>" />
</asp:Content>
<asp:Content ID="StaffProfileBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container" class="container-fluid">
<nav id="profileTabs" class="acu-tabs" role="tablist" aria-label="میز کار من" dir="rtl" hidden><button type="button" role="tab" id="tab-profile" aria-controls="mahyaStaffProfile" aria-selected="true">پرونده من</button><button type="button" role="tab" id="tab-team" aria-controls="staffDayPanel" aria-selected="false" tabindex="-1" data-help-target="sd-tab" hidden>کار پرسنل</button><button type="button" role="tab" id="tab-security" aria-controls="securityPanel" aria-selected="false">امنیت حساب</button></nav>
<main id="mahyaStaffProfile" data-base="<%= ResolveUrl("~/") %>" dir="rtl" aria-label="پرونده پرسنل" data-help-target="pp-profile"><p>در حال دریافت اطلاعات…</p></main>
<section id="staffDayPanel" class="st-page" role="tabpanel" aria-labelledby="tab-team" dir="rtl" hidden>
<header class="st-header">
<div class="st-header-title"><span class="st-header-icon" aria-hidden="true"><span class="st-i st-i-users"></span></span><div><p class="st-crumb">میز کار من / کار پرسنل</p><h1 id="sdTitle">کار امروز پرسنل</h1><p id="sdDay" aria-live="polite">&nbsp;</p></div></div>
<div class="st-actions st-day-filters" data-help-target="sd-filters">
<button type="button" class="st-btn" data-action="previous">روز قبل</button>
<button type="button" class="st-btn is-primary" id="sdToday" data-action="today">امروز</button>
<button type="button" class="st-btn" id="sdNext" data-action="next" disabled>روز بعد</button>
<input id="sdDate" class="form-control datepicker" inputmode="numeric" autocomplete="off" aria-label="انتخاب تاریخ" placeholder="انتخاب تاریخ">
<select id="sdRole" class="form-control form-select" aria-label="نقش"><option value="">همهٔ نقش‌ها</option></select>
<button type="button" class="st-btn is-wide" data-action="changes" aria-pressed="false">فقط ویرایش و حذف</button>
</div>
</header>
<div id="sdLoading" class="st-card st-empty" role="status"><span class="spinner-border spinner-border-sm" aria-hidden="true"></span> در حال دریافت کار پرسنل…</div>
<div id="sdError" class="st-card st-empty" role="alert" hidden><p id="sdErrorText"></p><button type="button" class="st-btn is-primary" data-action="retry">تلاش دوباره</button></div>
<div id="sdBody" hidden>
<ul id="sdTotals" class="st-day-totals" data-help-target="sd-totals"></ul>
<p id="sdUnknown" class="st-day-hint" hidden>در این روز هنوز مقدار قبل و بعدِ ویرایش‌ها ثبت نمی‌شد؛ برای همین ویرایش‌ها و حذف‌های آن دیده نمی‌شود.</p>
<div id="sdPeople" class="st-day-people" data-help-target="sd-person"></div>
<p id="sdEmpty" class="st-card st-empty" hidden></p>
<section id="sdAbsent" class="st-card st-day-absent" data-help-target="sd-absent" hidden></section>
</div>
</section>
<div id="securityPanel" dir="rtl">
<div data-acs-head hidden><p class="acs-muted">مدیریت آتلیه / میز کار من</p><h1>امنیت حساب</h1><section class="acs-card acs-header"><div class="acs-avatar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6zM9 12l2 2 4-4"/></svg></div><div><h2>حساب کاربری شما</h2><p class="acs-muted">رمز عبور، ورود دومرحله‌ای، دستگاه‌ها و سابقهٔ ورود</p></div></section></div>
<div class="acs-layout">
<nav class="acs-card acs-nav" aria-label="بخش‌های امنیت حساب" hidden>
<button type="button" data-acs="accountPassword"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4"/></svg>تغییر رمز عبور</button>
<button type="button" data-acs="accountSecurity"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6zM9 12l2 2 4-4"/></svg>ورود دومرحله‌ای</button>
<button type="button" data-acs="accountDevices"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18v11H3zM8 20h8M12 16v4"/></svg>دستگاه‌های فعال</button>
<button type="button" data-acs="accountSignIns"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l4 2"/></svg>ورودهای اخیر</button>
</nav>
<div>
<section id="accountPassword" class="tf-card" hidden><div class="acs-card-head"><h2>تغییر رمز عبور</h2><p class="acs-muted">رمز ورود خود را تغییر دهید.</p></div><div data-acu-body></div></section>
<section id="accountSecurity" class="tf-card" hidden><div class="acs-card-head"><h2>ورود دومرحله‌ای</h2><p class="acs-muted">علاوه بر رمز عبور، کد برنامهٔ تأیید هویت هم پرسیده می‌شود.</p></div><div class="tf-body" data-tf-body></div></section>
<section id="accountDevices" class="tf-card" hidden><div class="acs-card-head"><h2>دستگاه‌های فعال</h2><p class="acs-muted">مرورگرهایی که هم‌اکنون به حساب شما وارد شده‌اند.</p></div><div data-acu-body></div></section>
<section id="accountSignIns" class="tf-card" hidden><div class="acs-card-head"><h2>ورودهای اخیر</h2><p class="acs-muted">تلاش‌های موفق و ناموفق ورود به حساب شما.</p></div><div data-acu-body></div></section>
</div>
</div>
</div>
</div>
</asp:Content>
<asp:Content ID="StaffProfileScripts" ContentPlaceHolderID="End" runat="server">
<script src="<%= ResolveUrl("~/assets/js/studio-v3/personnel-profile-link.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/personnel-profile-v1.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/two-factor-ui-v3.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/auth-password-v3.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/staff-pay-common-v1.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/staff-day-v1.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/account-center-v3.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/account-security-v3.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/account-2fa-coach-v3.js") %>?v=<%= Constants.Version %>"></script>
</asp:Content>
