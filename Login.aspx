<%@ Page Language="C#" AutoEventWireup="true" %>

<!DOCTYPE html>

<html lang="fa" dir="rtl">
<head>
    <base href="../../../" />
    <title>مدیریت آتلیه</title>
    <meta name="description" content="" />
    <meta name="keywords" content="آتلیه" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta charset="utf-8" />
    <link rel="shortcut icon" href="<%Response.Write(SpecialStudio.Logo); %>" />
    <!--begin::Fonts-->
    <%--<link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Poppins:300,400,500,600,700" />--%>
    <!--end::Fonts-->
    <!--begin::Global Stylesheets Bundle(used by all pages)-->
    <link href="assets/plugins/global/plugins.bundle.rtl.css" rel="stylesheet" type="text/css" />
    <link href="assets/css/style.bundle.rtl.css" rel="stylesheet" type="text/css" />
    <link href="assets/css/studio-v3/studio-theme.css?v=<%=Constants.Version%>" rel="stylesheet" type="text/css" />
    <link href="assets/css/login-modern.css?v=<%=Constants.Version%>" rel="stylesheet" type="text/css" />
    <link href="assets/css/studio-v3/two-factor-v3.css?v=<%=Constants.Version%>" rel="stylesheet" type="text/css" />
    <link href="assets/css/studio-v3/auth-password-v3.css?v=<%=Constants.Version%>" rel="stylesheet" type="text/css" />
    <link href="assets/css/studio-v3/account-ui-v3.css?v=<%=Constants.Version%>" rel="stylesheet" type="text/css" />
    <link href="assets/css/studio-v3/demo-mode-v1.css?v=<%=Constants.Version%>" rel="stylesheet" type="text/css" />
    <style>
        @font-face {
            font-family: 'ISW_Login';
            src: url('assets/Fonts/IRANSANSWEB.TTF');
        }

        body {
            font-family: 'ISW_Login', Tahoma, sans-serif;
            background-color: #f5f5f5;
            direction: rtl;
            margin: 50px;
        }
    </style>
    <!--end::Global Stylesheets Bundle-->
    <style>
        .spinner {
            position: absolute;
            width: 20px;
            height: 20px;
            border: 3px solid white;
            border-radius: 50%;
            border-top-color: transparent;
            border-right-color: transparent;
            animation: spin 1s linear infinite;
            visibility: hidden;
            opacity: 0;
            transition: opacity 0.3s ease-in-out;
        }

        @keyframes spin {
            from {
                transform: rotate(0deg);
            }

            to {
                transform: rotate(360deg);
            }
        }
    </style>
    <link rel="stylesheet" href="./assets/css/studio-v3/studio-maintenance.css?v=<%=Constants.Version%>" />
