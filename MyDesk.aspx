<%@ Page Language="C#" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<!DOCTYPE html>
<html lang="fa" dir="rtl" data-theme="light">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>میز کار من</title>
    <link rel="shortcut icon" href="assets/media/logos/favicon.ico" />
    <%-- Standalone on purpose: MasPage.Master calls settings, menus and notifications a photographer may not read. --%>
    <script>
        (function () {
            try { if (localStorage.getItem('studio-theme') === 'dark') document.documentElement.setAttribute('data-theme', 'dark'); } catch (e) { }
        })();
    </script>
    <link rel="stylesheet" href="assets/css/studio-v3/studio-theme.css?v=<%=Constants.Version%>" />
    <link rel="stylesheet" href="assets/css/studio-v3/two-factor-v3.css?v=<%=Constants.Version%>" />
    <link rel="stylesheet" href="assets/css/studio-v3/auth-password-v3.css?v=<%=Constants.Version%>" />
    <link rel="stylesheet" href="assets/css/studio-v3/demo-mode-v1.css?v=<%=Constants.Version%>" />
    <link rel="stylesheet" href="assets/css/studio-v3/studio-maintenance.css?v=<%=Constants.Version%>" />
    <link rel="stylesheet" href="assets/css/studio-v3/my-desk-v1.css?v=<%=Constants.Version%>" />
</head>
<body class="md-body">
    <div id="myDeskApp" class="md-page" hidden>
        <header class="md-top">
            <div class="md-brand">
                <span class="md-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13.5" r="3.5"/></svg></span>
                <div><h1>میز کار من</h1><p><span id="mdStudio"></span><span id="mdPerson"></span></p></div>
            </div>
            <nav class="md-top-actions" aria-label="حساب کاربری">
                <a class="md-btn" href="#mdAccount">حساب من</a>
                <button type="button" class="md-btn" id="mdSignOut">خروج</button>
            </nav>
        </header>

        <main>
            <p class="md-intro">برنامهٔ هفتهٔ شما، شامل کارهای عکاسی و فیلمبرداری و شیفت‌های سالن، اینجاست. پیگیری‌هایی که به شما سپرده شده پایین صفحه است. برای جزئیات هر پیگیری با دفتر هماهنگ کنید؛ پس از انجام، نتیجه را بنویسید و «انجام شد» را بزنید.</p>
            <%-- Help is closed to these roles, so the page carries its own short tutorial. --%>
            <details class="md-guide">
                <summary>راهنمای این صفحه</summary>
                <ul>
                    <li><strong>برنامهٔ هفته:</strong> از شنبه تا جمعه است. با «هفتهٔ قبل» و «هفتهٔ بعد» جابه‌جا شوید.</li>
                    <li><strong>کارت عکاسی یا فیلمبرداری:</strong> کاری که شما در تیم آن هستید، با ساعت، نام خانواده، نوع پروژه و محل.</li>
                    <li><strong>کارت شیفت سالن:</strong> شیفتی که دفتر برای شما گذاشته است. نوبت‌های همان سالن در ساعت شیفت، زیر آن می‌آیند؛ نوبت کنسل‌شده نمایش داده نمی‌شود.</li>
                    <li><strong>پیگیری‌ها:</strong> «ثبت نتیجه» را بزنید، نتیجه را بنویسید و «انجام شد» را بزنید تا پرونده به دفتر برگردد.</li>
                    <li><strong>حساب من:</strong> رمز عبور و ورود دومرحله‌ای را پایین صفحه تنظیم کنید.</li>
                    <li>مبلغ‌ها و شمارهٔ تماس خانواده در این صفحه نمایش داده نمی‌شوند. برای جزئیات بیشتر با دفتر هماهنگ کنید.</li>
                </ul>
            </details>

            <section class="md-card" aria-labelledby="mdWeekTitle">
                <div class="md-card-head">
                    <div><h2 id="mdWeekTitle">برنامهٔ هفته</h2><p id="mdWeekRange" aria-live="polite"></p></div>
                    <div class="md-week-nav">
                        <button type="button" class="md-btn" id="mdPrev">هفتهٔ قبل</button>
                        <button type="button" class="md-btn" id="mdToday">این هفته</button>
                        <button type="button" class="md-btn" id="mdNext">هفتهٔ بعد</button>
                    </div>
                </div>
                <div id="mdWeekState" class="md-state" role="status"></div>
                <ol id="mdWeek" class="md-week" hidden></ol>
            </section>

            <section class="md-card" aria-labelledby="mdFollowTitle">
                <div class="md-card-head"><div><h2 id="mdFollowTitle">پیگیری‌های من</h2><p>پرونده‌هایی که اکنون منتظر شما هستند.</p></div></div>
                <div id="mdFollowState" class="md-state" role="status"></div>
                <div id="mdFollow" class="md-follow" hidden></div>
            </section>

            <div id="mdAccount" class="md-account">
                <section class="tf-card" id="mdPassword"><h2>تغییر رمز عبور</h2><div data-md-password></div></section>
                <section class="tf-card" id="accountSecurity" hidden><h2>ورود دومرحله‌ای</h2><div class="tf-body" data-tf-body></div></section>
            </div>
        </main>
    </div>
    <div id="mdToast" class="md-toast" role="status" aria-live="polite" hidden></div>

    <script>var baseUrl = '<%=Constants.BaseApiUrl%>';</script>
    <script src="assets/plugins/global/plugins.bundle.js"></script>
    <script src="assets/js/studio-storage.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/auth-session-v3.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/auth-landing-v3.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/two-factor-ui-v3.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/auth-password-v3.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/my-desk-v1.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/account-security-v3.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/impersonation-v3.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/demo-mode-v1.js?v=<%=Constants.Version%>" data-auto></script>
    <script src="assets/js/studio-v3/studio-maintenance-v1.js?v=<%=Constants.Version%>"></script>
</body>
</html>
