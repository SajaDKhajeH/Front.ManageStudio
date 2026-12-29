<%@ Page Title="" Language="C#" ResponseEncoding="utf-8" %>
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8"/><meta http-equiv="Content-Type" content="text/html; charset=utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<title>مدیریت آموزش‌ها | پنل مدیریت سامانه</title>
<link rel="stylesheet" href="../../assets/css/studio-v3/studio-theme.css?v=<%=Constants.Version%>"/><link rel="stylesheet" href="TenantCRM/tenant-crm.css?v=<%=Constants.Version%>"/>
<link rel="stylesheet" href="../../assets/css/components/studio-help.css?v=<%=Constants.Version%>"/>
<link rel="stylesheet" href="TenantCRM/help-admin.css?v=<%=Constants.Version%>"/>
</head>
<body class="crm-body" data-help-page="helpadmin" data-help-nohint>
<main class="crm-shell">
 <header class="crm-top"><div class="crm-topline"><div><div class="crm-eyebrow">پنل مدیریت سامانه · آموزش</div><h1>مدیریت آموزش‌ها</h1><p>آموزش هر صفحه را بنویسید، پیش‌نمایش بگیرید و منتشر کنید؛ همهٔ آتلیه‌ها همان متن را می‌بینند. آتلیه‌ها فقط می‌خوانند و به این صفحه دسترسی ندارند.</p></div><div class="crm-top-actions"><a href="#" data-logout onclick="return false" class="crm-button crm-button--logout" title="خروج از پنل مدیریت">خروج</a></div></div></header>
 <nav class="crm-nav" aria-label="بخش‌های پنل"><a href="ManageTenants.aspx">مشتریان</a><a href="NewTenant.aspx">افزودن مشتری</a><a href="Roles.aspx">نقش‌ها</a><a href="ReleaseNotesAdmin.aspx">به‌روزرسانی‌های سامانه</a><a class="is-active" href="HelpAdmin.aspx">مدیریت آموزش‌ها</a><a href="SupportTickets.aspx">گزارش‌های خطا</a><a href="FaqAdmin.aspx">سوالات متداول</a></nav>
 <div id="helpAdminApp" class="ha-page" dir="rtl">
  <div id="haNotice" class="ha-notice" role="status" aria-live="polite" hidden></div>
  <section id="haListView">
   <div class="ha-toolbar">
    <label>مخاطب <select id="haFilterAudience" data-help-target="ha-filter-audience"><option value="">همه</option><option value="0">کارکنان آتلیه</option><option value="1">پنل مدیریت</option><option value="2">پنل مشتری</option></select></label>
    <label>وضعیت <select id="haFilterStatus" data-help-target="ha-filter-status"><option value="">همه</option><option value="draft">دارای پیش‌نویس</option><option value="incomplete">ناقص</option><option value="unpublished">منتشرنشده</option><option value="broken">هدف خراب</option></select></label>
    <span class="ha-spacer"></span>
    <button type="button" class="ha-btn" id="haNew" data-help-target="ha-new">+ صفحهٔ آموزشی جدید</button>
    <button type="button" class="ha-btn" id="haExport" data-help-target="ha-export">خروجی JSON (پشتیبان)</button>
    <button type="button" class="ha-btn" id="haImportBtn" data-help-target="ha-import">ورود از JSON</button>
    <input type="file" id="haImportFile" accept="application/json,.json" hidden/>
    <label class="ha-inline"><input type="checkbox" id="haImportPublish"/> هنگام ورود، منتشر هم شود</label>
   </div>
   <div id="haListState" class="ha-state" role="status"></div>
   <div class="ha-tablewrap"><table class="ha-table" id="haTable" hidden><thead><tr><th>عنوان</th><th>کلید</th><th>مخاطب</th><th>وضعیت</th><th>مشکلات</th><th>آخرین ویرایش</th><th></th></tr></thead><tbody id="haRows"></tbody></table></div>
  </section>
  <section id="haEditView" hidden></section>
 </div>
</main>
<div id="haPreview" class="ha-modal" role="dialog" aria-modal="true" aria-label="پیش‌نمایش" hidden></div>
<script>window.TENANTCRM_DEMO=false;window.TENANTCRM_API_BASE='<%=Constants.BaseApiUrl%>';</script>
<script charset="utf-8" src="TenantCRM/tenant-crm-common.js?v=<%=Constants.Version%>"></script>
<script charset="utf-8" src="../../assets/js/components/studio-help.js?v=<%=Constants.Version%>" data-api="<%=Constants.BaseApiUrl%>"></script>
<script charset="utf-8" src="TenantCRM/help-admin.js?v=<%=Constants.Version%>"></script>
</body></html>