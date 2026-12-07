<%@ Page Title="" Language="C#" AutoEventWireup="true" CodeFile="ReleaseNotesAdmin.aspx.cs" Inherits="AdakStudio.Admin.ReleaseNotesAdmin" ResponseEncoding="utf-8" %>
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8"/><meta http-equiv="Content-Type" content="text/html; charset=utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<title>مدیریت تازه‌ها | پنل مدیریت سامانه</title>
<link rel="stylesheet" href="TenantCRM/tenant-crm.css?v=2"/>
<link rel="stylesheet" href="../../assets/css/studio-v3/release-notes-v3.css?v=2"/>
</head>
<body class="crm-body">
<main class="crm-shell">
 <header class="crm-top"><div class="crm-topline"><div><div class="crm-eyebrow">پنل مدیریت سامانه · اطلاع‌رسانی</div><h1>مدیریت تازه‌ها</h1><p>متن پیش‌نویس‌ها را ویرایش و منتشر کنید؛ موارد منتشرشده برای همه مجموعه‌ها دیده می‌شود</p></div></div></header>
 <nav class="crm-nav" aria-label="بخش‌های پنل"><a href="ManageTenants.aspx">مشتریان</a><a href="NewTenant.aspx">افزودن مشتری</a><a class="is-active" href="ReleaseNotesAdmin.aspx">تازه‌های سامانه</a><a href="#" data-logout onclick="return false">خروج</a></nav>
 <div id="releaseNotesAdminApp" class="rn-page" dir="rtl">
            <section class="rn-panel rn-filters" aria-label="فیلتر">
                <div class="rn-chips" id="rnaStatuses" role="group" aria-label="وضعیت">
                    <button type="button" class="rn-chip" data-status="1" aria-pressed="true">دارای پیش‌نویس</button>
                    <button type="button" class="rn-chip" data-status="2" aria-pressed="false">دارای منتشرشده</button>
                    <button type="button" class="rn-chip" data-status="3" aria-pressed="false">دارای مخفی</button>
                    <button type="button" class="rn-chip" data-status="" aria-pressed="false">همه</button>
                </div>
            </section>

            <datalist id="rnaAreas">
                <option value="عمومی"></option><option value="نوبت‌دهی"></option><option value="مالی"></option>
                <option value="پیامک و اعلان"></option><option value="پروژه‌ها"></option><option value="مشتریان"></option>
                <option value="باشگاه مشتریان"></option><option value="گزارش‌ها"></option><option value="تنظیمات و دسترسی"></option>
            </datalist>

            <div id="rnaList"></div>

            <div class="rn-loading" id="rnaLoading" role="status" hidden><span class="rn-spinner" aria-hidden="true"></span> در حال دریافت…</div>
            <div class="rn-empty" id="rnaEmpty" hidden><strong>موردی وجود ندارد</strong><span>پیش‌نویس‌ها پس از هر استقرار به‌صورت خودکار ساخته می‌شوند.</span></div>
            <div class="rn-alert" id="rnaError" role="alert" hidden><span id="rnaErrorText"></span><button type="button" class="rn-btn light" id="rnaRetry">تلاش دوباره</button></div>
            <div class="rn-pager" id="rnaPager" hidden>
                <button type="button" class="rn-btn light" id="rnaPrev">قبلی</button>
                <span id="rnaPageInfo"></span>
                <button type="button" class="rn-btn light" id="rnaNext">بعدی</button>
            </div>
 </div>
</main>
<div id="rnaToast" class="rn-toast" role="status" hidden></div>
<script>window.TENANTCRM_DEMO=false;window.TENANTCRM_API_BASE='<%=Constants.BaseApiUrl%>';</script>
<script charset="utf-8" src="TenantCRM/tenant-crm-common.js?v=2"></script>
<script charset="utf-8" src="TenantCRM/release-notes-admin.js?v=1"></script>
</body></html>
