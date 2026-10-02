<%@ Page Title="" Language="C#" AutoEventWireup="true" CodeFile="r.aspx.cs" Inherits="AdakStudio.r" %>

<!DOCTYPE html>
<html id="html" xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <link href="/assets/css/progress.threedot.css" rel="stylesheet" />
    <script src="/assets/plugins/global/plugins.bundle.js"></script>
    <title>مدیریت آتلیه</title>

    <meta name="description" content="" />
    <meta name="keywords" content="آتلیه" />
    <meta charset="utf-8" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="سامانه مدیریت آتلیه" />
    <meta property="og:url" content="https://keenthemes.com/metronic" />
    <meta property="og:site_name" content="Keenthemes | Metronic" />
    <link rel="canonical" href="https://preview.keenthemes.com/metronic8" />
    <link rel="shortcut icon" href="<%Response.Write(SpecialStudio.Logo); %>" />
    <link href="/assets/plugins/global/plugins.bundle.rtl.css" rel="stylesheet" type="text/css" />
    <link href="/assets/css/style.bundle.rtl.css" rel="stylesheet" type="text/css" />
    <style>
        @font-face {
            font-family: 'ISW';
            src: url('assets/Fonts/IRANSANSWEB.TTF');
        }

        body {
            font-family: 'ISW', Tahoma, sans-serif;
            direction: rtl;
            background-color: #f8f9fa;
        }

        /* استایل کانتینر اصلی */
        .payment-container {
            width: 100%;
            max-width: 500px;
            margin: 50px auto;
            padding: 20px;
            background: #fff;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            text-align: center;
        }

        /* استایل لوگو */
        .payment-logo {
            width: 120px;
            height: auto;
            margin-bottom: 10px;
        }

        /* نام آتلیه */
        .studio-name {
            font-size: 24px;
            font-weight: bold;
            color: #37474f;
            margin-bottom: 20px;
        }

        /* جداکننده */
        .divider {
            width: 80%;
            margin: 20px auto;
            height: 1px;
            background-color: #ddd;
        }

        /* اطلاعات مهم */
        .info-title,
        .info-amount,
        .info-description {
            font-size: 18px;
            margin-bottom: 10px;
        }

            .info-title span,
            .info-amount span,
            .info-description span {
                color: #37474f;
                font-weight: bold;
            }

        .info-amount {
            font-size: 20px;
            color: #d32f2f;
        }

        /* توضیحات کوچک */
        .info-desc {
            font-size: 14px;
            color: #666;
            margin-bottom: 25px;
        }

        /* دکمه پرداخت */
        .btn-pay {
            background-color: #007bff;
            color: #fff;
            font-size: 18px;
            font-weight: bold;
            border: none;
            padding: 15px;
            border-radius: 10px;
            transition: all 0.3s ease-in-out;
        }

            .btn-pay:hover {
                background-color: #0056b3;
                transform: scale(1.05);
            }

        /* استایل نماد الکترونیکی */
        .enamad {
            margin-top: 25px;
            display: inline-block;
        }

            .enamad img {
                width: 80px;
                height: auto;
                filter: grayscale(100%);
                transition: all 0.3s ease;
            }

                .enamad img:hover {
                    filter: grayscale(0%);
                    transform: scale(1.1);
                }
    </style>
