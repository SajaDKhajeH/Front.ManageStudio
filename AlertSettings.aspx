<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" Title="تنظیمات و قوانین هشدار" %>
<asp:Content ID="AlertSettingsHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-admin.css") %>?v=3" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/components/mahya-alerts-v2.css") %>?v=2.0" />
</asp:Content>
<asp:Content ID="AlertSettingsBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container" class="container-fluid"><section id="mahyaAlertApp" data-view="settings" class="studio-admin" dir="rtl" data-root="<%= ResolveUrl("~/") %>" aria-label="تنظیمات و قوانین هشدار"></section></div>
</asp:Content>
<asp:Content ID="AlertSettingsScripts" ContentPlaceHolderID="End" runat="server">
<script src="<%= ResolveUrl("~/assets/js/alerts/alert-config.js") %>?v=2.0"></script>
<script src="<%= ResolveUrl("~/assets/js/alerts/alert-api.js") %>?v=2.0"></script>
<script src="<%= ResolveUrl("~/assets/js/alerts/alert-engine.js") %>?v=2.1-execution"></script>
<script src="<%= ResolveUrl("~/assets/js/alerts/alert-app.js") %>?v=2.3-settings"></script>
</asp:Content>
