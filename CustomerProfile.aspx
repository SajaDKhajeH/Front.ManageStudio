<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" Title="پرونده مشتری" %>
<asp:Content ID="ProfileHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-admin.css") %>?v=<%= Constants.Version %>" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/customer-profile-v2.css") %>?v=<%= Constants.Version %>" />
</asp:Content>
<asp:Content ID="ProfileBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container" class="container-fluid"><main id="mahyaCustomerProfile" dir="rtl" data-base="<%= ResolveUrl("~/") %>" aria-label="پرونده جامع مشتری" data-help-target="cp-root"><p>در حال دریافت پرونده مشتری…</p></main></div>
</asp:Content>
<asp:Content ID="ProfileScripts" ContentPlaceHolderID="End" runat="server">
<%-- customer-profile-link.js comes from the master page --%>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/customer-profile-actions.js") %>?v=<%= Constants.Version %>"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/customer-profile-v2.js") %>?v=<%= Constants.Version %>"></script>
</asp:Content>