</head>
<body>
    <!-- کانتینر محتوا -->
    <div id="divMain" class="payment-container" style="display: none">
        <!-- لوگو -->
        <img src="<%Response.Write(SpecialStudio.Logo); %>" alt="لوگوی آتلیه" class="payment-logo">
        <!-- نام آتلیه -->
        <h1 class="studio-name"><%Response.Write(SpecialStudio.StudioName); %></h1>
        <div class="divider"></div>

        <!-- جزئیات پرداخت -->
        <p class="info-title">نام خانواده: <span id="lblTitle"></span></p>
        <p class="info-description">توضیحات پرداخت: <span id="lblDescription"></span></p>
        <p class="info-amount">مبلغ قابل پرداخت: <span id="lblPrice"></span></p>
        <p class="info-desc">لطفاً اطلاعات بالا را بررسی کرده و در صورتی که صحیح است، روی کلید پرداخت کلیک کنید.</p>

        <!-- دکمه پرداخت -->
        <button class="btn btn-pay w-100" onclick="btnGoToPGClicked(this);">پرداخت</button>

        <!-- نماد اعتماد -->
        <%Response.Write(SpecialStudio.Enamad.HTML); %>
    </div>
    <%-- <div id="divMain" style="display: block">
        <div class="payment-container" id="payment-container" >
            <img src="<%Response.Write(SpecialStudio.Logo); %>" alt="لوگوی آتلیه" class="payment-logo" style="display: block" />
            <h3 class="fw-bold"><%Response.Write(Settings.StudioName); %></h3>
            <hr />
            <h5 class="text-primary">نام خانواده: <span class="fw-bold" id="lblTitle"></span></h5>
            <h5 class="text-danger">مبلغ قابل پرداخت: <span class="fw-bold" id="lblPrice"></span></h5>
            <hr />
            <button onclick="btnGoToPGClicked(this);" class="btn btn-primary payment-btn">پرداخت</button>
            <div id="enemadBox" class="text-center border rounded p-3 shadow-sm" style="max-width: 300px; background-color: #f9f9f9;">
            </div>
        </div>

    </div>--%>
    <div class="overlay" id="loader">
        <div class="dot-progress">
            <span class="dot"></span>
            <span class="dot"></span>
            <span class="dot"></span>
        </div>
    </div>
</body>
</html>


<script src="/assets/js/jquery-3.6.0.min.js"></script>

<script>
    function showProgress() {
        const loader = document.getElementById("loader");
        loader.style.display = "flex";
        document.body.classList.add("disable-scroll");
    }
    function hideProgress() {
        const loader = document.getElementById("loader");
        loader.style.display = "none";
        document.body.classList.remove("disable-scroll");

        const divMain = document.getElementById("divMain");
        divMain.style.display = "block";
    }
</script>

<script>
    let baseUrl = '<%=Constants.BaseApiUrl%>';
    let token;
    //showProgress();

    $(document).ready(function () {
        let params = new URLSearchParams(document.location.search);
        token = params.get('r');

        if (!token) {
            const invoiceId = params.get('invoice');
            if (invoiceId) {
                $('#invoice-container').attr('style', 'display: flex');
                $('#payment-container').attr('style', 'display: none');
                PrintFactor(invoiceId);
            } else {
                setTimeout(function () {
                    redirectToLoginOrLogoutPage();
                }, 110);
            }

            return;
        }

        $('#invoice-container').attr('style', 'display: none');
        $('#payment-container').attr('style', 'display: flex');

        let route = baseUrl + `/ShortUrl/Click`;
        sendRequest(route, token, function (res) {
            if (res.success) {
                if (res.data.type === 'RulesAcceptance') {
                    setTimeout(function () {
                        window.location.href = `Panels/Customer/ProjectRules.aspx?t=${token}`;
                    }, 256);
                    return;
                } else {
                    let data = res.data;

                    if (data.redirectUrl) {
                        setTimeout(function () {
                            window.location.href = data.redirectUrl;
                        }, 256);
                        return;
                    } else {
                        $('#lblTitle').html(data.title);
                        $('#lblPrice').html(PersianCurrencyFormatted(data.price) + ' ' + data.priceUnitText);
                    }

                }

            } else {
                alert(res.message);
            }
            hideProgress();
        }, function (err) {
            alert(err.responseText);
            hideProgress();
        });
    });

</script>


<script>
    function btnShowInvoice() {
        const invoiceId = params.get('invoice');
        if (guid && id > 0) {
            PrintFactor(invoiceId);
        }
    }
