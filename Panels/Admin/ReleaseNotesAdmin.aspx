<%@ Page Title="" Language="C#" AutoEventWireup="true" CodeFile="ReleaseNotesAdmin.aspx.cs" Inherits="AdakStudio.Admin.ReleaseNotesAdmin" ResponseEncoding="utf-8" %>
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8"/><meta http-equiv="Content-Type" content="text/html; charset=utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<title>مدیریت به‌روزرسانی‌ها | پنل مدیریت سامانه</title>
<link rel="stylesheet" href="../../assets/css/studio-v3/studio-theme.css?v=<%=Constants.Version%>"/><link rel="stylesheet" href="TenantCRM/tenant-crm.css?v=<%=Constants.Version%>"/>
<link rel="stylesheet" href="../../assets/css/studio-v3/release-notes-v3.css?v=<%=Constants.Version%>"/>
<link rel="stylesheet" href="../../assets/css/components/studio-help.css?v=<%=Constants.Version%>"/>
</head>
<body class="crm-body">
<main class="crm-shell">
 <header class="crm-top"><div class="crm-topline"><div><div class="crm-eyebrow">پنل مدیریت سامانه · اطلاع‌رسانی</div><h1>مدیریت به‌روزرسانی‌ها</h1><p>به‌روزرسانی‌ها را بنویسید و منتشر کنید؛ موارد منتشرشده برای همه مجموعه‌ها دیده می‌شود</p></div><div class="crm-top-actions"><a href="#" data-logout onclick="return false" class="crm-button crm-button--logout" title="خروج از پنل مدیریت"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>خروج</a></div></div></header>
 <nav class="crm-nav" aria-label="بخش‌های پنل"><a href="ManageTenants.aspx">مشتریان</a><a href="NewTenant.aspx">افزودن مشتری</a><a href="Roles.aspx">نقش‌ها</a><a class="is-active" href="ReleaseNotesAdmin.aspx">به‌روزرسانی‌های سامانه</a><a href="HelpAdmin.aspx">مدیریت آموزش‌ها</a><a href="SupportTickets.aspx">گزارش‌های خطا</a><a href="FaqAdmin.aspx">سوالات متداول</a></nav>
 <div id="releaseNotesAdminApp" class="rn-page" dir="rtl">
            <section class="rn-panel rn-replica-note" id="rnaReplica" role="status" hidden>
                <div>
                    <strong>به‌روزرسانی‌ها در این محیط از مرحلهٔ آزمایشی (stage) دریافت می‌شوند</strong>
                    <p>متن‌ها را در پنل stage ویرایش و منتشر کنید؛ به‌طور خودکار هر ۱۵ دقیقه (یا با دکمهٔ روبه‌رو) اینجا هم به‌روز می‌شوند. فقط مواردی نمایش داده می‌شوند که نسخهٔ آن‌ها روی این محیط آمده باشد.</p>
                </div>
                <button type="button" class="rn-btn primary" id="rnaSync">همگام‌سازی همین حالا</button>
            </section>

            <section class="rn-panel" id="rnaNew" aria-labelledby="rnaNewHeading">
                <div class="rn-day-head"><h2 id="rnaNewHeading">مورد جدید</h2></div>
                <div class="rn-edit-grid rn-new-grid">
                    <label class="rn-field rn-field-title"><span>عنوان</span><input type="text" id="rnaNewTitle" maxlength="200" placeholder="مثلاً امکان تنظیم ساعت ارسال پیامک یادآوری" data-help-target="rna-new"/></label>
                    <label class="rn-field"><span>دسته</span><select id="rnaNewCategory"><option value="1">امکانات جدید</option><option value="2">بهبودها</option><option value="3">رفع اشکال</option></select></label>
                    <label class="rn-field"><span>بخش</span><input type="text" id="rnaNewArea" maxlength="50" list="rnaAreas" value="عمومی"/></label>
                    <label class="rn-field rn-field-description"><span>توضیح (اختیاری)</span><textarea id="rnaNewDescription" maxlength="2000" rows="3"></textarea></label>
                </div>
                <p class="rn-master-hint" id="rnaMasterHint" hidden>مورد جدیدی که اینجا اضافه می‌کنید فقط روی stage می‌ماند و به محیط اصلی نمی‌رود. برای اینکه در محیط اصلی هم دیده شود، باید همراه تغییر برنامه ثبت شود (از توسعه‌دهنده بخواهید).</p>
                <div class="rn-actions rn-new-actions">
                    <button type="button" class="rn-btn light" data-action="new-draft">ذخیره پیش‌نویس</button>
                    <button type="button" class="rn-btn primary" data-action="new-publish">انتشار</button>
                </div>
            </section>

            <section class="rn-panel rn-filters" aria-label="فیلتر">
                <div class="rn-chips" id="rnaStatuses" role="group" aria-label="وضعیت" data-help-target="rna-statuses">
                    <button type="button" class="rn-chip" data-status="1" aria-pressed="false">دارای پیش‌نویس</button>
                    <button type="button" class="rn-chip" data-status="2" aria-pressed="false">دارای منتشرشده</button>
                    <button type="button" class="rn-chip" data-status="3" aria-pressed="false">دارای مخفی</button>
                    <button type="button" class="rn-chip" data-status="" aria-pressed="true">همه</button>
                </div>
            </section>

            <datalist id="rnaAreas" data-help-target="rna-areas">
                <option value="عمومی"></option><option value="نوبت‌دهی"></option><option value="مالی"></option>
                <option value="پیامک و اعلان"></option><option value="پروژه‌ها"></option><option value="مشتریان"></option>
                <option value="باشگاه مشتریان"></option><option value="گزارش‌ها"></option><option value="تنظیمات و دسترسی"></option>
            </datalist>

            <div id="rnaList"></div>

            <div class="rn-loading" id="rnaLoading" role="status" hidden><span class="rn-spinner" aria-hidden="true"></span> در حال دریافت…</div>
            <div class="rn-empty" id="rnaEmpty" hidden><strong>موردی وجود ندارد</strong><span>اولین مورد را از فرم بالا ثبت کنید.</span></div>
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
<script charset="utf-8" src="TenantCRM/release-notes-admin.js?v=<%=Constants.Version%>"></script>
<script charset="utf-8" src="../../assets/js/components/studio-help.js?v=<%=Constants.Version%>" data-api="<%=Constants.BaseApiUrl%>"></script>
</body></html>
