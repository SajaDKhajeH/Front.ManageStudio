<%@ Page Language="C#" ResponseEncoding="utf-8" %>
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<title>نقش‌ها | پنل مدیریت سامانه</title>
<link rel="stylesheet" href="../../assets/css/studio-v3/studio-theme.css?v=<%=Constants.Version%>"/><link rel="stylesheet" href="TenantCRM/tenant-crm.css?v=<%=Constants.Version%>"/>
<link rel="stylesheet" href="TenantCRM/support-tickets-admin.css?v=<%=Constants.Version%>"/><link rel="stylesheet" href="TenantCRM/roles-admin.css?v=<%=Constants.Version%>"/>
<link rel="stylesheet" href="../../assets/css/components/studio-help.css?v=<%=Constants.Version%>"/>
</head>
<body class="crm-body">
<main class="crm-shell">
 <header class="crm-top"><div class="crm-topline"><div><div class="crm-eyebrow">پنل مدیریت سامانه · مشتریان</div><h1>نقش‌های پرسنل</h1><p>نقش تازه بسازید و تعیین کنید هر نقش را کدام مشتری‌ها داشته باشند</p></div><div class="crm-top-actions"><a href="#" data-logout onclick="return false" class="crm-button crm-button--logout" title="خروج از پنل مدیریت"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>خروج</a></div></div></header>
 <nav class="crm-nav" aria-label="بخش‌های پنل"><a href="ManageTenants.aspx">مشتریان</a><a href="NewTenant.aspx">افزودن مشتری</a><a class="is-active" href="Roles.aspx">نقش‌ها</a><a href="ReleaseNotesAdmin.aspx">به‌روزرسانی‌های سامانه</a><a href="HelpAdmin.aspx">مدیریت آموزش‌ها</a><a href="SupportTickets.aspx">گزارش‌های خطا</a><a href="FaqAdmin.aspx">سوالات متداول</a></nav>
 <div id="rolesAdminApp" class="st-page">
  <div class="st-alert" id="raError" role="alert" hidden></div>
  <p class="st-message ok" id="raDone" role="status"></p>
  <section class="st-panel" aria-labelledby="raOwnTitle">
   <div class="ra-heading"><div><h2 id="raOwnTitle">نقش‌هایی که شما ساخته‌اید</h2><p class="st-muted">نقش تازه به پرسنل داده می‌شود و می‌تواند در تیم پروژه ستون و نرخ حقوق داشته باشد، ولی به‌تنهایی ورود به پنل ندارد.</p></div><button type="button" class="st-btn primary" id="raNew" data-help-target="ra-new">نقش جدید</button></div>
   <div class="st-table-wrap" id="raOwnWrap" hidden><table><thead><tr><th>نقش</th><th>ستون تیم پروژه</th><th>مشتری‌ها</th><th>پرسنل دارای نقش</th><th>وضعیت</th></tr></thead><tbody id="raOwnRows"></tbody></table></div>
   <p class="st-muted" id="raOwnState" role="status">در حال دریافت…</p>
  </section>
  <section class="st-panel" aria-labelledby="raBuiltTitle">
   <h2 id="raBuiltTitle">نقش‌های آمادهٔ سامانه</h2>
   <p class="st-muted">عنوان این نقش‌ها ثابت است. نقشی را که همهٔ مشتری‌ها ندارند بزنید تا مشتری‌هایش را انتخاب کنید.</p>
   <div class="st-table-wrap" data-help-target="ra-built"><table><thead><tr><th>نقش</th><th>ستون تیم پروژه</th><th>مشتری‌ها</th><th>پرسنل دارای نقش</th></tr></thead><tbody id="raBuiltRows"></tbody></table></div>
  </section>

  <dialog class="st-dialog" id="raEditor" aria-labelledby="raEditorTitle">
   <form id="raForm" novalidate>
    <h2 id="raEditorTitle"></h2>
    <div id="raCustomFields">
     <div class="st-grid"><label class="st-wide"><span>عنوان نقش (همهٔ مشتری‌هایی که این نقش را دارند همین عنوان را می‌بینند)</span><input type="text" id="raTitle" maxlength="59" placeholder="مثلاً: چهره‌پرداز" autocomplete="off"/></label></div>
     <label class="st-check ra-line"><input type="checkbox" id="raColumn"/> در تیم پروژه ستون داشته باشد (برای نرخ حقوق هم لازم است؛ برای هر مشتری در «مشتریان» جدا قابل تغییر است)</label>
     <fieldset class="ra-box"><legend>چه مشتری‌هایی این نقش را داشته باشند؟</legend>
      <label class="st-check ra-line"><input type="radio" name="raScope" id="raScopeSome" value="some"/> مشتری‌های انتخابی</label>
      <label class="st-check ra-line"><input type="radio" name="raScope" id="raScopeAll" value="all"/> همهٔ مشتری‌ها، حتی مشتری‌های بعدی</label>
     </fieldset>
    </div>
    <fieldset class="ra-box" id="raTenantBox"><legend>مشتری‌ها <span id="raCount"></span></legend>
     <div class="ra-tools"><input type="search" id="raSearch" placeholder="جستجوی نام مشتری" aria-label="جستجوی نام مشتری"/><button type="button" class="st-btn" id="raAll">انتخاب همه</button><button type="button" class="st-btn" id="raNone">هیچ‌کدام</button></div>
     <div class="ra-tenants" id="raTenants"></div>
     <p class="st-muted" id="raTenantState" role="status"></p>
    </fieldset>
    <p class="st-message" id="raMessage" role="status"></p>
    <div class="st-actions"><button type="button" class="st-btn ra-danger" id="raRemove"></button><button type="button" class="st-btn" data-close>انصراف</button><button type="submit" class="st-btn primary" id="raSave">ذخیره</button></div>
   </form>
  </dialog>
 </div>
</main>
<script>window.TENANTCRM_DEMO=false;window.TENANTCRM_API_BASE='<%=Constants.BaseApiUrl%>';</script>
<script charset="utf-8" src="TenantCRM/tenant-crm-common.js?v=<%=Constants.Version%>"></script>
<script charset="utf-8" src="TenantCRM/roles-admin.js?v=<%=Constants.Version%>"></script>
<script charset="utf-8" src="../../assets/js/components/studio-help.js?v=<%=Constants.Version%>" data-api="<%=Constants.BaseApiUrl%>"></script>
</body></html>