</script>

<script>
    function PrintFactor(invoiceId) {
        // let loginJson = getLocalStorage('login');
        // let login = JSON.parse(loginJson);
        //showProgress();
        $.ajax({
            type: "POST",
            url: "/ManageInvoice.aspx/PrintInvoice",
            data: JSON.stringify({
                invoiceId: invoiceId
            }),
            // headers: {
            //     'X-CSRF-Token': login.token
            // },
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            success: function (msg) {
                var res = msg.d;
                if (res.Result) {
                    setTimeout(function () {
                        hideProgress();
                        window.location = '/' + res.Url;
                    }, 110);
                } else {
                    toastr.error(res.Message, "خطا");
                    hideProgress();
                }
            },
            error: function () {
                toastr.error("خطا در دریافت اطلاعات", "خطا");
                hideProgress();
            }
        });
    }
</script>


<script>
    function redirectToLoginOrLogoutPage() {
        // let customerLoginJson = getLocalStorage('login-customer');
        // if (customerLoginJson) {
        //     let customerLogin = JSON.parse(customerLoginJson);
        //     if (customerLogin.token) {
        //         location.href = 'Panels/Customer/CustomerPanel.aspx';
        //         return;
        //     }
        // }

        let adminLoginJson = getLocalStorage('login-admin');
        if (adminLoginJson) {
            let adminLogin = JSON.parse(adminLoginJson);
            if (adminLogin.token) {
                location.href = 'Panels/Admin/ManageTenants.aspx';
                return;
            }
        }

        let loginJson = getLocalStorage('login');
        if (!loginJson) {
            logout();
            return;
        }

        let login = JSON.parse(loginJson);
        if (!login) {
            logout();
            return;
        }

        let role = login.role;
        if (!role) {
            logout();
            return;
        }

        let redirectPage = '';
        if (isStaffTeam(role)) {
            redirectPage = 'Dashboard.aspx';
        } else if (role == 'Secretary') {
            //GoToPage = AdakDB.Db.usp_Page_Select(LoginId).ToList().Where(x => (x.P_ShowOnMenu ?? false) && x.HasPermission == 1).ToList().OrderBy(b => b.P_Sort).FirstOrDefault().P_Url;
        } else if (isDesignTeam(role)) {
            redirectPage = 'DesignerProcessPhoto.aspx';
        } else if (isEditTeam(role)) {
            redirectPage = 'EditorProcessVideo.aspx';
        } else if (role == 'Photographer') {
            redirectPage = 'AddFamilyFromHospital.aspx';
        } else {
            logout();
            return;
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


    function logout() {
        window.location.href = "Logout.aspx";
    };
</script>

<script>
    function sendRequest(route, token, success, error) {
        $.ajax({
            type: 'POST',
            url: route,
            async: true,
            data: JSON.stringify({ token: token }),
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            success: success,
            error: error
        });
    }
</script>


<script>

    function getLocalStorage(key) {
        let cache = localStorage.getItem(key);
        if (cache == null)
            return null;
        let data = JSON.parse(cache);
        return data.data;
    }
</script>


<script>
    function btnGoToPGClicked(button) {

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

        let route = baseUrl + `/PaymentGateway/Create`;
        sendRequest(route, token, function (res) {
            if (res.success) {
                setTimeout(function () {
                    window.location.href = res.data;
                }, 256);
            } else {
                alert(res.message);
            }
            setEnable();
        }, function (err) {
            setEnable();
            alert(err.responseText);
        });
    }
</script>
<script>
    function PersianCurrencyFormatted(amount) {
        return convertEnglishToPersianNumbers((new Intl.NumberFormat().format(amount)).toString())
    };
    function convertEnglishToPersianNumbers(englishNumber) {
        const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
        return englishNumber.replace(/\d/g, (digit) => persianDigits[digit]);
    };
</script>
