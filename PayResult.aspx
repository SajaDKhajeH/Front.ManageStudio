<%@ Page Language="C#" AutoEventWireup="true" %>

<!DOCTYPE html>

<html lang="fa" direction="rtl" dir="rtl" style="direction: rtl">
<head>
    <base href="../../../">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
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
    <link href="assets/css/customer/customer-public.css?v=<%=Constants.Version%>" rel="stylesheet" type="text/css" />
</head>
<body>
    <div class="payment-container">
        <img src="<%Response.Write(SpecialStudio.Logo); %>" alt="لوگوی آتلیه" class="payment-logo">
        <h1 class="studio-name"><%Response.Write(SpecialStudio.StudioName); %></h1>
        <hr>
        <div id="divMain">

        </div>
        <a class="cp-panel-link" href="/panel">ورود به پنل مشتری</a>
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

        function el(tag, cls, value) {
            const node = document.createElement(tag);
            if (cls) node.className = cls;
            if (value !== undefined) node.textContent = value; // text only — never markup
            return node;
        }

        function icon(ok) {
            const NS = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(NS, 'svg');
            const attrs = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
            Object.keys(attrs).forEach(function (k) { svg.setAttribute(k, attrs[k]); });
            const path = document.createElementNS(NS, 'path');
            path.setAttribute('d', ok ? 'm5 12.5 4.5 4.5L19 7.5' : 'M7 7l10 10M17 7 7 17');
            svg.appendChild(path);
            const tile = el('span', 'payment-result-icon ' + (ok ? 'is-success' : 'is-error'));
            tile.setAttribute('aria-hidden', 'true');
            tile.appendChild(svg);
            return tile;
        }

        function render(ok, title, rows) {
            const list = el('dl', 'payment-result-rows');
            rows.forEach(function (row) {
                const line = el('div');
                line.append(el('dt', '', row[0]), el('dd', '', text(row[1])));
                list.appendChild(line);
            });
            document.getElementById('divMain').replaceChildren(icon(ok), el('h2', 'payment-result-title ' + (ok ? 'is-success' : 'is-error'), title), list);
        }

        function renderFailure(message, trackingCode, transactionId) {
            render(false, text(message || GENERIC_ERROR), [
                ['شماره پیگیری', trackingCode],
                ['شناسه تراکنش', transactionId]
            ]);
        }

        function renderSuccess(d) {
            render(true, 'پرداخت موفق', [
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
