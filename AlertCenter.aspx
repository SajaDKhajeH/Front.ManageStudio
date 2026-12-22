<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" Title="مرکز هشدارهای هوشمند" %>
<asp:Content ID="AlertHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-admin.css") %>?v=<%= Constants.Version %>" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/components/mahya-alerts-v2.css") %>?v=<%= Constants.Version %>" />
</asp:Content>
<asp:Content ID="AlertBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container" class="container-fluid"><section id="mahyaAlertApp" class="studio-admin" dir="rtl" data-root="<%= ResolveUrl("~/") %>" aria-label="مرکز هشدارهای هوشمند" data-help-target="alert-app"></section></div>
</asp:Content>
<asp:Content ID="AlertScripts" ContentPlaceHolderID="End" runat="server">
<script src="<%= ResolveUrl("~/assets/js/alerts/alert-engine.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/alerts/alert-app.js") %>?v=<%= Constants.Version %>"></script>
</asp:Content>
