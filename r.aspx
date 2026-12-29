<%@ Page Title="" Language="C#" AutoEventWireup="true" %>

<!DOCTYPE html>
<html id="html" xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <link href="/assets/css/progress.threedot.css" rel="stylesheet" />
    <link rel="stylesheet" href="/assets/css/studio-v3/studio-maintenance.css?v=<%=Constants.Version%>" />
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
    <link href="/assets/css/customer/customer-public.css?v=<%=Constants.Version%>" rel="stylesheet" type="text/css" />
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
        <button class="cp-button is-wide" onclick="btnGoToPGClicked(this);">پرداخت</button>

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
    <!-- Printable invoice (r.aspx?invoice={guid}); filled with textContent only by showInvoice(). -->
    <section id="invoiceView" class="invoice-container" hidden aria-live="polite">
        <div class="invoice-head">
            <img src="<%Response.Write(SpecialStudio.Logo); %>" alt="لوگوی آتلیه" />
            <h1><%Response.Write(SpecialStudio.StudioName); %></h1>
            <div class="invoice-meta">
                <div>شماره فاکتور: <b id="invNumber"></b></div>
                <div>تاریخ فاکتور: <b id="invDate"></b></div>
            </div>
        </div>
        <div id="invMessage" class="invoice-message" hidden></div>
        <div id="invBody" hidden>
            <div class="invoice-grid">
                <div>نام خانواده: <b id="invFamily"></b></div>
                <div>نوع پروژه: <b id="invProjectType"></b></div>
                <div>نام پدر: <b id="invFather"></b></div>
                <div>نام مادر: <b id="invMother"></b></div>
                <div>تاریخ قرارداد: <b id="invContractDate"></b></div>
                <div>تاریخ شروع پروژه: <b id="invStartDate"></b></div>
            </div>
            <table class="invoice-table">
                <thead>
                    <tr><th>#</th><th>شرح</th><th>تعداد</th><th id="invColFee">مبلغ واحد</th><th id="invColSum">مبلغ کل</th></tr>
                </thead>
                <tbody id="invRows"></tbody>
            </table>
            <div class="invoice-totals">
                <div><span>جمع کل</span><b id="invSum"></b></div>
                <div id="invTaxRow"><span id="invTaxLabel">مالیات</span><b id="invTax"></b></div>
                <div><span>تخفیف</span><b id="invDiscount"></b></div>
                <div class="final"><span>مبلغ قابل پرداخت</span><b id="invFinal"></b></div>
            </div>
            <div class="invoice-actions">
                <button type="button" class="cp-button" id="invPrint">چاپ فاکتور</button>
                <a class="cp-panel-link" href="/panel">ورود به پنل مشتری</a>
            </div>
        </div>
    </section>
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
<script src="/assets/js/safe-redirect.js?v=1"></script>
<script src="/assets/js/studio-storage.js?v=<%=Constants.Version%>"></script>
<script src="/assets/js/public-api.js?v=1"></script>
<script src="/assets/js/studio-v3/studio-maintenance-v1.js?v=<%=Constants.Version%>"></script>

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
            const invoiceGuid = params.get('invoice');
            if (invoiceGuid) {
                showInvoice(invoiceGuid);
            } else {
                setTimeout(function () {
                    redirectToLoginOrLogoutPage();
                }, 110);
            }

            return;
        }

        let route = baseUrl + `/ShortUrl/Click`;
        sendRequest(route, token, function (res) {
            if (res.success) {
                if (res.data.type === 'RulesAcceptance') {
                    window.location.href = `Panels/Customer/ProjectRules.aspx?t=${token}`;
                    return;
                } else {
                    let data = res.data;

                    if (data.redirectUrl) {
                        // FE-HIGH-03: only same-origin / known gateway targets.
                        if (safeRedirect(data.redirectUrl)) return;
                        alert('آدرس بازگشتی معتبر نیست.');
                    } else {
                        $('#lblTitle').text(data.title || '');
                        $('#lblPrice').text(data.priceUnitText || '');
                    }

                }

            } else {
                alert(res.message);
            }
            hideProgress();
        }, function (err) {
            alert(apiErrorMessage(err));
            hideProgress();
        });
    });

</script>


