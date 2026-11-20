<%@ Page Language="C#" AutoEventWireup="true" CodeFile="Login.aspx.cs" Inherits="AdakStudio.Login" %>

<!DOCTYPE html>

<html lang="en" direction="rtl" dir="rtl" style="direction: rtl">
<head>
    <base href="../../../" />
    <title>مدیریت آتلیه</title>
    <meta name="description" content="" />
    <meta name="keywords" content="آتلیه" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta charset="utf-8" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="مدیریت آتلیه" />
    <meta property="og:url" content="https://keenthemes.com/metronic" />
    <meta property="og:site_name" content="Keenthemes | Metronic" />
    <link rel="canonical" href="https://preview.keenthemes.com/metronic8" />
    <link rel="shortcut icon" href="<%Response.Write(SpecialStudio.Logo); %>" />
    <!--begin::Fonts-->
    <%--<link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Poppins:300,400,500,600,700" />--%>
    <!--end::Fonts-->
    <!--begin::Global Stylesheets Bundle(used by all pages)-->
    <link href="assets/plugins/global/plugins.bundle.rtl.css" rel="stylesheet" type="text/css" />
    <link href="assets/css/style.bundle.rtl.css" rel="stylesheet" type="text/css" />
    <link href="assets/css/login-modern.css" rel="stylesheet" type="text/css" />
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
                    <div id="recovery-step-mobile" class="recovery-step is-active">
                        <div class="recovery-icon" aria-hidden="true">✉</div>
                        <p class="recovery-description">شماره موبایل ثبت‌شده خود در سامانه را وارد کنید. اگر شماره شما ثبت شده باشد، کد تأیید پیامک می‌شود.</p>
                        <label class="recovery-label" for="recovery-mobile">شماره موبایل</label>
                        <input id="recovery-mobile" class="form-control recovery-input" type="tel" inputmode="tel" maxlength="13" autocomplete="tel" dir="ltr" placeholder="09123456789" />
                        <div class="recovery-actions">
                            <button type="button" id="recovery-send-code" class="btn btn-primary">ارسال کد تأیید</button>
                        </div>
                    </div>
                    <div id="recovery-step-otp" class="recovery-step">
                        <div class="recovery-icon" aria-hidden="true">✓</div>
                        <p class="recovery-description">کد پیامک‌شده به <span id="recovery-phone-display" class="recovery-phone-hint"></span> را وارد کنید. پس از تأیید، رمز <strong>موقت</strong> برایتان پیامک می‌شود.</p>
                        <label class="recovery-label" for="recovery-code">کد تأیید</label>
                        <input id="recovery-code" class="form-control recovery-input" type="text" maxlength="8" inputmode="numeric" dir="ltr" autocomplete="one-time-code" placeholder="کد تأیید" />
                        <div class="recovery-actions">
                            <button type="button" id="recovery-confirm-code" class="btn btn-primary">تأیید و ارسال رمز موقت</button>
                            <button type="button" id="recovery-resend-code" class="btn btn-light-primary">ارسال مجدد کد</button>
                            <button type="button" id="recovery-edit-mobile" class="btn btn-light">ویرایش شماره</button>
                        </div>
                        <div id="recovery-timer" class="recovery-countdown mt-3" aria-live="polite"></div>
                    </div>
                    <div id="recovery-step-done" class="recovery-step">
                        <div class="recovery-success">درخواست بازیابی تأیید شد. رمز موقت برای شماره <span id="recovery-done-phone" class="recovery-phone-hint"></span> پیامک شد. پس از ورود، رمز خود را تغییر دهید.</div>
                    </div>
                    <div class="recovery-status">برای امنیت حساب، رمز فعلی قابل نمایش یا ارسال نیست؛ پس از تأیید کد، سامانه باید رمز موقت جدید صادر کند.</div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light" data-bs-dismiss="modal">بستن</button>
                </div>
            </div>
        </div>
    </div>

    <script>var hostUrl = "assets/";</script>
    <script src="assets/plugins/global/plugins.bundle.js"></script>
    <script src="assets/js/scripts.bundle.js"></script>
    <script src="assets/js/custom/authentication/sign-in/general.js"></script>
    <script src="assets/js/custom/authentication/forgot-password.config.js?v=<%=Constants.Version%>"></script>
    <script src="assets/js/custom/authentication/forgot-password.js?v=<%=Constants.Version%>"></script>
