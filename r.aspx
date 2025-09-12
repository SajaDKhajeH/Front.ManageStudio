<%@ Page Title="" Language="C#" AutoEventWireup="true" CodeFile="r.aspx.cs" Inherits="AdakStudio.r" %>

<!DOCTYPE html>
<html id="html" xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <link href="assets/css/progress.threedot.css" rel="stylesheet" />
    <title>مدیریت آتلیه</title>
</head>
<body>
    <div id="divMain" style="display:none">
        <label id="lblTitle"></label>
        <hr />
        <br />
        <label id="lblPrice"></label>
        <hr />
        <br />
        <button onclick="btnGoToPGClicked(this);" id="btnPay">پرداخت</button>
    </div>
    <div class="overlay" id="loader">
        <div class="dot-progress">
            <span class="dot"></span>
            <span class="dot"></span>
            <span class="dot"></span>
        </div>
    </div>
</body>
</html>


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

        const divMain = document.getElementById("divMain");
        divMain.style.display = "flex";
    }
</script>

<script>
    let baseUrl = '<%=Constants.BaseApiUrl%>';
    let token;
    showProgress();

    $(document).ready(function () {
        let params = new URLSearchParams(document.location.search);
        token = params.get('r');
        if (token) {
            let route = baseUrl + `/ShortUrl/Click`;
            sendRequest(route, token, function (res) {
                if (res.success) {
                    let data = res.data;
                    $('#lblTitle').html(data.title);
                    $('#lblPrice').html(data.price);
                } else {
                    alert(res.message);
                }
                hideProgress();
            }, function (err) {
                alert(err.responseText);
                hideProgress();
            });
        } else {
            setTimeout(function () {
                redirectToLoginOrLogoutPage();
            }, 256);
        }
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


    function logout() {
        window.location.href = "Logout.aspx";
    };
</script>

<script>
    function sendRequest(route, token, success, error) {
        $.ajax({
            type: 'POST',
            url: route,
            async: true,
            data: JSON.stringify({ token: token }),
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            success: success,
            error: error
        });
    }
</script>


<script>

    function getLocalStorage(key) {
        let cache = localStorage.getItem(key);
        if (cache == null)
            return null;
        let data = JSON.parse(cache);
        return data.data;
    }
</script>


<script>
    function btnGoToPGClicked(button) {

        let btn = $(button);
        let defaultText = btn.html();
        function setDisable() {
            btn.attr('disabled', 'disabed');
            btn.html('لطفاً منتظر بمانید ...');
        }
        function setEnable() {
            setTimeout(function () {
                btn.removeAttr('disabled');
                btn.html(defaultText);
            }, 256);
        }

        setDisable();

        let route = baseUrl + `/PaymentGateway/Create`;
        sendRequest(route, token, function (res) {
            if (res.success) {
                setTimeout(function () {
                    window.location.href = res.data;
                }, 256);
            } else {
                alert(res.message);
            }
            setEnable();
        }, function (err) {
            setEnable();
            alert(err.responseText);
        });
    }
</script>
