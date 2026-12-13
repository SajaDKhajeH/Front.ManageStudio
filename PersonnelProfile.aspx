<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" Title="پرونده پرسنل" %>
<asp:Content ID="StaffProfileHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-admin.css") %>?v=3" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/personnel-profile-v1.css") %>?v=1" />
</asp:Content>
<asp:Content ID="StaffProfileBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container" class="container-fluid"><main id="mahyaStaffProfile" data-base="<%= ResolveUrl("~/") %>" dir="rtl" aria-label="پرونده پرسنل"><p>در حال دریافت اطلاعات…</p></main></div>
</asp:Content>
<asp:Content ID="StaffProfileScripts" ContentPlaceHolderID="End" runat="server">
<script src="<%= ResolveUrl("~/assets/js/studio-v3/personnel-profile-link.js") %>?v=1"></script>
<script src="<%= ResolveUrl("~/assets/js/studio-v3/personnel-profile-v1.js") %>?v=1"></script>
</asp:Content>