</body>
</html>
<script type="text/javascript">
    let baseUrl = '<%=Constants.BaseApiUrl%>';
    toastr.options.escapeHtml = true;

    function LoginToPortal() {
        var username = $("#username").val();
        var password = $("#password").val();
        if (!username) {
            toastr.warning('لطفاً نام کاربری را وارد نمایید', 'نام کاربری');
        }
        else if (!password) {
            toastr.warning('لطفاً کلمه عبور را وارد نمایید', 'کلمه عبور');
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
            selectedRole: selectedRole
        };
        await callLoginStaffAsync(data);
        setTimeout(function () {
            // Revert button state after some delay (fake response time)
            loginButton.disabled = false;
            buttonText.style.opacity = '1'; // Show text again
            spinner.style.visibility = 'hidden';
            spinner.style.opacity = '0';
        }, 2002);
    }
    let jwtToken = '';
    let fullName = '';
    async function callLoginStaffAsync(data) {
        jwtToken = '';
        fullName = '';
        return new Promise((resolve, reject) => {
            $.ajax({
                type: "POST",
                url: baseUrl + "/Authentication/Login",
                data: JSON.stringify(data),
                contentType: "application/json; charset=utf-8",
                dataType: "json",
                success: function (res) {
                    if (res.success) {
                        jwtToken = res.data.token;
                        fullName = res.data.fullName;
                        let roles = res.data.roles;
                        let role = '';
                        let hasRole = true;
                        let isMultiRole = false;

                        if (roles.length === 0) {
                            hasRole = false;
                        }
                        else if (roles.length === 1) {
                            role = roles[0].name;
                        }
                        else if (roles.length > 1) {
                            isMultiRole = true;
                        }

                        if (!hasRole) {
                            toastr.warning('هیچ نقشی برای شما در سیستم تعریف نشده', 'نقش کاربر');
                            resolve(res);
                            return;
                        }
                        if (isMultiRole) {
                            const rolesBox = $('#table-roles').empty();
                            roles.forEach(x => {
                                $('<button type="button" class="btn btn-secondary" style="margin:10px"></button>')
                                    .text(x.title)
                                    .on('click', function () {
                                        $('#roleSelectorModal').modal('hide');
                                        redirectPageByRole(x.name);
                                    })
                                    .appendTo(rolesBox);
                            });
                            $('#roleSelectorModal').modal('show');
                            resolve(res);
                            return;
                        }

                        redirectPageByRole(role);

                    } else {
                        toastr.error(res.message);
                    }
                    resolve(res);
                },
                error: function (err) {
                    // Login failures may arrive as 401/403 with the Result envelope body.
                    const json = err.responseJSON;
                    if (json && json.success === false && json.message) {
                        toastr.error(json.message);
                        resolve(json);
                        return;
                    }
                    ajaxCallErrorLog(err);
                    resolve(err.responseText);
                }
            });
        });
    }
    function ajaxCallErrorLog(err) {
        const json = err.responseJSON;
        const message = json && (json.message || (json.errors && Object.values(json.errors).flat().join('\n')) || json.title);
        toastr.error(message || 'خطایی در ارسال درخواست رخ داده. لحظاتی دیگر تلاش کنید');
    }
    let selectedRole = '';
    function redirectPageByRole(role, saveJwt = true) {
        if (!jwtToken) {
            selectedRole = role;
            LoginToPortal();
            return;
        }

        if (saveJwt) {
            if (role === 'SystemAdmin') {
                saveLocalStorage('login-admin', JSON.stringify({
                    token: jwtToken,
                    role: role,
                    fullName: fullName
                }), 90000);
            } else {
                saveLocalStorage('login', JSON.stringify({
                    token: jwtToken,
                    role: role,
                    fullName: fullName
                }), 90000);
            }

        }


        let redirectPage = '';
        if (role == 'SystemAdmin') {
            redirectPage = 'Panels/Admin/ManageTenants.aspx';
        }
        else if (role == 'Admin') {
            redirectPage = 'Dashboard.aspx';
        } else if (role == 'Secretary') {
            //GoToPage = AdakDB.Db.usp_Page_Select(LoginId).ToList().Where(x => (x.P_ShowOnMenu ?? false) && x.HasPermission == 1).ToList().OrderBy(b => b.P_Sort).FirstOrDefault().P_Url;
        } else if (role == 'Photographer') {
            redirectPage = 'AddFamilyFromHospital.aspx';
        } else if (isDesignTeam(role)) {
            redirectPage = 'DesignerProcessPhoto.aspx';
        } else if (isEditTeam(role)) {
            redirectPage = 'EditorProcessVideo.aspx';
        }
        location.href = redirectPage;
    }
    function isDesignTeam(role) {
        return (role == 'Designer' || role == "DesignSupervisor");
    }
    function isEditTeam(role) {
        return (role == 'Editor' || role == "EditorSupervisor");
    }
    function isStaffTeam(role) {
        return (role == 'Admin' || role == "Secretary");
    }
    let cachePreKey = '';
    function saveLocalStorage(key, data, expireAfterSec) {
    <%--    if (cachePreKey == '') {
            cachePreKey = '<%Response.Write(DefaultId.Causer);%>';
         }--%>
        const expireDate = new Date();
        if (!expireAfterSec)
            expireAfterSec = 90
        expireDate.setSeconds(expireDate.getSeconds() + expireAfterSec);
        var lsData = {
            data: data,
            expire: expireDate.toUTCString()
        };
        if (cachePreKey != '') {
            key = cachePreKey + '_' + key;
        }
        localStorage.setItem(key, JSON.stringify(lsData));
    }
    function getLocalStorage(key) {
        let cache = localStorage.getItem(key);
        if (cache == null)
            return null;
        let data = JSON.parse(cache);
        return data.data;
        //const now = new Date() ;
        //if (data.expire < now.toUTCString()) {
        //    return null;
        //}
        //else {
        //    return data.data;
        //}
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


        loginIfSessionNotExpired();
    });

    function isStaleJwt(token) {
        try {
            const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
            return !payload.exp || payload.exp * 1000 <= Date.now();
        } catch (e) {
            return true;
        }
    }

    function loginIfSessionNotExpired() {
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
        if (!login.token || isStaleJwt(login.token)) {
            localStorage.removeItem('login');
            return;
        }

        jwtToken = login.token;

        redirectPageByRole(role, false);
    }
</script>
