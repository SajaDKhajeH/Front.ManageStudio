<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" %>
<asp:Content ID="LoyaltyLayoutHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/components/mahya-loyalty-layout.css") %>?v=1.1" />
</asp:Content>
<asp:Content ID="Content1" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<div id="kt_content_container" class="mahya-loyalty-referrals" dir="rtl" data-lc-entry>
<header class="st-header"><div class="st-header-title"><span class="st-header-icon" aria-hidden="true"><span class="st-i st-i-gift" aria-hidden="true"></span></span><div><p class="st-crumb">باشگاه مشتریان / معرفی‌ها</p><h1>گزارش معرفی‌ها جابه‌جا شده است</h1>
<p>معرف فقط در فرم ثبت مشتری انتخاب می‌شود. گزارش معرفی‌ها در بخش تراکنش‌ها و گزارش‌های باشگاه قرار دارد.</p></div></div>
<div class="st-actions"><a href="LoyaltyTransactions.aspx?tab=referrals" class="btn btn-primary">مشاهده گزارش معرفی‌ها</a></div></header></div>
</asp:Content>
