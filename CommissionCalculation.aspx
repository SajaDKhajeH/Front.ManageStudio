<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" Title="محاسبه و تأیید پورسانت" %>
<asp:Content ID="ExecutionBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
  <div id="kt_content_container" class="container-fluid"><main id="erWorkspace" class="er-ui" data-page="calculation" dir="rtl" aria-label="محاسبه و تأیید پورسانت" data-help-target="er-workspace"><div class="er-panel" role="status">در حال دریافت اطلاعات…</div></main></div>
</asp:Content>
<asp:Content ID="ExecutionScripts" ContentPlaceHolderID="End" runat="server">
  <script src="<%= ResolveUrl("~/assets/js/studio-v3/execution-workspace-v2.js") %>?v=<%=Constants.Version%>"></script>
</asp:Content>
