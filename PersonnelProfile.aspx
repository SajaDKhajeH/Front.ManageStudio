<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" Title="پرونده پرسنل" %>
<asp:Content ID="StaffProfileHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-admin.css") %>?v=<%= Constants.Version %>" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/personnel-profile-v1.css") %>?v=<%= Constants.Version %>" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/two-factor-v3.css") %>?v=<%= Constants.Version %>" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/auth-password-v3.css") %>?v=<%= Constants.Version %>" />
</asp:Content>
<asp:Content ID="StaffProfileBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container" class="container-fluid">
<nav id="profileTabs" class="acu-tabs" role="tablist" aria-label="میز کار من" dir="rtl" hidden><button type="button" role="tab" id="tab-profile" aria-controls="mahyaStaffProfile" aria-selected="true">پرونده من</button><button type="button" role="tab" id="tab-security" aria-controls="securityPanel" aria-selected="false">امنیت حساب</button></nav>
<main id="mahyaStaffProfile" data-base="<%= ResolveUrl("~/") %>" dir="rtl" aria-label="پرونده پرسنل"><p>در حال دریافت اطلاعات…</p></main>
<div id="securityPanel" dir="rtl">
<section id="accountPassword" class="tf-card" hidden><h2>تغییر رمز عبور</h2><div data-acu-body></div></section>
<section id="accountSecurity" class="tf-card" dir="rtl" hidden><h2>امنیت حساب کاربری شما</h2><div class="tf-body" data-tf-body></div></section>
<section id="accountDevices" class="tf-card" hidden><h2>دستگاه‌های فعال</h2><div data-acu-body></div></section>
<section id="accountSignIns" class="tf-card" hidden><h2>ورودهای اخیر</h2><div data-acu-body></div></section>
</div>
</div>
</asp:Content>
<asp:Content ID="StaffProfileScripts" ContentPlaceHolderID="End" runat="server">
<script src="<%= ResolveUrl("~/assets/js/studio-v3/personnel-profile-link.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/personnel-profile-v1.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/two-factor-ui-v3.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/auth-password-v3.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/account-center-v3.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/account-security-v3.js") %>?v=<%= Constants.Version %>"></script>
</asp:Content>