</head>
<body id="kt_body" class="bg-body">
    <div class="auth-page">
        <main class="auth-layout">
            <!-- Studio logo / studio name are still populated by existing getStudioName(). -->
            <section class="auth-brand" aria-label="اطلاعات آتلیه">
                <div class="auth-brand-main">
                    <span class="brand-kicker"><span class="brand-kicker-dot"></span> فضای کاری پرسنل آتلیه</span>
                    <div class="brand-logo-box"><img id="logo" alt="لوگوی آتلیه" /></div>
                    <h1 class="auth-brand-title">به سامانه مدیریت آتلیه خوش آمدید</h1>
                    <h2 id="studioName"></h2>
                    <p class="auth-brand-intro">تمام ابزارهای موردنیاز پرسنل، مدیریت کارها و دسترسی به پنل اختصاصی شما در یک محیط ساده و یکپارچه.</p>
                </div>
                <div class="auth-brand-foot">
                    <div class="brand-footer-line"></div>
                    ورود امن و دسترسی متناسب با نقش کاربری شما
                </div>
            </section>
            <section class="auth-form-side" aria-label="ورود کاربران">
                <div class="auth-form-head">
                    <span class="auth-form-tag">حساب کاربری پرسنل</span>
                    <h2 class="auth-form-title">ورود به سامانه</h2>
                    <p class="auth-form-desc">برای ادامه، نام کاربری و رمز عبور خود را وارد کنید.</p>
                </div>

                <!-- Existing login IDs and LoginToPortal() are deliberately unchanged. -->
                <div id="staff-login" class="user-login">
                    <div id="login-error" class="auth-error" role="alert" hidden></div>
                    <div class="auth-field">
                        <label for="username" class="form-label fs-6 fw-bolder text-dark">نام کاربری</label>
                        <div class="auth-input-wrap">
                            <svg class="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="8" r="3.5"></circle><path d="M5 20c0-4.2 2.6-6.5 7-6.5s7 2.3 7 6.5"></path></svg>
                            <input class="form-control form-control-lg form-control-solid auth-input" type="text" id="username" autocomplete="username" placeholder="نام کاربری خود را وارد کنید" />
                        </div>
                    </div>
                    <div class="auth-field">
                        <label for="password" class="form-label fw-bolder text-dark fs-6 mb-0">رمز عبور</label>
                        <div class="auth-input-wrap">
                            <svg class="auth-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="5.5" y="10" width="13" height="11" rx="2.2"></rect><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3"></path></svg>
                            <input class="form-control form-control-lg form-control-solid auth-input" type="password" id="password" autocomplete="current-password" placeholder="رمز عبور خود را وارد کنید" />
                            <button type="button" id="password-visibility" class="auth-eye" aria-label="نمایش رمز عبور" aria-pressed="false" title="نمایش/پنهان کردن رمز عبور">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2.4 12s3.6-6.5 9.6-6.5 9.6 6.5 9.6 6.5-3.6 6.5-9.6 6.5S2.4 12 2.4 12Z"></path><circle cx="12" cy="12" r="2.6"></circle></svg>
                            </button>
                        </div>
                        <div id="caps-hint" class="auth-caps" role="status" hidden>کلید Caps Lock روشن است.</div>
                    </div>
                    <div class="auth-field" id="login-captcha" hidden>
                        <label for="captcha-code" class="form-label fs-6 fw-bolder text-dark">کد امنیتی</label>
                        <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
                            <img id="captcha-image" alt="تصویر کد امنیتی" style="max-width:100%;border-radius:8px" />
                            <button type="button" id="captcha-refresh" class="auth-forgot-link">کد جدید</button>
                        </div>
                        <input class="form-control form-control-lg form-control-solid" type="text" id="captcha-code" inputmode="numeric" autocomplete="off" maxlength="6" dir="ltr" placeholder="کد داخل تصویر را وارد کنید" />
                    </div>
                    <!-- Platform account with an authenticator app. -->
                    <div class="auth-field" id="login-platform-code" hidden>
                        <label for="platform-code" class="form-label fs-6 fw-bolder text-dark">کد برنامه تأیید هویت</label>
                        <input class="form-control form-control-lg form-control-solid" type="text" id="platform-code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" dir="ltr" placeholder="کد ۶ رقمی" />
                    </div>
                    <!-- Shown only while the API keeps server-side sessions (Session/Options). -->
                    <div class="form-check mb-3" id="login-remember" hidden>
                        <input class="form-check-input" type="checkbox" id="remember-me" />
                        <label class="form-check-label" for="remember-me">مرا به خاطر بسپار (روی کامپیوتر مشترک فعال نکنید)</label>
                    </div>
                    <div class="auth-forgot-row">
                        <button type="button" class="auth-forgot-link" data-bs-toggle="modal" data-bs-target="#forgotPasswordModal">رمز عبورم را فراموش کرده‌ام</button>
                    </div>
                    <button type="button" id="btn_Login" onclick="LoginToPortal()" class="btn btn-lg btn-primary w-100">
                        <span class="button-text">ورود به پنل</span>
                        <span class="spinner" id="spinner"></span>
                    </button>
                    <div class="auth-help"><span class="auth-help-symbol">i</span><span>اگر چند نقش کاربری دارید، بعد از ورود می‌توانید نقش موردنظر را انتخاب کنید.</span></div>
                </div>
                <!-- Two-factor step (auth-two-factor-v3.js); replaces the form above while a code is asked for. -->
                <div id="two-factor-step" class="tf-panel" hidden></div>
                <!-- A password someone else chose is replaced here before sign-in continues (auth-password-v3.js). -->
                <div id="new-password-step" class="tf-panel" hidden></div>
                <!-- Role choice inside the card (accountUi); the modal below serves while it is off. -->
                <div id="role-step" class="tf-panel" hidden></div>
                <div class="auth-enamad"><%Response.Write(SpecialStudio.Enamad.HTML); %></div>
                <div class="auth-footer">سامانه مدیریت آتلیه | ویژه پرسنل مجموعه</div>
            </section>
        </main>
    </div>

    <div class="modal fade" id="roleSelectorModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-sm modal-dialog-scrollable">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">نقش های کاربر</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button>
                </div>
                <div class="modal-body">

                    <div class="card shadow-lg border-0 rounded-lg">
                        <div class="card-header bg-success text-white text-center py-3">
                            <h5 class="mb-0">نقش مورد نظر را انتخاب نمایید</h5>
                        </div>
                        <div class="card-body" id="table-roles">
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" data-bs-dismiss="modal">انصراف</button>
                </div>
            </div>
        </div>
    </div>

    <!-- Staff password recovery: /Authentication/SendResetPasswordOTP → /Authentication/ResetPasswordByOTP (forgot-password.config.js) -->
    <div class="modal fade" id="forgotPasswordModal" tabindex="-1" aria-labelledby="forgotPasswordTitle" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title" id="forgotPasswordTitle">بازیابی رمز عبور</h3>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button>
                </div>
                <div class="modal-body">
                    <!-- Shown only while the API lets the person choose the new password (Session/Options). -->
                    <ol class="ap-steps" id="recovery-steps" hidden>
                        <li data-step="mobile">۱. شماره موبایل</li>
                        <li data-step="otp">۲. کد تأیید</li>
                        <li data-step="password">۳. رمز جدید</li>
                    </ol>
                    <div id="recovery-step-mobile" class="recovery-step is-active">
                        <div class="recovery-icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5.5" width="18" height="13" rx="2.5"></rect><path d="m4 7 8 6 8-6"></path></svg></div>
                        <p class="recovery-description">شماره موبایل ثبت‌شده خود در سامانه را وارد کنید. اگر شماره شما ثبت شده باشد، کد تأیید پیامک می‌شود.</p>
                        <label class="recovery-label" for="recovery-mobile">شماره موبایل</label>
                        <input id="recovery-mobile" class="form-control recovery-input" type="tel" inputmode="tel" maxlength="13" autocomplete="tel" dir="ltr" placeholder="09123456789" />
                        <div class="recovery-actions">
                            <button type="button" id="recovery-send-code" class="btn btn-primary">ارسال کد تأیید</button>
                        </div>
                    </div>
                    <div id="recovery-step-otp" class="recovery-step">
                        <div class="recovery-icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z"></path><path d="m9 12 2 2 4-4"></path></svg></div>
                        <p class="recovery-description">کد پیامک‌شده به <span id="recovery-phone-display" class="recovery-phone-hint"></span> را وارد کنید. <span id="recovery-temporary-hint">پس از تأیید، رمز <strong>موقت</strong> برایتان پیامک می‌شود.</span></p>
                        <label class="recovery-label" for="recovery-code">کد تأیید</label>
                        <input id="recovery-code" class="form-control recovery-input" type="text" maxlength="8" inputmode="numeric" dir="ltr" autocomplete="one-time-code" placeholder="کد تأیید" />
                        <div class="recovery-actions">
                            <button type="button" id="recovery-confirm-code" class="btn btn-primary">تأیید و ارسال رمز موقت</button>
                            <button type="button" id="recovery-resend-code" class="btn btn-light-primary">ارسال مجدد کد</button>
                            <button type="button" id="recovery-edit-mobile" class="btn btn-light">ویرایش شماره</button>
                        </div>
                        <div id="recovery-timer" class="recovery-countdown mt-3" aria-live="polite"></div>
                        <div class="recovery-countdown recovery-lifetime" aria-live="off"></div>
                    </div>
                    <div id="recovery-step-password" class="recovery-step">
                        <p class="recovery-description">رمز عبور جدید خود را انتخاب کنید.</p>
                        <label class="recovery-label" for="recovery-password">رمز عبور جدید</label>
                        <input id="recovery-password" class="form-control recovery-input mb-3" type="password" maxlength="64" autocomplete="new-password" />
                        <label class="recovery-label" for="recovery-password-confirm">تکرار رمز عبور جدید</label>
                        <input id="recovery-password-confirm" class="form-control recovery-input mb-3" type="password" maxlength="64" autocomplete="new-password" />
                        <ul class="ap-rules" id="recovery-rules"></ul>
                        <div class="recovery-actions">
                            <button type="button" id="recovery-save-password" class="btn btn-primary">ذخیرهٔ رمز جدید</button>
                            <button type="button" id="recovery-edit-code" class="btn btn-light">بازگشت به کد</button>
                        </div>
                        <div class="recovery-countdown recovery-lifetime mt-3" aria-live="off"></div>
                    </div>
                    <div id="recovery-step-done" class="recovery-step">
                        <div class="recovery-success" id="recovery-success">درخواست بازیابی تأیید شد. رمز موقت برای شماره <span id="recovery-done-phone" class="recovery-phone-hint"></span> پیامک شد. پس از ورود، رمز خود را تغییر دهید.</div>
                    </div>
                    <div class="recovery-status" id="recovery-temporary-note">برای امنیت حساب، رمز فعلی قابل نمایش یا ارسال نیست؛ پس از تأیید کد، سامانه باید رمز موقت جدید صادر کند.</div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light" data-bs-dismiss="modal">بستن</button>
                </div>
            </div>
        </div>
    </div>

    <script>var hostUrl = "assets/";</script>
    <script src="assets/plugins/global/plugins.bundle.js"></script>
    <script src="assets/js/studio-storage.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/demo-mode-v1.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/auth-session-v3.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/two-factor-ui-v3.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/auth-two-factor-v3.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/auth-password-v3.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/studio-v3/auth-landing-v3.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/scripts.bundle.js"></script>
    <script src="./assets/js/studio-v3/studio-maintenance-v1.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/custom/authentication/forgot-password.config.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/custom/authentication/forgot-password.js?v=<%=Constants.Version%>"></script>
