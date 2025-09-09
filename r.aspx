<%@ Page Title="" Language="C#" AutoEventWireup="true" CodeFile="r.aspx.cs" Inherits="AdakStudio.r" %>

<div class="overlay" style="display: none" id="loader">
    <div class="dot-progress">
        <span class="dot"></span>
        <span class="dot"></span>
        <span class="dot"></span>
    </div>
</div>

<script src="assets/js/jquery-3.6.0.min.js"></script>

<script>
    function showProgress() {
        const loader = document.getElementById("loader");
        loader.style.display = "flex";
        document.body.classList.add("disable-scroll");
    }
    function hideProgress() {
        const loader = document.getElementById("loader");
        loader.style.display = "none";
        document.body.classList.remove("disable-scroll");
    }
</script>

<script>

    showProgress();

    $(document).ready(function () {
        let params = new URLSearchParams(document.location.search);
        let token = params.get('r');
        if (token) {
            //let query = `?token=${token}`;
            let baseUrl = '<%=Constants.BaseApiUrl%>';
            let route = baseUrl + `/ShortUrl/Click`;//${query}
            sendRequest(route, token);
        } else {
            redirectToLoginOrLogoutPage();
        }

        hideProgress();
    });

</script>



<script>
    function redirectToLoginOrLogoutPage() {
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
    }

    function isDesignTeam(role) {
        return (role == 'Designer' || role == "DesignSupervisor");
    }
    function isEditTeam(role) {
        return (role == 'Editor' || role == "EditorSupervisor");
    }
    function isStaffTeam(role) {
        return (role == 'Admin' || role == "Secretary");
    }
</script>

<script>
    function sendRequest(route, token) {
        $.ajax({
            type: 'POST',
            url: route,
            async: true,
            data: JSON.stringify({ token: token }),
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            success: function (res) {
                alert('ok');
            },
            error: function (err) {
                alert(err.responseText);
            }
        });
    }
</script>