<script>
    /*
     * Printable invoice — r.aspx?invoice={guid} (FE-HIGH-07). Replaces the dead ManageInvoice.aspx/PrintInvoice WebMethod.
     * Used by the customer SMS link (backend: InvoiceUrl = {baseUrl}/r?invoice={Guid}) and by the staff print buttons.
     * Data: GET /Invoice/GetForPrint?guid= (anonymous; the unguessable Guid is the access key).
     * Public page: every value is written with textContent — never .html() / innerHTML (FE-HIGH-01).
     */
    function showInvoice(guid) {
        const GUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        const NOT_FOUND = 'فاکتور یافت نشد. لطفاً لینک را بررسی کنید یا با آتلیه تماس بگیرید.';
        const view = document.getElementById('invoiceView');
        const loader = document.getElementById('loader');
        if (loader) loader.style.display = 'none';
        view.hidden = false;

        function set(id, value) {
            document.getElementById(id).textContent = (value === null || value === undefined || value === '') ? '—' : String(value);
        }
        function money(value) {
            const n = Number(value);
            return Number.isFinite(n) ? n.toLocaleString('fa-IR', { maximumFractionDigits: 0 }) : '—';
        }
        function fullName(first, last) {
            return [first, last].filter(Boolean).join(' ');
        }
        function message(text) {
            document.getElementById('invBody').hidden = true;
            const box = document.getElementById('invMessage');
            box.textContent = text;
            box.hidden = false;
        }
        function render(d) {
            const unit = d.currencyTitle || '';
            set('invNumber', d.invoiceNumber);
            set('invDate', d.invoiceDate);
            set('invFamily', d.familyTitle);
            set('invProjectType', d.projectTypeTitle);
            set('invFather', fullName(d.fatherFirstName, d.fatherLastName));
            set('invMother', fullName(d.motherFirstName, d.motherLastName));
            set('invContractDate', d.date);
            set('invStartDate', d.projectStartDate);
            set('invColFee', unit ? 'مبلغ واحد (' + unit + ')' : 'مبلغ واحد');
            set('invColSum', unit ? 'مبلغ کل (' + unit + ')' : 'مبلغ کل');

            const rows = document.getElementById('invRows');
            rows.replaceChildren();
            (Array.isArray(d.details) ? d.details : []).forEach(function (item, i) {
                const tr = document.createElement('tr');
                [String(i + 1), item.desc || '—', String(item.count ?? '—'), money(item.fee), money(item.sum)].forEach(function (value, col) {
                    const td = document.createElement('td');
                    if (col === 1) td.className = 'desc';
                    td.textContent = value;
                    tr.appendChild(td);
                });
                rows.appendChild(tr);
            });

            const withUnit = function (v) { return money(v) + (unit ? ' ' + unit : ''); };
            set('invSum', withUnit(d.sumPrice));
            set('invDiscount', withUnit(d.discountPrice));
            set('invFinal', withUnit(d.finalPrice));
            const hasTax = Number(d.taxPrice) > 0;
            document.getElementById('invTaxRow').hidden = !hasTax;
            if (hasTax) {
                set('invTaxLabel', 'مالیات (' + Number(d.taxPercent).toLocaleString('fa-IR') + '٪)');
                set('invTax', withUnit(d.taxPrice));
            }
            document.getElementById('invMessage').hidden = true;
            document.getElementById('invBody').hidden = false;
        }

        if (!GUID_RE.test(String(guid || '').trim())) {
            message(NOT_FOUND);
            return;
        }
        message('در حال دریافت فاکتور…');
        $.ajax({
            type: 'GET',
            url: baseUrl + '/Invoice/GetForPrint?guid=' + encodeURIComponent(String(guid).trim()),
            dataType: 'json',
            success: function (res) {
                if (res && res.success === true && res.data) render(res.data);
                else message((res && res.message) || NOT_FOUND);
            },
            error: function (xhr) {
                // A Result envelope may arrive with a 4xx status (FE-MED-10).
                const json = xhr && xhr.responseJSON;
                message((json && typeof json.message === 'string' && json.message) || NOT_FOUND);
            }
        });
    }
    document.getElementById('invPrint').addEventListener('click', function () { window.print(); });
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
            redirectPage = 'Dashboard.aspx'; // AddFamilyFromHospital.aspx was deleted (FE-LOW-02)
        } else {
            logout();
            return;
        }
        location.href = redirectPage;
    }

    function isDesignTeam(role) {
        return (role == 'Designer');
    }
    function isEditTeam(role) {
        return (role == 'Editor');
    }
    function isStaffTeam(role) {
        return (role == 'Admin' || role == "Secretary");
    }


    function logout() {
        window.location.href = "Logout.aspx";
    };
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
                // FE-HIGH-03: only a known payment-gateway host (or same origin) may receive the customer.
                if (!safeRedirect(res.data)) alert('آدرس درگاه پرداخت معتبر نیست.');
            } else {
                alert(res.message);
            }
            setEnable();
        }, function (err) {
            setEnable();
            alert(apiErrorMessage(err));
        });
    }
</script>
<script>
    function PersianCurrencyFormatted(amount) {
        return convertEnglishToPersianNumbers((new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(amount)).toString())
    };
    function convertEnglishToPersianNumbers(englishNumber) {
        const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
        return englishNumber.replace(/\d/g, (digit) => persianDigits[digit]);
    };
</script>
