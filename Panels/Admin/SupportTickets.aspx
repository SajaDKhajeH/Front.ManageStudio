<%@ Page Language="C#" ResponseEncoding="utf-8" %>
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<title>گزارش‌های خطا | پنل مدیریت سامانه</title>
<link rel="stylesheet" href="../../assets/css/studio-v3/studio-theme.css?v=<%=Constants.Version%>"/><link rel="stylesheet" href="TenantCRM/tenant-crm.css?v=<%=Constants.Version%>"/>
<link rel="stylesheet" href="TenantCRM/support-tickets-admin.css?v=<%=Constants.Version%>"/>
<link rel="stylesheet" href="../../assets/css/components/studio-help.css?v=<%=Constants.Version%>"/>
</head>
<body class="crm-body">
<main class="crm-shell">
 <header class="crm-top"><div class="crm-topline"><div><div class="crm-eyebrow">پنل مدیریت سامانه · پشتیبانی</div><h1>گزارش‌های خطا</h1><p>گزارش‌هایی که پرسنل آتلیه‌ها از داخل سامانه فرستاده‌اند</p></div><div class="crm-top-actions"><a href="#" data-logout onclick="return false" class="crm-button crm-button--logout" title="خروج از پنل مدیریت"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>خروج</a></div></div></header>
 <nav class="crm-nav" aria-label="بخش‌های پنل"><a href="ManageTenants.aspx">مشتریان</a><a href="NewTenant.aspx">افزودن مشتری</a><a href="Roles.aspx">نقش‌ها</a><a href="ReleaseNotesAdmin.aspx">به‌روزرسانی‌های سامانه</a><a href="HelpAdmin.aspx">مدیریت آموزش‌ها</a><a class="is-active" href="SupportTickets.aspx">گزارش‌های خطا</a><a href="FaqAdmin.aspx">سوالات متداول</a></nav>
 <div id="supportAdminApp" class="st-page">
  <div class="st-alert" id="stError" role="alert" hidden></div>

  <section class="st-panel" aria-labelledby="stNotifyHeading">
   <h2 id="stNotifyHeading">اطلاع‌رسانی گزارش جدید</h2>
   <p class="st-muted" id="stNotifyState"></p>
   <div class="st-grid">
    <label><span>کانال فعال</span><select id="stChannel" data-help-target="st-channel"><option value="0">خاموش</option><option value="1">تلگرام</option><option value="2">ایتا</option></select></label>
    <label><span>شناسه‌ی مقصد تلگرام</span><input type="text" id="stTelegramChat" dir="ltr" maxlength="64" placeholder="-1001234567890 یا @channel"/></label>
    <label><span>شناسه‌ی مقصد ایتا</span><input type="text" id="stEitaaChat" dir="ltr" maxlength="64" placeholder="شناسه‌ی کانال در ایتایار"/></label>
   </div>
   <div class="st-actions">
    <button type="button" class="st-btn" data-test="1">پیام آزمایشی تلگرام</button>
    <button type="button" class="st-btn" data-test="2">پیام آزمایشی ایتا</button>
    <button type="button" class="st-btn primary" id="stSaveNotify" data-help-target="st-save">ذخیره</button>
   </div>
   <p class="st-message" id="stNotifyMessage" role="status"></p>
  </section>

  <section class="st-panel" aria-labelledby="stListHeading">
   <h2 id="stListHeading">گزارش‌ها <span class="st-badge" id="stNewCount" hidden></span></h2>
   <div class="st-grid">
    <label><span>وضعیت</span><select id="stFilterStatus" data-help-target="st-status"><option value="">همه</option></select></label>
    <label><span>شدت</span><select id="stFilterSeverity" data-help-target="st-severity"><option value="">همه</option></select></label>
   </div>
   <div class="st-actions st-start">
    <button type="button" class="st-btn" id="stTenantChip" hidden></button>
    <button type="button" class="st-btn" id="stRefresh" data-help-target="st-refresh">تازه‌سازی</button>
   </div>
   <div class="st-table-wrap"><table><thead><tr><th>کد</th><th>آتلیه</th><th>گزارش‌دهنده</th><th>شرح</th><th>شدت</th><th>وضعیت</th><th>زمان</th></tr></thead><tbody id="stRows"></tbody></table></div>
   <p class="st-muted" id="stListState" role="status"></p>
   <div class="st-actions st-start"><button type="button" class="st-btn" id="stPrev">قبلی</button><span id="stPageInfo"></span><button type="button" class="st-btn" id="stNext">بعدی</button></div>
  </section>

  <dialog class="st-dialog" id="stDetail" aria-labelledby="stDetailTitle">
   <h2 id="stDetailTitle"></h2>
   <dl id="stFields"></dl>
   <div class="st-images" id="stImages"></div>
   <ul class="st-thread" id="stThread" aria-label="گفت‌وگو"></ul>
   <div class="st-grid">
    <label class="st-wide"><span>پیام</span><textarea id="stReply" rows="3" maxlength="4000"></textarea></label>
   </div>
   <div class="st-actions">
    <label class="st-check"><input type="checkbox" id="stInternal"/> یادداشت داخلی (آتلیه آن را نمی‌بیند)</label>
    <button type="button" class="st-btn primary" id="stSendReply">ارسال پیام</button>
   </div>
   <div class="st-grid">
    <label><span>وضعیت</span><select id="stStatus"></select></label>
    <label class="st-wide"><span>توضیح وضعیت — به آتلیه نمایش داده می‌شود (برای «رد شد» و «تکراری» لازم است)</span><textarea id="stNote" rows="2" maxlength="1000"></textarea></label>
   </div>
   <p class="st-message" id="stDetailMessage" role="status"></p>
   <div class="st-actions"><button type="button" class="st-btn" id="stClose">بستن پنجره</button><button type="button" class="st-btn primary" id="stSaveStatus">ثبت وضعیت</button></div>
  </dialog>
 </div>
</main>
<script>window.TENANTCRM_DEMO=false;window.TENANTCRM_API_BASE='<%=Constants.BaseApiUrl%>';</script>
<script charset="utf-8" src="TenantCRM/tenant-crm-common.js?v=2"></script>
<script charset="utf-8" src="TenantCRM/support-tickets-admin.js?v=<%=Constants.Version%>"></script>
<script charset="utf-8" src="../../assets/js/components/studio-help.js?v=<%=Constants.Version%>" data-api="<%=Constants.BaseApiUrl%>"></script>
</body></html>
