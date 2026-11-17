<%@ Page Language="C#" AutoEventWireup="true" CodeFile="PayResult.aspx.cs" Inherits="AdakStudio.PayResult" %>

<!DOCTYPE html>

<html lang="en" direction="rtl" dir="rtl" style="direction: rtl">
<head>
    <base href="../../../">
    <title>نتیجه پرداخت</title>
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
    <!--begin::Fonts-->

    <%--<link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Poppins:300,400,500,600,700" />--%>
    <!--end::Fonts-->
    <!--begin::Global Stylesheets Bundle(used by all pages)-->
    <link href="assets/plugins/global/plugins.bundle.rtl.css" rel="stylesheet" type="text/css" />
    <link href="assets/css/style.bundle.rtl.css" rel="stylesheet" type="text/css" />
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

        .payment-container {
            max-width: 450px;
            margin: 50px auto;
            padding: 30px;
            background: white;
            border-radius: 10px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
            text-align: center;
        }

        .payment-logo {
            max-width: 100px;
            margin-bottom: 20px;
        }

        .payment-btn {
            width: 100%;
            font-size: 18px;
        }
    </style>
</head>
<body>
    <div class="payment-container">
        <img src="<%Response.Write(SpecialStudio.Logo); %>" alt="لوگوی آتلیه" class="payment-logo">
        <h3 class="fw-bold"><%Response.Write(SpecialStudio.StudioName); %></h3>
        <hr>
        <div id="divMain">

        </div>
    </div>

</body>
</html>
<script src="assets/js/jquery-3.6.0.min.js"></script>
<script type="text/javascript">

    let baseUrl = '<%=Constants.BaseApiUrl%>';

    /*
     * FE-CRIT-02: this page is public and reachable by any crafted link, so nothing from the query string or the API is
     * ever parsed as HTML. The result is built from DOM nodes with textContent only — never .html() / innerHTML.
     * FE-MED-10: a Result envelope may also arrive with a 4xx status (backend MapFailuresToHttpStatusCodes=true).
     */
    (function () {
        'use strict';

        const GENERIC_ERROR = 'خطا در دریافت اطلاعات پرداخت. لطفاً با آتلیه تماس بگیرید.';

        function text(value) {
            return value === null || value === undefined || value === '' ? '—' : String(value);
        }

        function heading(cls, value, bold) {
            const h5 = document.createElement('h5');
            if (cls) h5.className = cls;
            const span = document.createElement('span');
            if (bold) span.className = 'fw-bold';
            span.textContent = value; // text only — never markup
            h5.appendChild(span);
            return h5;
        }

        function render(cls, title, rows) {
            const root = document.getElementById('divMain');
            root.replaceChildren(heading(cls, title, true));
            rows.forEach(function (row) {
                root.appendChild(heading(cls, row[0] + ':', true));
                root.appendChild(heading(cls, text(row[1]), true));
                root.appendChild(document.createElement('hr'));
            });
        }

        function renderFailure(message, trackingCode, transactionId) {
            render('text-danger', '❌ ' + text(message || GENERIC_ERROR), [
                ['شماره پیگیری', trackingCode],
                ['شناسه تراکنش', transactionId]
            ]);
        }

        function renderSuccess(d) {
            render('text-success', '✅ پرداخت موفق', [
                ['زمان تراکنش', d.dateTime],
                ['مبلغ', d.price],
                ['شماره پیگیری', d.refId]
            ]);
        }

        function isEnvelope(json) {
            return !!json && typeof json === 'object' && typeof json.success === 'boolean';
        }

        function firstValidationMessage(json) {
            if (!json || !json.errors || typeof json.errors !== 'object') return '';
            const all = Object.keys(json.errors).reduce(function (acc, k) { return acc.concat(json.errors[k]); }, []);
            return typeof all[0] === 'string' ? all[0] : '';
        }

        function handle(res, t, a) {
            if (!isEnvelope(res)) {
                renderFailure(GENERIC_ERROR, t, a);
                return;
            }
            if (!res.success) {
                renderFailure(res.message, t, a);
                return;
            }
            const d = res.data || {};
            if (d.success) {
                renderSuccess(d);
            } else {
                renderFailure(d.message, t, a || d.refId);
            }
        }

        $(document).ready(function () {
            const params = new URLSearchParams(document.location.search);
            const t = params.get('t');
            const a = params.get('Authority');
            const s = params.get('Status');

            $.ajax({
                type: 'POST',
                url: baseUrl + '/PaymentGateway/Result',
                data: JSON.stringify({ transaction: t, authority: a, status: s }),
                contentType: 'application/json; charset=utf-8',
                dataType: 'json',
                success: function (res) { handle(res, t, a); },
                error: function (xhr) {
                    const json = xhr && xhr.responseJSON;
                    if (isEnvelope(json)) {
                        handle(json, t, a);
                        return;
                    }
                    renderFailure(firstValidationMessage(json) || GENERIC_ERROR, t, a);
                }
            });
        });
    })();

</script>
