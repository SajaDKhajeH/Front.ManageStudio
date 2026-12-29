<%@ Page Language="C#" AutoEventWireup="true" ResponseEncoding="utf-8" %>
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#f5f7fb" />
    <title>ورود مشتری | <%: string.IsNullOrWhiteSpace(SpecialStudio.StudioName) ? "آتلیه" : SpecialStudio.StudioName %></title>
    <link rel="stylesheet" href="../../assets/css/customer/customer-auth.css?v=<%=Constants.Version%>" />
    <link rel="stylesheet" href="../../assets/css/studio-v3/studio-maintenance.css?v=<%=Constants.Version%>" />
</head>
<body>
    <main class="auth-shell" id="customerAuth">
        <section class="auth-story" aria-label="معرفی پنل مشتری">
            <a class="brand" href="/" aria-label="صفحه اصلی آتلیه">
                <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40"><rect x="4" y="9" width="32" height="24" rx="7"/><circle cx="20" cy="21" r="7"/><path d="M13 9l2-4h10l2 4"/></svg><img data-studio-logo src="<%: SpecialStudio.Logo %>" alt="" hidden /></span>
                <span class="brand-name"><%: string.IsNullOrWhiteSpace(SpecialStudio.StudioName) ? "آتلیه" : SpecialStudio.StudioName %> <small>پنل مشتریان</small></span>
            </a>
            <div class="story-copy">
                <span class="eyebrow"><i></i> فضای اختصاصی شما</span>
                <h1>خاطره‌هایتان،<br /><em>همیشه نزدیک.</em></h1>
                <p>نوبت‌ها، وضعیت پروژه‌ها، فاکتورها و پرداخت‌هایتان را یک‌جا ببینید.</p>
            </div>
            <div class="story-art" aria-hidden="true">
                <div class="art-glow"></div><div class="photo photo-back"></div><div class="photo photo-front"><span class="photo-sun"></span><span class="photo-hill hill-one"></span><span class="photo-hill hill-two"></span></div>
                <span class="spark spark-one">✦</span><span class="spark spark-two">✧</span><span class="art-caption">لحظه‌هایی برای ماندن</span>
            </div>
            <div class="story-foot"><span>خصوصی و امن</span><span class="foot-dot"></span><span>ویژه مشتریان آتلیه</span></div>
        </section>

        <section class="auth-main">
            <div class="auth-card">
                <div class="mobile-brand brand">
                    <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40"><rect x="4" y="9" width="32" height="24" rx="7"/><circle cx="20" cy="21" r="7"/><path d="M13 9l2-4h10l2 4"/></svg><img data-studio-logo src="<%: SpecialStudio.Logo %>" alt="" hidden /></span>
                    <span class="brand-name"><%: string.IsNullOrWhiteSpace(SpecialStudio.StudioName) ? "آتلیه" : SpecialStudio.StudioName %> <small>پنل مشتریان</small></span>
                </div>
                <div class="form-heading">
                    <span class="heading-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/></svg></span>
                    <div><h2 id="formTitle">ورود به پنل مشتری</h2><p id="formHint">شماره موبایلی را که به آتلیه داده‌اید وارد کنید.</p></div>
                </div>

                <form id="mobileForm" novalidate>
                    <label for="mobile">شماره موبایل</label>
                    <div class="input-wrap"><span class="input-icon" dir="ltr" aria-hidden="true">+۹۸</span><input id="mobile" name="mobile" type="tel" inputmode="tel" autocomplete="tel-national" maxlength="15" placeholder="۰۹۱۲۱۲۳۴۵۶۷" required /></div>
                    <div class="captcha-row">
                        <div class="captcha-image-wrap"><img id="captchaImage" alt="تصویر کد امنیتی" /><span id="captchaPlaceholder">در حال دریافت کد امنیتی…</span></div>
                        <button class="icon-button" id="refreshCaptcha" type="button" aria-label="دریافت کپچای تازه" title="کد تازه"><svg viewBox="0 0 24 24"><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2"/></svg></button>
                    </div>
                    <label for="captchaCode">کد امنیتی تصویر را وارد کنید</label>
                    <input class="text-input captcha-input" id="captchaCode" name="captchaCode" type="text" autocomplete="off" inputmode="numeric" maxlength="8" placeholder="کد داخل تصویر" required />
                    <button class="primary-button" id="sendOtp" type="submit"><span>دریافت کد ورود</span><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
                </form>

                <form id="otpForm" class="is-hidden" novalidate>
                    <div class="sent-to"><span class="sent-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6.6 2h10.8A2.6 2.6 0 0 1 20 4.6v14.8a2.6 2.6 0 0 1-2.6 2.6H6.6A2.6 2.6 0 0 1 4 19.4V4.6A2.6 2.6 0 0 1 6.6 2Z"/><path d="M10 18h4"/></svg></span><span>کد پیامک‌شده به <b id="mobilePreview" dir="ltr"></b></span></div>
                    <label for="otpCode">کد تأیید شش‌رقمی</label>
                    <input class="text-input otp-input" id="otpCode" name="otpCode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="ــــــ" required />
                    <button class="primary-button" id="verifyOtp" type="submit"><span>تأیید و ورود</span><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
                    <div class="otp-actions"><span id="countdownText">ارسال دوباره تا <b id="countdown" dir="ltr">02:00</b></span><button id="resendOtp" class="text-button is-hidden" type="button">ارسال دوباره کد</button><button id="changeMobile" class="text-button" type="button">تغییر شماره</button></div>
                </form>
                <div class="notice" id="notice" role="status" aria-live="polite" hidden></div>
                <div class="security-note"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><span>ورود امن با رمز یک‌بارمصرف؛ بدون نیاز به ساخت رمز عبور</span></div>
            </div>
            <footer class="page-foot">با ورود، نوبت‌ها، پروژه‌ها و حساب مالی خود را می‌بینید.</footer>
        </section>
    </main>
    <script>window.customerApiBaseUrl = '<%=Constants.BaseApiUrl%>';</script>
    <script src="../../assets/plugins/global/plugins.bundle.js"></script>
    <script src="../../assets/js/studio-storage.js?v=<%=Constants.Version%>"></script>
    <script src="../../assets/js/public-api.js?v=<%=Constants.Version%>"></script>
    <script src="../../assets/js/customer/customer-brand.js?v=<%=Constants.Version%>"></script>
    <script src="../../assets/js/customer/customer-auth.js?v=<%=Constants.Version%>"></script>
    <script src="../../assets/js/studio-v3/studio-maintenance-v1.js?v=<%=Constants.Version%>"></script>
</body>
</html>
