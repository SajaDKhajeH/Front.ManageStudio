<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" %>
<asp:Content ID="LoyaltyLayoutHead" ContentPlaceHolderID="Head" runat="server">
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/components/mahya-loyalty-layout.css") %>?v=1.1" />
</asp:Content>
<asp:Content ID="Content1" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<section class="mahya-loyalty-referrals" dir="rtl" data-lc-entry style="padding:26px"><h2>گزارش معرفی‌ها جابه‌جا شده است</h2>
<p>معرف فقط در فرم ثبت مشتری انتخاب می‌شود. گزارش معرفی‌ها در بخش تراکنش‌ها و گزارش‌های باشگاه قرار دارد.</p>
<a href="LoyaltyTransactions.aspx?tab=referrals" class="btn btn-primary">مشاهده گزارش معرفی‌ها</a></section>
</asp:Content>