</body>
</html>
<script type="text/javascript">
    let baseUrl = '<%=Constants.BaseApiUrl%>';
    toastr.options.escapeHtml = true;

    // Session/Options `accountUi`: inline errors, Caps Lock hint, role cards, no fixed delay. Off until the API says so.
    let accountUi = false;
    // Opened over a page whose session ended (account-ui-v3.js): sign in, then stay here.
    const query = new URLSearchParams(location.search);
    const reauth = query.get('reauth') === '1';
    if (reauth) document.body.classList.add('auth-reauth', 'ux');

    // A message about the sign-in form: next to it when it is on screen, otherwise a toast.
    function signInProblem(message, title, kind) {
        if ((accountUi || reauth) && !document.getElementById('staff-login').hidden) {
            $('#login-error').text(message).prop('hidden', false);
        } else {
            toastr[kind || 'error'](message, title);
        }
    }

    function LoginToPortal() {
        var username = $("#username").val();
        var password = $("#password").val();
        $('#login-error').prop('hidden', true);
        if (!username) {
            signInProblem('لطفاً نام کاربری را وارد نمایید', 'نام کاربری', 'warning');
        }
        else if (!password) {
            signInProblem('لطفاً کلمه عبور را وارد نمایید', 'کلمه عبور', 'warning');
        } else if (captchaNeeded && !$('#captcha-code').val().trim()) {
            signInProblem('لطفاً کد امنیتی را وارد نمایید', 'کد امنیتی', 'warning');
        } else {
            loginStaffAsync(username, password);
        }
    };
    async function loginStaffAsync(username, password) {

        const loginButton = document.getElementById('btn_Login');
        const buttonText = document.querySelector('.button-text');
        const spinner = document.getElementById('spinner');
        // Disable button to prevent re-click
        loginButton.disabled = true;

        // Start loading animation
        buttonText.style.opacity = '0'; // Hide text
        spinner.style.visibility = 'visible';
        spinner.style.opacity = '1';

        let data =
        {
            username: username,
            password: password,
            selectedRole: selectedRole,
            rememberMe: $('#remember-me').prop('checked'),
            // This page can ask for a code; an API without two-factor ignores both fields.
            twoFactor: true,
            // Likewise for the new-password step.
            passwordChange: true,
            deviceToken: StudioTwoFactorLogin.deviceToken(username)
        };
        if (captchaNeeded) {
            data.captchaId = captchaId;
            data.captchaCode = $('#captcha-code').val().trim();
        }
        if (!$('#login-platform-code').prop('hidden')) {
            data.platformCode = $('#platform-code').val().trim();
        }
        await callLoginStaffAsync(data);
        setTimeout(function () {
            // Revert button state after some delay (fake response time)
            loginButton.disabled = false;
            buttonText.style.opacity = '1'; // Show text again
            spinner.style.visibility = 'hidden';
            spinner.style.opacity = '0';
        }, accountUi || reauth ? 0 : 2002);
    }
    let jwtToken = '';
    let fullName = '';
    let sessionTokens = null; // { refreshToken, refreshExpiresInSeconds } when the API keeps sessions
    function takeSignIn(data) {
        jwtToken = data.token;
        fullName = data.fullName;
        sessionTokens = data.refreshToken
            ? { refreshToken: data.refreshToken, refreshExpiresInSeconds: data.refreshExpiresInSeconds }
            : null;
    }
    function showSignInError(err) {
        const json = err.responseJSON;
        if (json && json.success === false && json.message) signInProblem(json.message);
        else ajaxCallErrorLog(err);
    }
    // Multi-role with a login ticket: the role is chosen without sending the password again.
    function selectRole(ticket, role) {
        $.ajax({
            type: 'POST',
            url: baseUrl + '/Authentication/SelectRole',
            data: JSON.stringify({ loginTicket: ticket, role: role }),
            contentType: 'application/json; charset=utf-8',
            success: function (res) {
                if (!res.success) {
                    closeRoleStep();
                    signInProblem(res.message);
                    return;
                }
                takeSignIn(res.data);
                redirectPageByRole(role);
            },
            error: showSignInError
        });
    }
    // What a finished sign-in returns: a token, or the roles to choose from (with a ticket).
    function continueSignIn(data) {
        takeSignIn(data);
        const ticket = data.loginTicket;
        const roles = data.roles;
        if (roles.length === 0) {
            signInProblem('هیچ نقشی برای شما در سیستم تعریف نشده', 'نقش کاربر', 'warning');
            return;
        }
        if (roles.length === 1) {
            redirectPageByRole(roles[0].name);
            return;
        }
        const choose = function (role) {
            if (ticket) selectRole(ticket, role);
            else redirectPageByRole(role);
        };
        // Signing in again keeps the role of the page underneath.
        const previous = reauth && roles.find(x => x.name === query.get('role'));
        if (previous) {
            choose(previous.name);
            return;
        }
        if (accountUi || reauth) {
            showRoleStep(roles, choose);
            return;
        }
        const rolesBox = $('#table-roles').empty();
        roles.forEach(x => {
            $('<button type="button" class="btn btn-secondary" style="margin:10px"></button>')
                .text(x.title)
                .on('click', function () {
                    $('#roleSelectorModal').modal('hide');
                    choose(x.name);
                })
                .appendTo(rolesBox);
        });
        $('#roleSelectorModal').modal('show');
    }
    const roleIcons = {
        Admin: 'M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Zm-3 9 2 2 4-4',
        Secretary: 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4',
        Photographer: 'M4 8h4l2-3h4l2 3h4v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',
        Designer: 'M4 20l4-1L19 8l-3-3L5 16l-1 4Zm10-13 3 3',
        Editor: 'M3 6h13v12H3zM16 10l5-3v10l-5-3',
        other: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM5 21c0-4 2.6-6.5 7-6.5s7 2.5 7 6.5'
    };
    function roleIcon(name) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        const path = document.createElementNS(svg.namespaceURI, 'path');
        const attributes = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.7', 'aria-hidden': 'true' };
        Object.keys(attributes).forEach(k => svg.setAttribute(k, attributes[k]));
        path.setAttribute('d', roleIcons[name] || roleIcons.other);
        svg.append(path);
        return svg;
    }
    function showRoleStep(roles, choose) {
        const panel = document.getElementById('role-step');
        const ui = StudioTwoFactorUi;
        const cards = ui.el('div', 'acu-roles');
        roles.forEach(x => {
            const card = ui.el('button', 'acu-role');
            card.type = 'button';
            card.append(roleIcon(x.name), ui.el('span', '', x.title));
            card.addEventListener('click', function () {
                cards.querySelectorAll('button').forEach(b => b.disabled = true);
                choose(x.name);
            });
            cards.append(card);
        });
        panel.replaceChildren(ui.el('h3', 'tf-title', 'نقش خود را انتخاب کنید'), cards,
            ui.button('بازگشت به ورود', 'tf-link', function () {
                closeRoleStep();
                $('#password').val('').trigger('focus');
            }));
        $('#staff-login').prop('hidden', true);
        panel.hidden = false;
        cards.querySelector('button').focus();
    }
    function closeRoleStep() {
        const panel = document.getElementById('role-step');
        if (panel.hidden) return;
        panel.hidden = true;
        panel.replaceChildren();
        $('#staff-login').prop('hidden', false);
    }
    async function callLoginStaffAsync(data) {
        jwtToken = '';
        fullName = '';
        sessionTokens = null;
        return new Promise((resolve, reject) => {
            $.ajax({
                type: "POST",
                url: baseUrl + "/Authentication/Login",
                data: JSON.stringify(data),
                contentType: "application/json; charset=utf-8",
                dataType: "json",
                success: function (res) {
                    if (res.data && res.data.platformCodeRequired) {
                        $('#login-platform-code').prop('hidden', false);
                        $('#platform-code').val('').trigger('focus');
                        if (!res.success) {
                            signInProblem(res.message);
                            updateCaptcha(res);
                        }
                        resolve(res);
                        return;
                    }
                    if (res.success && res.data.passwordChangeRequired) {
                        StudioPasswordStep.start({
                            form: document.getElementById('staff-login'),
                            panel: document.getElementById('new-password-step'),
                            username: data.username,
                            submit: function (newPassword) {
                                return callLoginStaffAsync(Object.assign({}, data, { newPassword: newPassword }));
                            }
                        });
                    } else if (res.success) {
                        if (data.newPassword) {
                            // A multi-role sign-in without a ticket sends the password box again.
                            StudioPasswordStep.done();
                            $('#password').val(data.newPassword);
                            toastr.success('رمز عبور جدید ذخیره شد');
                        }
                        if (res.data.twoFactorRequired) {
                            StudioTwoFactorLogin.start({
                                form: document.getElementById('staff-login'),
                                panel: document.getElementById('two-factor-step'),
                                username: data.username,
                                login: res.data,
                                onSignedIn: continueSignIn
                            });
                        } else if (res.data.twoFactorGraceDaysLeft && enrollReminder !== data.username) {
                            // Once per page: a multi-role sign-in without a ticket calls Login again.
                            enrollReminder = data.username;
                            showEnrollReminder(res.data.twoFactorGraceDaysLeft, function () { continueSignIn(res.data); });
                        } else {
                            continueSignIn(res.data);
                        }
                    } else {
                        signInProblem(res.message);
                        updateCaptcha(res);
                    }
                    resolve(res);
                },
                error: function (err) {
                    // Login failures may arrive as 401/403 with the Result envelope body.
                    const json = err.responseJSON;
                    if (json && json.success === false && json.message) {
                        if (json.data && json.data.platformCodeRequired) $('#platform-code').val('');
                        signInProblem(json.message);
                        updateCaptcha(json);
                        resolve(json);
                        return;
                    }
                    ajaxCallErrorLog(err);
                    resolve(err.responseText);
                }
            });
        });
    }
    // An Admin still inside the grace period: tell them, then take them to «امنیت حساب» (redirectPageByRole).
    let enrollReminder = null; // the user name it was shown to
    function showEnrollReminder(daysLeft, next) {
        if (!window.Swal) {
            next();
            return;
        }
        Swal.fire({
            icon: 'warning',
            title: 'ورود دومرحله‌ای',
            text: 'برای حساب مدیر الزامی می‌شود. ' + daysLeft.toLocaleString('fa-IR') +
                ' روز فرصت دارید آن را از «میز کار من» راه‌اندازی کنید.',
            // Signing in again over a page stays there, so nothing is promised or timed.
            confirmButtonText: reauth ? 'متوجه شدم' : 'راه‌اندازی ورود دومرحله‌ای',
            timer: reauth ? undefined : 8000,
            timerProgressBar: !reauth,
            didOpen: function (popup) {
                // Reading takes as long as it takes: the countdown waits while the pointer is on the card.
                popup.addEventListener('mouseenter', Swal.stopTimer);
                popup.addEventListener('mouseleave', Swal.resumeTimer);
            }
        }).then(next);
    }
    // The API asks for a captcha after several wrong passwords for a user name. A captcha works once.
    let captchaNeeded = false;
    let captchaId = null;
    function updateCaptcha(res) {
        captchaNeeded = captchaNeeded || !!(res.data && res.data.captchaRequired);
        if (captchaNeeded) {
            loadCaptcha();
        }
    }
    function loadCaptcha() {
        captchaId = null;
        $('#captcha-code').val('');
        $('#captcha-image').removeAttr('src');
        $('#login-captcha').prop('hidden', false);
        $.ajax({
            type: 'POST',
            url: baseUrl + '/Authentication/GenerateCaptcha',
            success: function (res) {
                if (!res.success) {
                    toastr.error(res.message);
                    return;
                }
                captchaId = res.data.captchaId;
                $('#captcha-image').attr('src', res.data.captchaImage);
            },
            error: ajaxCallErrorLog
        });
    }
    $('#captcha-refresh').on('click', loadCaptcha);
    $('#platform-code').on('keydown', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (!document.getElementById('btn_Login').disabled) LoginToPortal();
        }
    });
    $('#captcha-code').on('keydown', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (!document.getElementById('btn_Login').disabled) LoginToPortal();
        }
    });
    function ajaxCallErrorLog(err) {
        const json = err.responseJSON;
        const message = json && (json.message || (json.errors && Object.values(json.errors).flat().join('\n')) || json.title);
        signInProblem(message || 'خطایی در ارسال درخواست رخ داده. لحظاتی دیگر تلاش کنید');
    }
    let selectedRole = '';
    function redirectPageByRole(role, saveJwt = true) {
        if (!jwtToken) {
            selectedRole = role;
            LoginToPortal();
            return;
        }

        if (saveJwt) {
            // Settings of before this sign-in (the money unit among them) are read again.
            removeLocalStorage('setting');
            if (role === 'SystemAdmin') {
                saveLocalStorage('login-admin', JSON.stringify({
                    token: jwtToken,
                    role: role,
                    fullName: fullName
                }), 90000);
            } else if (sessionTokens) {
                StudioAuth.save({
                    token: jwtToken,
                    role: role,
                    fullName: fullName,
                    refreshToken: sessionTokens.refreshToken,
                    refreshExpiresInSeconds: sessionTokens.refreshExpiresInSeconds
                });
            } else {
                saveLocalStorage('login', JSON.stringify({
                    token: jwtToken,
                    role: role,
                    fullName: fullName
                }), 90000);
            }

        }


        if (reauth) {
            // The page underneath notices the new sign-in and closes this frame.
            $('#staff-login, #role-step, #two-factor-step, #new-password-step').prop('hidden', true);
            $('.auth-form-side').append($('<p class="acu-success" role="status"></p>')
                .text('وارد شدید. به صفحهٔ قبلی برگردید.'));
            return;
        }
        if (enrollReminder !== null && enrollReminder === $('#username').val() && role !== 'SystemAdmin') {
            // Read once by account-2fa-coach-v3.js; the hash opens the «امنیت حساب» tab.
            try { sessionStorage.setItem('studio-2fa-enroll', '1'); sessionStorage.setItem('studio-2fa-no-release-modal', '1'); } catch (e) { /* storage unavailable */ }
            location.href = 'PersonnelProfile.aspx#security';
            return;
        }
        StudioLanding.afterSignIn(role, jwtToken, baseUrl, function (page) { location.href = page; });
    }
    function isStaffTeam(role) {
        return (role == 'Admin' || role == "Secretary");
    }
    function getStudioName() {
        let hostName = window.location.hostname;

        if (hostName.startsWith("www."))
            hostName = hostName.replace("www.", "");

        $('#logo').attr('src', `Files/${hostName}/Logo/logo.png`);
        let name = getLocalStorage('studioName');
        if (!name) {
            ajaxGet('/Setting/StudioName', function (res) {
                name = res;
                saveLocalStorage('studioName', name, 1);
                $('#studioName').text(name);
            });
            return;
        }
        $('#studioName').text(name);

    }
    function ajaxGet(route, success, error) {
        $.ajax({
            type: 'GET',
            url: baseUrl + route,
            success: success,
            error: function (err) {
                ajaxCallErrorLog(err);
            }
        });
    }
    $(document).ready(function () {
        getStudioName();
        $("#username").val("");
        $("#password").val("");


        const supportCode = /^#impersonate=([\w-]+)$/.exec(location.hash);
        if (supportCode) {
            // Out of the address bar and history before anything else.
            history.replaceState(null, '', location.pathname + location.search);
            startSupportSession(supportCode[1]);
        } else if (!reauth) loginIfSessionNotExpired();

        // Silent: an API without sessions (or without this route) simply shows no checkbox.
        $.getJSON(baseUrl + '/Session/Options').done(function (res) {
            $('#login-remember').prop('hidden', !(res && res.enabled));
            StudioPasswordRecovery.setChoosesPassword(!!(res && res.passwordRecovery));
            accountUi = !!(res && res.accountUi);
            document.body.classList.toggle('ux', accountUi || reauth);
            // The demo refuses password recovery (DemoOptions): no link to it, and the page says it is the demo.
            if (res && res.demo) {
                $('.auth-forgot-row').hide(); // its display:flex would beat [hidden]
                if (window.StudioDemoMode) StudioDemoMode.apply(res);
            }
        });

        $('#password').on('keydown keyup', function (e) {
            const event = e.originalEvent;
            if ((accountUi || reauth) && event && event.getModifierState) {
                $('#caps-hint').prop('hidden', !event.getModifierState('CapsLock'));
            }
        }).on('blur', function () { $('#caps-hint').prop('hidden', true); });
    });

    // A platform admin's single-use code (ManageTenants «ورود به‌جای کاربر»).
    function startSupportSession(code) {
        const button = $('#btn_Login').prop('disabled', true);
        const failed = function (message) {
            button.prop('disabled', false);
            signInProblem(message || 'ورود پشتیبانی انجام نشد');
        };
        $.ajax({
            type: 'POST',
            url: baseUrl + '/Session/ExchangeImpersonation',
            data: JSON.stringify({ code: code }),
            contentType: 'application/json; charset=utf-8',
            success: function (res) {
                if (!res.success) {
                    failed(res.message);
                    return;
                }
                const s = res.data;
                removeLocalStorage('setting');
                StudioAuth.save({
                    token: s.token,
                    role: s.role,
                    fullName: s.fullName,
                    refreshExpiresInSeconds: s.expiresInSeconds,
                    impersonation: {
                        userName: s.fullName + ' (' + s.userName + ')',
                        allowWrite: s.allowWrite,
                        endsAt: Date.now() + s.expiresInSeconds * 1000
                    }
                });
                location.replace(StudioLanding(s.role));
            },
            error: function (err) { failed(err.responseJSON && err.responseJSON.message); }
        });
    }

    function isStaleJwt(token) {
        try {
            const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
            return !payload.exp || payload.exp * 1000 <= Date.now();
        } catch (e) {
            return true;
        }
    }

    function loginIfSessionNotExpired() {
        // The platform panel sends its users here; an open studio session must not take them to the studio instead.
        if (new URLSearchParams(location.search).has('admin')) {
            return;
        }
        let loginJson = getLocalStorage('login');
        if (!loginJson) {
            return;
        }

        let login = JSON.parse(loginJson);
        if (!login) {
            return;
        }

        let role = login.role;
        if (!role) {
            return;
        }

        // Tokens now really expire: do not auto-enter the panel with a stale one.
        // With a refresh token the next page renews an expired access token itself.
        if (!login.token || (!login.refreshToken && isStaleJwt(login.token))) {
            localStorage.removeItem('login');
            return;
        }

        jwtToken = login.token;

        redirectPageByRole(role, false);
    }
</script>
