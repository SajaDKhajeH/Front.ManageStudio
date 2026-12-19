<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" Title="پاسخ‌ها و پرونده‌های پیگیری" %>
<asp:Content ID="SurveyHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-v3/studio-admin.css") %>?v=3" />
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-survey.css") %>?v=<%Response.Write(Constants.Version); %>" />
</asp:Content>
<asp:Content ID="SurveyBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container" class="container-fluid"><section class="studio-admin sv-app" id="sv-app" data-page="responses" data-demo="0" dir="rtl" aria-label="پاسخ‌ها و پیگیری" data-help-target="sv-app"></section></div>
</asp:Content>
<asp:Content ID="SurveyScript" ContentPlaceHolderID="End" runat="server">
<script src="<%= ResolveUrl("~/assets/js/survey/survey-config.js") %>?v=<%=Constants.Version%>"></script>
<script src="<%= ResolveUrl("~/assets/js/survey/survey-api.js") %>?v=<%=Constants.Version%>"></script>
<script>window.StudioSurveyConfig.demo=false;window.StudioSurveyConfig.basePath=<%= System.Web.HttpUtility.JavaScriptStringEncode(ResolveUrl("~/"), true) %>;</script>
<script src="<%= ResolveUrl("~/assets/js/survey/survey-engine.js") %>?v=<%=Constants.Version%>"></script>
<script src="<%= ResolveUrl("~/assets/js/survey/survey-app.js") %>?v=<%=Constants.Version%>"></script>
</asp:Content>
