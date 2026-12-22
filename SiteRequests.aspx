<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" Title="درخواست‌های وب‌سایت" %>
<asp:Content ID="SiteRequestsHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-admin.css") %>?v=<%= Constants.Version %>" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/site-requests-v3.css") %>?v=<%= Constants.Version %>" />
</asp:Content>
<asp:Content ID="SiteRequestsBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container" class="container-fluid"><main id="siteRequestsApp" class="studio-admin" dir="rtl" data-base="<%= ResolveUrl("~/") %>" aria-label="درخواست‌های وب‌سایت"></main></div>
</asp:Content>
<asp:Content ID="SiteRequestsScripts" ContentPlaceHolderID="End" runat="server">
<script src="<%= ResolveUrl("~/assets/js/studio-v3/site-requests-v3.js") %>?v=<%= Constants.Version %>"></script>
</asp:Content>
