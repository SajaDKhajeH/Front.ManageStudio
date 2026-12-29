<%@ Page Language="C#" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#f5f7fb" />
    <title>پنل مشتری | <%: string.IsNullOrWhiteSpace(SpecialStudio.StudioName) ? "آتلیه" : SpecialStudio.StudioName %></title>
    <link rel="stylesheet" href="../../assets/css/customer/customer-dashboard.css?v=<%=Constants.Version%>" />
    <link rel="stylesheet" href="../../assets/css/studio-v3/studio-maintenance.css?v=<%=Constants.Version%>" />
    <link rel="stylesheet" href="../../assets/css/studio-v3/studio-theme.css?v=<%=Constants.Version%>" />
    <link rel="stylesheet" href="../../assets/css/components/studio-help.css?v=<%=Constants.Version%>" />
</head>
<body>
    <main id="customerDashboard" class="cp-dashboard">
        <div id="demoBanner" class="cp-demo-banner" hidden>
            <span class="cp-demo-mark">پیش‌نمایش</span>
            <span>این صفحه با داده‌های نمونه نمایش داده می‌شود؛ هیچ اطلاعاتی از سرور خوانده یا ثبت نمی‌شود.</span>
            <a href="CustomerPanel.aspx?demo=0">خروج از پیش‌نمایش</a>
        </div>

        <header class="cp-header">
            <div class="cp-brand">
                <span class="cp-brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40"><rect x="4" y="9" width="32" height="24" rx="7"/><circle cx="20" cy="21" r="7"/><path d="M13 9l2-4h10l2 4"/></svg><img data-studio-logo src="<%: SpecialStudio.Logo %>" alt="" hidden /></span>
                <span class="cp-brand-copy"><%: string.IsNullOrWhiteSpace(SpecialStudio.StudioName) ? "آتلیه" : SpecialStudio.StudioName %><small>پنل مشتریان</small></span>
            </div>
            <button id="logoutButton" class="cp-logout" type="button" data-help-target="cu-logout">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></svg>
                <span>خروج</span>
            </button>
        </header>

        <section class="cp-welcome">
            <div>
                <span class="cp-kicker">سلام و خوش آمدید</span>
                <h1 id="customerName">پنل مشتری</h1>
                <p id="nextAppointment">نوبت‌ها، پروژه‌ها و حساب مالی شما در یک صفحه</p>
            </div>
        </section>

        <div id="dashboardError" class="cp-error" role="alert" hidden><span id="errorMessage"></span><button id="retryButton" type="button">تلاش دوباره</button></div>
        <div id="dashboardLoading" class="cp-loading" role="status"><span class="cp-spinner"></span>در حال دریافت اطلاعات…</div>

        <div id="dashboardBody" hidden>
            <section id="accountCard" class="cp-account" aria-labelledby="accountLabel" data-help-target="cu-account">
                <div>
                    <span id="accountLabel" class="cp-account-label">مانده حساب</span>
                    <b id="accountAmount"></b>
                    <span id="accountHint" class="cp-account-hint"></span>
                </div>
                <button id="payButton" type="button" class="cp-primary-button" data-help-target="cu-pay" hidden>پرداخت آنلاین</button>
            </section>

            <nav class="cp-tabs" aria-label="بخش‌های پنل">
                <a href="#appointmentsSection"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4m8-4v4"/></svg>نوبت‌ها</a>
                <a href="#projectsSection"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>پروژه‌ها</a>
                <a href="#financeSection"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18m-13 5h3"/></svg>مالی</a>
                <a id="galleryTab" href="#gallerySection" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>عکس‌ها</a>
            </nav>

            <section id="appointmentsSection" class="cp-section" aria-labelledby="appointmentsHeading" data-help-target="cu-appointments">
                <h2 id="appointmentsHeading">نوبت‌های شما</h2>
                <div id="appointmentList" class="cp-list"></div>
                <details id="appointmentHistory" class="cp-history" hidden><summary id="appointmentHistoryTitle"></summary><div id="appointmentHistoryList" class="cp-list"></div></details>
            </section>

            <section id="projectsSection" class="cp-section" aria-labelledby="projectHeading" data-help-target="cu-projects">
                <h2 id="projectHeading">پروژه‌های شما</h2>
                <div id="projectList" class="cp-project-list"></div>
            </section>

            <section id="gallerySection" class="cp-section" aria-labelledby="galleryHeading" data-help-target="cu-photos" hidden>
                <h2 id="galleryHeading">عکس‌های پروژه</h2>
                <p id="photosLocked" class="cp-empty" hidden>عکس‌های شما در آتلیه آماده است و بعد از تسویه حساب همین‌جا نمایش داده می‌شود.</p>
                <div id="galleryReview" hidden>
                    <div class="cp-section-heading">
                        <div><b id="gallerySubtitle"></b><p id="galleryCount" role="status"></p></div>
                        <button id="approveRest" type="button" class="cp-secondary-button" hidden></button>
                    </div>
                    <p class="cp-gallery-hint">روی هر عکس بزنید تا بزرگ شود. عکس را تأیید کنید یا بنویسید چه چیزی اصلاح شود، و در پایان «ثبت نظر» را بزنید.</p>
                    <div id="photoGrid" class="cp-photo-grid"></div>
                    <div id="feedbackBar" class="cp-feedback-bar" hidden>
                        <div><b id="selectedCount"></b><span>آتلیه نظر شما را فقط بعد از ثبت می‌بیند.</span></div>
                        <button id="submitFeedback" type="button" class="cp-primary-button">ثبت نظر</button>
                    </div>
                </div>
            </section>

            <section id="financeSection" class="cp-section" aria-labelledby="financeHeading" data-help-target="cu-finance">
                <h2 id="financeHeading">حساب مالی</h2>
                <div class="cp-finance">
                    <div><h3 id="invoiceHeading">فاکتورها</h3><div id="invoiceList" class="cp-list"></div></div>
                    <div><h3 id="paymentHeading">پرداخت‌ها</h3><div id="paymentList" class="cp-list"></div></div>
                </div>
            </section>
        </div>

        <footer class="cp-footer">این اطلاعات فقط با شماره موبایل خودتان قابل مشاهده است. اگر موردی درست نیست، با آتلیه تماس بگیرید.</footer>
        <dialog id="photoViewer" class="cp-viewer" aria-labelledby="viewerCode">
            <div class="cp-viewer-head">
                <span id="viewerCode" class="cp-viewer-code"></span>
                <span id="viewerPosition" class="cp-viewer-position"></span>
                <span id="viewerStatus"></span>
                <button id="viewerClose" type="button" class="cp-viewer-button" aria-label="بستن"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
            </div>
            <div class="cp-viewer-main">
                <button id="viewerPrevious" type="button" class="cp-viewer-button" aria-label="عکس قبلی"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
                <div id="viewerStage" class="cp-viewer-stage"></div>
                <button id="viewerNext" type="button" class="cp-viewer-button" aria-label="عکس بعدی"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
            </div>
            <div class="cp-viewer-foot">
                <div class="cp-photo-actions">
                    <button id="viewerApprove" type="button" class="cp-photo-action approve">تأیید</button>
                    <button id="viewerRevise" type="button" class="cp-photo-action revise">درخواست اصلاح</button>
                </div>
                <div id="viewerNoteBox" class="cp-viewer-note" hidden>
                    <label for="viewerNote">چه چیزی اصلاح شود؟</label>
                    <textarea id="viewerNote" rows="2" maxlength="500" placeholder="مثلاً نور صورت کمی بیشتر شود"></textarea>
                    <p id="viewerNoteError" class="cp-viewer-error" role="alert" hidden>برای درخواست اصلاح بنویسید چه چیزی تغییر کند.</p>
                    <button id="viewerNoteSave" type="button" class="cp-primary-button">ذخیره توضیح</button>
                </div>
            </div>
        </dialog>
        <div id="toast" class="cp-toast" role="status" aria-live="polite" hidden></div>
    </main>
    <script>window.customerApiBaseUrl = '<%=Constants.BaseApiUrl%>';</script>
    <script src="../../assets/js/studio-storage.js?v=<%=Constants.Version%>"></script>
    <script src="../../assets/js/safe-redirect.js?v=<%=Constants.Version%>"></script>
    <script src="../../assets/js/cdn.jsdelivr.net/npm/jalaali-js/dist/jalaali.min.js"></script>
    <script src="../../assets/js/customer/customer-brand.js?v=<%=Constants.Version%>"></script>
    <script src="../../assets/js/customer/customer-dashboard.js?v=<%=Constants.Version%>"></script>
    <script src="../../assets/js/studio-v3/studio-maintenance-v1.js?v=<%=Constants.Version%>"></script>
    <script charset="utf-8" src="../../assets/js/components/studio-help.js?v=<%=Constants.Version%>" data-api="<%=Constants.BaseApiUrl%>"></script>
</body>
</html>
