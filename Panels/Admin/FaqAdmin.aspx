<%@ Page Language="C#" ResponseEncoding="utf-8" %>
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<title>سوالات متداول | پنل مدیریت سامانه</title>
<link rel="stylesheet" href="../../assets/css/studio-v3/studio-theme.css?v=<%=Constants.Version%>"/><link rel="stylesheet" href="TenantCRM/tenant-crm.css?v=<%=Constants.Version%>"/>
<link rel="stylesheet" href="TenantCRM/support-tickets-admin.css?v=<%=Constants.Version%>"/><link rel="stylesheet" href="TenantCRM/faq-admin.css?v=<%=Constants.Version%>"/>
<link rel="stylesheet" href="../../assets/css/components/studio-help.css?v=<%=Constants.Version%>"/>
</head>
<body class="crm-body">
<main class="crm-shell">
 <header class="crm-top"><div class="crm-topline"><div><div class="crm-eyebrow">پنل مدیریت سامانه · پشتیبانی</div><h1>سوالات متداول</h1><p>سوال‌هایی که کارکنان آتلیه‌ها با دکمهٔ «سوالی دارید؟» می‌بینند، و سوال‌هایی که جوابشان را پیدا نکردند</p></div><div class="crm-top-actions"><a href="#" data-logout onclick="return false" class="crm-button crm-button--logout" title="خروج از پنل مدیریت"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>خروج</a></div></div></header>
 <nav class="crm-nav" aria-label="بخش‌های پنل"><a href="ManageTenants.aspx">مشتریان</a><a href="NewTenant.aspx">افزودن مشتری</a><a href="Roles.aspx">نقش‌ها</a><a href="ReleaseNotesAdmin.aspx">به‌روزرسانی‌های سامانه</a><a href="HelpAdmin.aspx">مدیریت آموزش‌ها</a><a href="SupportTickets.aspx">گزارش‌های خطا</a><a class="is-active" href="FaqAdmin.aspx">سوالات متداول</a></nav>
 <div id="faqAdminApp" class="st-page">
  <div class="fq-tabs" role="tablist" aria-label="بخش‌ها">
   <button type="button" class="st-btn" role="tab" id="fqTabAsked" aria-controls="fqAsked" data-help-target="fq-tab-asked">سوال‌های کاربران <span class="st-badge" id="fqWaiting" hidden></span></button>
   <button type="button" class="st-btn" role="tab" id="fqTabItems" aria-controls="fqItems" data-help-target="fq-tab-items">سوالات متداول</button>
   <button type="button" class="st-btn" role="tab" id="fqTabCategories" aria-controls="fqCategories" data-help-target="fq-tab-categories">دسته‌ها</button>
  </div>
  <div class="st-alert" id="fqError" role="alert" hidden></div>
  <p class="st-message ok" id="fqDone" role="status"></p>

  <section class="st-panel" id="fqAsked" role="tabpanel" aria-labelledby="fqTabAsked" hidden>
   <p class="st-muted">این‌ها را کاربران پرسیده‌اند چون جوابشان را پیدا نکردند. جواب بدهید، یا سوال را مرتب کنید و به سوالات متداول اضافه کنید.</p>
   <div class="st-actions st-start">
    <label class="fq-inline"><span>نمایش</span><select id="fqAskedFilter" data-help-target="fq-asked-filter"><option value="true">منتظر پاسخ</option><option value="">همه</option></select></label>
    <button type="button" class="st-btn" id="fqAskedRefresh">تازه‌سازی</button>
   </div>
   <div class="st-table-wrap" data-help-target="fq-asked-table"><table><thead><tr><th>کد</th><th>سوال</th><th>آتلیه</th><th>سوال‌کننده</th><th>وضعیت</th><th>زمان</th></tr></thead><tbody id="fqAskedRows"></tbody></table></div>
   <p class="st-muted" id="fqAskedState" role="status"></p>
   <div class="st-actions st-start"><button type="button" class="st-btn" id="fqPrev">قبلی</button><span id="fqPageInfo"></span><button type="button" class="st-btn" id="fqNext">بعدی</button></div>
  </section>

  <section class="st-panel" id="fqItems" role="tabpanel" aria-labelledby="fqTabItems" hidden>
   <div class="st-grid">
    <label><span>دسته</span><select id="fqCategory" data-help-target="fq-category"></select></label>
    <label><span>جستجو</span><input type="search" id="fqSearch" placeholder="بخشی از سوال، جواب یا کلمهٔ هم‌معنی" data-help-target="fq-search"/></label>
   </div>
   <div class="st-actions st-start"><button type="button" class="st-btn primary" id="fqNew" data-help-target="fq-new">سوال جدید</button><span class="st-muted" id="fqItemsState" role="status"></span></div>
   <div class="st-table-wrap"><table><thead><tr><th>سوال</th><th>دسته</th><th>وضعیت</th><th>آخرین تغییر</th><th>ترتیب</th></tr></thead><tbody id="fqItemRows"></tbody></table></div>
   <p class="st-muted">برای جابه‌جا کردن سوال‌ها، یک دسته را انتخاب کنید و جستجو را خالی بگذارید.</p>
  </section>

  <section class="st-panel" id="fqCategories" role="tabpanel" aria-labelledby="fqTabCategories" hidden>
   <p class="st-muted">دسته‌ها به همین ترتیب در «مرکز راهنما» دیده می‌شوند. دستهٔ خاموش و سوال‌هایش به کاربران نشان داده نمی‌شود.</p>
   <ul class="fq-categories" id="fqCategoryRows"></ul>
   <form class="st-actions st-start" id="fqCategoryForm"><label class="fq-inline"><span>دستهٔ جدید</span><input type="text" id="fqCategoryTitle" maxlength="60" data-help-target="fq-category-new"/></label><button type="submit" class="st-btn primary">افزودن دسته</button></form>
  </section>

  <dialog class="st-dialog" id="fqTicket" aria-labelledby="fqTicketTitle">
   <h2 id="fqTicketTitle"></h2>
   <dl id="fqTicketFields"></dl>
   <ul class="st-thread" id="fqThread" aria-label="گفت‌وگو"></ul>
   <div class="st-grid" id="fqReplyBox"><label class="st-wide"><span>پاسخ به سوال‌کننده</span><textarea id="fqReply" rows="4" maxlength="4000"></textarea></label></div>
   <p class="st-message" id="fqTicketMessage" role="status"></p>
   <div class="st-actions">
    <button type="button" class="st-btn" data-close>بستن پنجره</button>
    <button type="button" class="st-btn" id="fqTicketClose">پایان بدون پاسخ</button>
    <button type="button" class="st-btn" id="fqTicketAdd">افزودن به سوالات متداول</button>
    <button type="button" class="st-btn primary" id="fqTicketReply">ارسال پاسخ</button>
   </div>
  </dialog>

  <dialog class="st-dialog" id="fqEditor" aria-labelledby="fqEditorTitle">
   <form id="fqForm" novalidate>
    <h2 id="fqEditorTitle"></h2>
    <div class="st-grid">
     <label class="st-wide"><span>سوال، با زبان خود کاربر</span><input type="text" id="fqQuestion" maxlength="200" placeholder="مثلاً: چطور خدماتم را اضافه کنم؟"/></label>
     <label class="st-wide"><span>دسته</span><select id="fqItemCategory"></select></label>
     <label class="st-wide"><span>جواب کوتاه (متن ساده؛ هر خط جدا نشان داده می‌شود)</span><textarea id="fqAnswer" rows="6" maxlength="2000"></textarea></label>
     <label class="st-wide"><span>کلمه‌های هم‌معنی برای جستجو (کاربر آن‌ها را نمی‌بیند؛ با ویرگول جدا کنید)</span><input type="text" id="fqKeywords" maxlength="500" placeholder="محصول، کالا، پکیج"/></label>
    </div>
    <fieldset class="fq-links"><legend>دکمه‌های رفتن به صفحه (حداکثر ۴)</legend><div id="fqLinks"></div><button type="button" class="st-btn" id="fqLinkAdd">افزودن دکمه</button>
     <p class="st-muted">نشانی، نام صفحهٔ پنل است؛ مثل <bdi dir="ltr">Products.aspx</bdi> یا <bdi dir="ltr">BasicData.aspx?type=85</bdi>.</p><datalist id="fqPages"></datalist></fieldset>
    <div class="st-actions st-start">
     <label class="st-check"><input type="checkbox" id="fqPopular"/> در «سوال‌های پرتکرار» باشد</label>
     <label class="st-check"><input type="checkbox" id="fqActive"/> به کاربران نشان داده شود</label>
     <label class="st-check" id="fqNotifyBox"><input type="checkbox" id="fqNotify"/> همین جواب برای سوال‌کننده هم فرستاده شود</label>
    </div>
    <p class="st-message" id="fqEditorMessage" role="status"></p>
    <div class="st-actions"><button type="button" class="st-btn fq-danger" id="fqDelete">حذف سوال</button><button type="button" class="st-btn" data-close>انصراف</button><button type="submit" class="st-btn primary" id="fqSave">ذخیره</button></div>
   </form>
  </dialog>
 </div>
</main>
<script>window.TENANTCRM_DEMO=false;window.TENANTCRM_API_BASE='<%=Constants.BaseApiUrl%>';</script>
<script charset="utf-8" src="TenantCRM/tenant-crm-common.js?v=<%=Constants.Version%>"></script>
<script charset="utf-8" src="TenantCRM/faq-admin.js?v=<%=Constants.Version%>"></script>
<script charset="utf-8" src="../../assets/js/components/studio-help.js?v=<%=Constants.Version%>" data-api="<%=Constants.BaseApiUrl%>"></script>
</body></html>
