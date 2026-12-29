<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" Title="مرکز راهنما" %>
<asp:Content ID="HelpHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/components/studio-help.css") %>?v=<%= Constants.Version %>" />
</asp:Content>
<asp:Content ID="HelpBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container" class="container-fluid"><main id="helpCenterApp" class="sh-center" dir="rtl" aria-label="مرکز راهنما">
<header class="st-header"><div class="st-header-title"><span class="st-header-icon" aria-hidden="true"><span class="st-i st-i-help" aria-hidden="true"></span></span><div><p class="st-crumb">مدیریت آتلیه / مرکز راهنما</p><h1>مرکز راهنما</h1><p>جواب سوال‌های پرتکرار و آموزش همهٔ بخش‌ها. در هر صفحه هم با دکمهٔ «سوالی دارید؟» یا کلید F1 همین‌ها را دارید.</p></div></div></header>
<form class="sh-search sh-root" id="hcSearch" role="search" data-help-target="hc-search"><input id="hcQuery" type="search" maxlength="100" placeholder="سوالتان را بنویسید، مثلاً: چطور فاکتور ثبت کنم" aria-label="سوالتان را بنویسید" /><button class="sh-btn primary" type="submit">جستجو</button></form>
<div id="hcStatus" role="status" aria-live="polite" class="sh-sub"></div>
<div id="hcHits" class="sh-root"></div>
<div id="hcAll">
<h2 class="sh-part">سوالات متداول</h2>
<div id="hcFaq" class="sh-center-grid sh-faq-grid sh-root" data-help-target="hc-faq"></div>
<h2 class="sh-part">آموزش صفحه‌ها</h2>
<div id="hcGrid" class="sh-center-grid" data-help-target="hc-grid"></div>
</div>
</main></div>
</asp:Content>
<asp:Content ID="HelpScripts" ContentPlaceHolderID="End" runat="server">
<script src="<%= ResolveUrl("~/assets/js/studio-v3/help-center-v3.js") %>?v=<%= Constants.Version %>"></script>
</asp:Content>