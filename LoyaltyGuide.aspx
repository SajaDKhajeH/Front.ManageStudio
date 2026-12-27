<%@ Page Language="C#" MasterPageFile="~/MasPage.Master" ResponseEncoding="utf-8" %>
<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="server">
<style>.lc-doc-frame{display:block;width:100%;border:0;background:var(--st-surface-soft)}.lc-guide-shell{padding:10px;direction:rtl}</style>
<link rel="stylesheet" href="<%= ResolveUrl("~/assets/css/components/mahya-loyalty-layout.css") %>?v=1.1" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
<section class="lc-guide-shell" data-lc-entry><iframe class="lc-doc-frame" title="راهنمای آموزشی باشگاه مشتریان" src="Guide/LoyaltyGuide.html" loading="lazy" data-help-target="loy-guide"></iframe></section>
</asp:Content>
