<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" CodeFile="Redirect.aspx.cs" Inherits="AdakStudio.Redirect" %>

<asp:Content ID="Content1" ContentPlaceHolderID="Head" runat="server">
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">
    <button class='btnDataTable btnDataTable-print' style="display:none" id="btnOpenSetPay" data-bs-toggle='modal' data-bs-target='#m_SetPaidPrice' title='پرداخت' disabled>💰</button>
    <div class="d-flex-column-auto flex-fill""></div>

</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" runat="server">
<script>
    showProgress();

    $(document).ready(function () {
        let loginJson = getLocalStorage('login');
        if (!loginJson) {
            logout();
            return;
        }

        let login = JSON.parse(loginJson);
        if (!login) {
            logout();
            return;
        }

        let role = login.role;
        if (!role) {
            logout();
            return;
        }

        let redirectPage = '';
        if (isStaffTeam(role)) {
            redirectPage = 'Dashboard.aspx';
        } else if (role == 'Secretary') {
            //GoToPage = AdakDB.Db.usp_Page_Select(LoginId).ToList().Where(x => (x.P_ShowOnMenu ?? false) && x.HasPermission == 1).ToList().OrderBy(b => b.P_Sort).FirstOrDefault().P_Url;
        } else if (isDesignTeam(role)) {
            redirectPage = 'DesignerProcessPhoto.aspx';
        } else if (isEditTeam(role)) {
            redirectPage = 'EditorProcessVideo.aspx';
        } else if (role == 'Photographer') {
            redirectPage = 'AddFamilyFromHospital.aspx';
        } else {
            logout();
            return;
        }
        location.href = redirectPage;
    });

    function isDesignTeam(role) {
        return (role == 'Designer' || role == "DesignSupervisor");
    }
    function isEditTeam(role) {
        return (role == 'Editor' || role == "EditorSupervisor");
    }
    function isStaffTeam(role) {
        return (role == 'Admin' || role == "Secretary");
    }
    hideProgress();
</script>
</asp:Content>
