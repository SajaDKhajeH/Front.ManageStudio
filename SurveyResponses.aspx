<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" %>
<asp:Content ID="SurveyHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/studio-survey.css") %>?v=2" />
</asp:Content>
<asp:Content ID="SurveyBody" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<section class="sv-app" id="sv-app" data-page="responses" data-demo="0" dir="rtl" aria-label="پاسخ‌ها و پیگیری"></section>
</asp:Content>
<asp:Content ID="SurveyScript" ContentPlaceHolderID="End" runat="server">
<script src="<%= ResolveUrl("~/assets/js/survey/survey-config.js") %>?v=3"></script>
<script src="<%= ResolveUrl("~/assets/js/survey/survey-api.js") %>?v=3"></script>
<script src="<%= ResolveUrl("~/assets/js/survey/survey-app.js") %>?v=3"></script>
</asp:Content>
