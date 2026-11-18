<%@ Page Language="C#" AutoEventWireup="true" CodeFile="CustomerLogin.aspx.cs" Inherits="AdakStudio.Panels.Customer.CustomerLogin" %>

<!DOCTYPE html>

<html lang="en" direction="rtl" dir="rtl" style="direction: rtl">
<head>
    <base href="../../../">
    <title><%Response.Write(EnamadInfo.Title);%></title>
    <meta name="description" content="" />
    <meta name="keywords" content="آتلیه" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta charset="utf-8" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="<%Response.Write(EnamadInfo.Title);%>" />
    <%Response.Write(EnamadInfo.MetaTag);%>
    <meta property="og:url" content="https://keenthemes.com/metronic" />
    <meta property="og:site_name" content="Keenthemes | Metronic" />
    <link rel="canonical" href="https://preview.keenthemes.com/metronic8" />
    <link rel="shortcut icon" href="<%Response.Write(SpecialStudio.Logo); %>" />
    <!--begin::Fonts-->
    <%--<link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Poppins:300,400,500,600,700" />--%>
    <!--end::Fonts-->
    <!--begin::Global Stylesheets Bundle(used by all pages)-->
    <link href="/assets/plugins/global/plugins.bundle.rtl.css" rel="stylesheet" type="text/css" />
    <%--TOASTR--%>
    <link href="/assets/css/style.bundle.rtl.css" rel="stylesheet" type="text/css" />
    <style>
        @font-face {
            font-family: 'ISW_Login';
            src: url('/assets/Fonts/IRANSANSWEB.TTF');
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
    <div class="d-flex flex-column flex-root">
        <div class="d-flex flex-column flex-column-fluid bgi-position-y-bottom position-x-center bgi-no-repeat bgi-size-contain bgi-attachment-fixed">
            <div class="d-flex flex-center flex-column flex-column-fluid p-10 pb-lg-20">
                <a class="mb-15">
                    <img id="logo" alt="Logo" class="h-150px" />
                </a>
                <div class="text-center mb-10">
                    <h1 id="studioName" class="text-dark mb-3"></h1>
                </div>
                <div class="w-lg-500px bg-body rounded shadow-sm p-10 p-lg-15 mx-auto">
                    <div class="text-center mb-10">
                        <h1 class="text-dark mb-3">سامانه مشتریان</h1>
                    </div>
                    <div id="customer-login" class="user-login">
                        <div class="fv-row mb-12">
                            <label class="form-label fs-6 fw-bolder text-dark">شماره موبایل</label>
                            <input class="form-control form-control-lg form-control-solid" type="text" id="phone" autocomplete="off" />
                        </div>

                        <div class="fv-row mb-12 CaptchaDiv">
                            <div class="col-lg-5 col-md-10 col-sm-5 col-10 p-3">
                                <img id="captcha59" class="border mb-1" ak_id="0" src="/assets/img/placeholder.png" style="max-height: 59px" />
                                <i id="reGenerate" onclick="RegenerateCaptchaImage();" class="fa fa-sync mr-2 align-middle text-dark"></i>
                            </div>
                            <div class="col-lg-5 col-md-10 col-sm-5 col-10 p-3 form-group m-0">
                                <input type="number" name="capchaCode" pattern="[0-9]*" inputmode="numeric" class="dir-ltr form-control change-align" id="capchaCode" autocomplete="off" placeholder="کد را وارد کنید">
                            </div>
                        </div>

                        <div class="text-center CaptchaDiv">
                            <button id="btn_SendOTP" onclick="btnSendOtpCodeClicked(this);" class="btn btn-lg btn-primary w-100 mb-5">ارسال کد تأیید</button>
                        </div>
                    </div>

                    <div class="fv-row mb-10 d-none" id="otp-section">
                        <%--<label class="form-label fs-6 fw-bolder text-dark">کد تأیید</label>--%>
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <label class="form-label fs-6 fw-bolder text-dark">کد تأیید</label>
                            <a id="btn-change-mobile" href="javascript:void(0);" onclick="ChangePhoneNumber();" class="text-primary fw-bold small">تغییر شماره موبایل؟</a>
                        </div>
                        <input id="otp_code" class="form-control form-control-lg form-control-solid" type="text" autocomplete="off" />
                        <br />
                        <div id="timer-section" class="text-center mb-3 d-none">
                            <span class="text-muted">درخواست مجدد کد تا <span id="timer-countdown" class="fw-bold text-primary">00:00</span> ثانیه دیگر</span>
                        </div>
                        <div id="resend-section" class="text-center mb-3 d-none">
                            <a href="javascript:void(0);" onclick="resendOTP();" class="text-primary fw-bold">ارسال مجدد کد تأیید</a>
                        </div>
                        <div class="text-center">
                            <button id="btn_VerifyOTP" onclick="btnVerifyClicked(this);" class="btn btn-lg btn-primary w-100 mb-5">ورود</button>
                        </div>
                    </div>
                </div>
            </div>
            <div class="d-flex flex-center flex-column-auto p-10">
                <div class="d-flex align-items-center fw-bold fs-6">
                </div>
            </div>
        </div>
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

    <script>var hostUrl = "assets/";</script>
    <script src="assets/plugins/global/plugins.bundle.js"></script>
    <script src="assets/js/scripts.bundle.js"></script>
    <script src="assets/js/custom/authentication/sign-in/general.js"></script>
</body>
</html>
<script type="text/javascript">
    let baseUrl = '<%=Constants.BaseApiUrl%>';
    toastr.options.escapeHtml = true;

    let currentCaptchaId = 0;
    let timerInterval = null;
    let remainingSeconds = 0;

    //====دریافت مجدد کپچا====\\
    function RegenerateCaptchaImage() {
        $.ajax({
            type: "POST",
            url: baseUrl + "/Authentication/GenerateCaptcha",
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            success: function (res) {
                if (res.success) {
                    currentCaptchaId = res.data.captchaId;
                    $("#captcha59").attr("src", res.data.captchaImage);
                    $("#capchaCode").val("");
                } else {
                    toastr.error(res.message || 'خطا در بارگذاری کد امنیتی');
                }
            },
            error: function (xhr) {
                toastr.error('خطا در بارگذاری کد امنیتی');
            }
        });
    }

    function ChangePhoneNumber() {
        $('#otp-section').addClass('d-none');
        $('#customer-login').removeClass('d-none');
        $('#timer-section').addClass('d-none');
        $('#resend-section').addClass('d-none');
        stopTimer();
        RegenerateCaptchaImage();
    }

    function startTimer(seconds) {
        remainingSeconds = seconds;
        $('#timer-section').removeClass('d-none');
        $('#resend-section').addClass('d-none');
        $('#btn-change-mobile').addClass('d-none');

        updateTimerDisplay();

        if (timerInterval) {
            clearInterval(timerInterval);
        }

        timerInterval = setInterval(function () {
            remainingSeconds--;
            if (remainingSeconds <= 0) {
                stopTimer();
                $('#timer-section').addClass('d-none');
                $('#resend-section').removeClass('d-none');
                $('#btn-change-mobile').removeClass('d-none');
            } else {
                updateTimerDisplay();
            }
        }, 1000);
    }

    function stopTimer() {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
    }

    function updateTimerDisplay() {
        let minutes = Math.floor(remainingSeconds / 60);
        let seconds = remainingSeconds % 60;
        $('#timer-countdown').text(
            (minutes < 10 ? '0' : '') + minutes + ':' +
            (seconds < 10 ? '0' : '') + seconds
        );
    }

    function resendOTP() {
        btnSendOtpCodeClicked($('#btn_SendOTP')[0]);
    }

    function btnSendOtpCodeClicked(button) {
        var phoneNumber = $("#phone").val();
        var captchaCode = $("#capchaCode").val();

        if (!phoneNumber || phoneNumber.trim() === '') {
            toastr.error('لطفاً شماره موبایل را وارد کنید');
            return;
        }

        if (!captchaCode || captchaCode.trim() === '') {
            toastr.error('لطفاً کد امنیتی را وارد کنید');
            return;
        }

        let btn = $(button);
        let defaultText = btn.html();
        function setDisable() {
            btn.attr('disabled', 'disabed');
            btn.html('لطفاً منتظر بمانید ...');
        }
        function setEnable() {
            setTimeout(function () {
                btn.removeAttr('disabled');
                btn.html(defaultText);
            }, 256);
        }
        setDisable();

        $.ajax({
            type: "POST",
            url: baseUrl + "/Authentication/SendCustomerOTP",
            data: JSON.stringify({
                mobileNumber: phoneNumber,
                captchaId: currentCaptchaId,
                captchaCode: captchaCode,
                ipAddress: ''
            }),
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            success: function (res) {
                setEnable();
                if (!res.success) {
                    toastr.error(res.message);
                    RegenerateCaptchaImage();
                    return;
                }
                $('#otp-section').removeClass('d-none');
                $('#customer-login').addClass('d-none');
                startTimer(120);
                toastr.success(res.message);
            },
            error: function (xhr) {
                setEnable();
                RegenerateCaptchaImage();
                toastr.error(apiErrorMessage(xhr));
            }
        });
    }



    function btnVerifyClicked(button) {

        let btn = $(button);
        let defaultText = btn.html();
        function setDisable() {
            btn.attr('disabled', 'disabed');
            btn.html('لطفاً منتظر بمانید ...');
        }
        function setEnable() {
            setTimeout(function () {
                btn.removeAttr('disabled');
                btn.html(defaultText);
            }, 256);
        }
        setDisable();

        var phoneNumber = $("#phone").val();
        var otpCode = $("#otp_code").val();

        $.ajax({
            type: "POST",
            url: baseUrl + "/Authentication/VerifyOTP",
            data: JSON.stringify({ mobileNumber: phoneNumber, code: otpCode }),
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            success: function (res) {
                if (!res.success) {
                    toastr.error(res.message);
                    setEnable();
                    return;
                }
                saveLocalStorage('login-customer', JSON.stringify({
                    token: res.data.token,
                    customerName: res.data.fullName
                }), 1800);
                location.href = 'Panels/Customer/CustomerPanel.aspx';
                setTimeout(setEnable, 5000);
            },
            error: function (xhr) {
                setEnable();
                toastr.error(apiErrorMessage(xhr));
            }
        });
    };

    // Message from a failed API call: Result envelope (may arrive as 4xx), validation errors or ProblemDetails.
    function apiErrorMessage(xhr) {
        const json = xhr && xhr.responseJSON;
        if (json) {
            if (json.message) return json.message;
            if (json.errors) return Object.values(json.errors).flat().join('\n');
            if (json.title) return json.title;
        }
        return 'خطایی در ارسال درخواست رخ داده. لحظاتی دیگر تلاش کنید';
    }

    let jwtToken = '';
    let selectedRole = '';
    function redirectPageByRole(role) {
        if (!jwtToken) {
            selectedRole = role;
            //LoginToPortal();
            return;
        }
        saveLocalStorage('login', JSON.stringify({
            token: jwtToken,
            role: role
        }), 90000);

        let redirectPage = '';
        if (role == 'Admin') {
            redirectPage = 'Dashboard.aspx';
        } else if (role == 'Secretary') {
            //GoToPage = AdakDB.Db.usp_Page_Select(LoginId).ToList().Where(x => (x.P_ShowOnMenu ?? false) && x.HasPermission == 1).ToList().OrderBy(b => b.P_Sort).FirstOrDefault().P_Url;
        } else if (role == 'Photographer') {
            redirectPage = 'AddFamilyFromHospital.aspx';
        } else if (role == 'DesignSupervisor' || role == 'Designer') {
            redirectPage = 'DesignerProcessPhoto.aspx';
        }
        location.href = redirectPage;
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
    }
    function getStudioName() {
        $('#logo').attr('src', `Files/${window.location.hostname}/Logo/logo.png`);
        let name = getLocalStorage('studioName');
        if (!name) {
            ajaxGet('/Setting/StudioName', function (res) {
                name = res;
                saveLocalStorage('studioName', name, 60);
                $('#studioName').html(name);
            });
            return;
        }
        $('#studioName').html(name);

    }
    function ajaxGet(route, success, error) {
        $.ajax({
            type: 'GET',
            url: baseUrl + route,
            success: success,
            error: function (err) {
                console.log(err);
                alert('err');
            }
        });
    }
    $(document).ready(function () {
        loginIfSessionNotExpired();
        getStudioName();
        RegenerateCaptchaImage();
    });

    function loginIfSessionNotExpired() {
        let customerLoginJson = getLocalStorage('login-customer');
        if (customerLoginJson) {
            let customerLogin = JSON.parse(customerLoginJson);
            if (customerLogin.token) {
                location.href = 'Panels/Customer/CustomerPanel.aspx';
                return;
            }
        }
    }
</script>
