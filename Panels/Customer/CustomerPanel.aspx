<%@ Page Language="C#" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#f5f7fb" />
    <title>پنل مشتری | استودیو</title>
    <link rel="stylesheet" href="../../assets/css/customer/customer-dashboard.css?v=1" />
    <link rel="stylesheet" href="../../assets/css/studio-v3/studio-maintenance.css?v=<%=Constants.Version%>" />
<link rel="stylesheet" href="../../assets/css/studio-v3/studio-theme.css?v=<%=Constants.Version%>"/><link rel="stylesheet" href="../../assets/css/components/studio-help.css?v=<%=Constants.Version%>"/>
</head>
<body>
    <main id="customerDashboard" class="cp-dashboard">
        <div id="demoBanner" class="cp-demo-banner" hidden><span class="cp-demo-mark">پیش‌نمایش</span><span>این صفحه با داده‌های نمونه نمایش داده می‌شود؛ هیچ اطلاعاتی از سرور خوانده یا ثبت نمی‌شود.</span><a href="CustomerPanel.aspx?demo=0">خروج از پیش‌نمایش</a></div>
        <header class="cp-header">
            <a class="cp-brand" href="/" aria-label="صفحه اصلی"><span class="cp-brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40"><rect x="4" y="9" width="32" height="24" rx="7"/><circle cx="20" cy="21" r="7"/><path d="M13 9l2-4h10l2 4"/></svg></span><span class="cp-brand-copy">استودیو<small>گالری خاطره‌ها</small></span></a>
            <div class="cp-header-end"><span class="cp-private"><i></i> فضای اختصاصی شما</span><button id="logoutButton" class="cp-logout" type="button" data-help-target="cu-logout"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></svg><span>خروج</span></button></div>
        </header>
        <section class="cp-welcome"><div><span class="cp-kicker">سلام و خوش آمدید</span><h1 id="customerName">در حال آماده‌سازی پنل…</h1><p>اینجا می‌توانید پروژه‌ها و عکس‌های ثبت‌شده برای خودتان را ببینید.</p></div><div class="cp-welcome-art" aria-hidden="true"><span class="cp-art-sun"></span><span class="cp-art-mountain mountain-a"></span><span class="cp-art-mountain mountain-b"></span><span class="cp-art-frame"></span></div></section>

        <div id="dashboardError" class="cp-error" role="alert" hidden><span id="errorMessage"></span><button id="retryButton" type="button">تلاش دوباره</button></div>
        <section class="cp-summary" aria-label="خلاصه حساب"><article class="cp-summary-card"><span class="cp-summary-icon project-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M8 4v5m8-5v5"/></svg></span><div><span class="cp-summary-label">پروژه‌های شما</span><b id="projectCount">—</b></div></article><article class="cp-summary-card"><span class="cp-summary-icon photo-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg></span><div><span class="cp-summary-label">عکس‌های آماده مشاهده</span><b id="photoCount">—</b></div></article><article class="cp-summary-card cp-balance-card"><span class="cp-summary-icon balance-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18m-13 5h3"/></svg></span><div><span class="cp-summary-label">مانده حساب</span><b id="balanceAmount">—</b></div><small id="balanceUnit"></small></article></section>

        <section class="cp-project-section" aria-labelledby="projectHeading"><div class="cp-section-heading"><div><span class="cp-section-kicker">آلبوم خاطرات</span><h2 id="projectHeading">پروژه‌های شما</h2></div><span class="cp-project-total" id="projectTotal">در حال دریافت…</span></div><div id="projectList" class="cp-project-list" data-help-target="cu-projects"><div class="cp-loading"><span class="cp-spinner"></span>در حال دریافت پروژه‌ها…</div></div></section>

        <section id="gallerySection" class="cp-gallery-section" aria-labelledby="galleryHeading" hidden><div class="cp-section-heading"><div><span class="cp-section-kicker">لحظه‌های ثبت‌شده</span><h2 id="galleryHeading">عکس‌های پروژه</h2><p id="gallerySubtitle"></p></div><div class="cp-gallery-meta"><span id="galleryCount"></span><span id="feedbackCount" class="cp-feedback-count"></span></div></div><div id="photoGrid" class="cp-photo-grid"></div><div id="feedbackBar" class="cp-feedback-bar" hidden><div><b id="selectedCount">۰ عکس انتخاب شده</b><span>انتخاب‌ها و درخواست‌های اصلاح فقط پس از ثبت برای آتلیه ارسال می‌شوند.</span></div><button id="submitFeedback" type="button" class="cp-primary-button">ثبت بازخورد</button></div></section>

        <div id="emptyProjects" class="cp-empty" hidden><span class="cp-empty-icon" aria-hidden="true">✦</span><h2>هنوز پروژه‌ای برای نمایش ندارید</h2><p>وقتی پروژه‌ای با شماره موبایل شما ثبت شود، اینجا نمایش داده می‌شود.</p></div>
        <footer class="cp-footer"><span>گالری خصوصی مشتریان</span><span class="cp-footer-dot"></span><span>تصاویر شما فقط برای حساب کاربری شما قابل مشاهده‌اند</span></footer>
        <div id="toast" class="cp-toast" role="status" aria-live="polite" hidden></div>
    </main>
    <script>window.customerApiBaseUrl = '<%=Constants.BaseApiUrl%>';</script>
    <script src="../../assets/js/studio-storage.js?v=1"></script>
    <script src="../../assets/js/customer/customer-dashboard.js?v=3"></script>
    <script src="../../assets/js/studio-v3/studio-maintenance-v1.js?v=<%=Constants.Version%>"></script>
<script charset="utf-8" src="../../assets/js/components/studio-help.js?v=<%=Constants.Version%>" data-api="<%=Constants.BaseApiUrl%>"></script>
</body>
</html>
