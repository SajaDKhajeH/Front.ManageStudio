<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" Title="پرونده مشتری" %>
<asp:Content ID="ProfileHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-admin.css") %>?v=3" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/customer-profile-v2.css") %>?v=2" />
</asp:Content>
<asp:Content ID="ProfileBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container" class="container-fluid"><main id="mahyaCustomerProfile" dir="rtl" data-base="<%= ResolveUrl("~/") %>" aria-label="پرونده جامع مشتری"><p>در حال دریافت پرونده مشتری…</p></main></div>
</asp:Content>
<asp:Content ID="ProfileScripts" ContentPlaceHolderID="End" runat="server">
<script src="<%= ResolveUrl("~/assets/js/studio-v3/customer-profile-link.js") %>?v=1"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/customer-profile-v2.js") %>?v=2"></script>
</asp:Content>
