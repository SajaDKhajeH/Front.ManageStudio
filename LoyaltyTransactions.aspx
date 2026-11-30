<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="assets/css/loyalty-club-v1.css?v=2" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/components/mahya-loyalty-layout.css") %>?v=1.1" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="lc-app" class="lc-app" data-page="transactions" dir="rtl" aria-label="باشگاه مشتریان"></div>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="server">
<script src="assets/js/loyalty/loyalty-config.js?v=3"></script>
<script src="assets/js/loyalty/loyalty-feature.js?v=3"></script>
<script src="assets/js/loyalty/loyalty-app.js?v=3"></script>
</asp:Content>
