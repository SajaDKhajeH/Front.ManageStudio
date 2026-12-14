<%@ Page Language="C#" ResponseEncoding="utf-8" %>
<% Response.Cache.SetCacheability(System.Web.HttpCacheability.NoCache); Response.Cache.SetNoStore(); Response.Headers["Referrer-Policy"] = "no-referrer"; Response.Headers["X-Robots-Tag"] = "noindex, nofollow"; %>
<!DOCTYPE html>
<html lang="fa" dir="rtl"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><meta name="referrer" content="no-referrer"/><meta name="robots" content="noindex,nofollow"/><title>نظرسنجی مشتریان | محیا</title><link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/survey-public.css") %>?v=<%Response.Write(Constants.Version); %>"/></head>
<body><main id="surveyPublic" class="sp-shell" aria-live="polite"><p>در حال بررسی لینک نظرسنجی…</p></main><noscript>برای ثبت نظر، جاوااسکریپت مرورگر را فعال کنید.</noscript>
<script>window.StudioSurveyConfig={demo:false,publicApiBase:<%= System.Web.HttpUtility.JavaScriptStringEncode(Constants.BaseApiUrl, true) %>};</script>
<script src="<%= ResolveUrl("~/assets/js/survey/survey-api.js") %>?v=<%=Constants.Version%>"></script>
<script src="<%= ResolveUrl("~/assets/js/survey/survey-public.js") %>?v=<%=Constants.Version%>"></script></body></html>
