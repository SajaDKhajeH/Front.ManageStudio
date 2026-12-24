<%@ Page Title="" Language="C#" AutoEventWireup="true" %>

<!DOCTYPE html>
<html id="html" xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <link href="/assets/css/progress.threedot.css" rel="stylesheet" />
    <link href="styles/project-rules.css" rel="stylesheet" />
    <link rel="stylesheet" href="/assets/css/studio-v3/studio-maintenance.css?v=<%=Constants.Version%>" />
    <script src="/assets/plugins/global/plugins.dark.bundle.js"></script>
    <title>قوانین پروژه</title>

     <meta name="description" content="" />
 <meta name="keywords" content="آتلیه" />
 <meta charset="utf-8" />
 <meta property="og:locale" content="en_US" />
 <meta property="og:type" content="article" />
 <meta property="og:title" content="سامانه مدیریت آتلیه" />
 <meta property="og:url" content="https://keenthemes.com/metronic" />
 <meta property="og:site_name" content="Keenthemes | Metronic" />
 <link rel="canonical" href="https://preview.keenthemes.com/metronic8" />
 <link rel="shortcut icon" href="<%Response.Write(SpecialStudio.Logo); %>" />
 <link href="/assets/plugins/global/plugins.bundle.rtl.css" rel="stylesheet" type="text/css" />
 <link href="/assets/css/style.bundle.rtl.css" rel="stylesheet" type="text/css" />
 <style>
     @font-face {
         font-family: 'ISW';
         src: url('../../assets/Fonts/IRANSANSWEB.TTF');
     }

     body {
         font-family: 'ISW', Tahoma, sans-serif;
         direction: rtl;
         background-color: #f8f9fa;
     }

     .payment-container {
         max-width: 450px;
         margin: 50px auto;
         padding: 30px;
         background: white;
         border-radius: 10px;
         box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
         text-align: center;
     }

     .payment-logo {
         max-width: 100px;
         margin-bottom: 20px;
     }

     .payment-btn {
         width: 100%;
         font-size: 18px;
     }
 </style>
</head>
<body>
    <div id="divMain" style="display: none">
      
        
    <main id="main_container" class="container">
    <section class="card" role="region" aria-labelledby="title">
      <header class="header">
        <div class="icon" aria-hidden="true">
            <img style="max-width: 32px" src="<%Response.Write(SpecialStudio.Logo); %>"/>
        </div>
        <div>
          <p>لطفاً قوانین زیر را مطالعه کنید و در صورت پذیرش، گزینه تایید را علامت بزنید.</p>
        </div>
      </header>

      <div class="content">
        <!-- اطلاعات خلاصه پروژه/نوع -->
        <div class="rule-meta" aria-label="مشخصات قوانین">
          <span class="meta-chip" id="projectType"></span>
          <%-- <span class="meta-chip">دسته‌بندی: قوانین رزرو</span> --%>
          <%-- <span class="meta-chip">نسخه: 1.2.0</span> --%>
          <%-- <span class="meta-chip">آخرین به‌روزرسانی: 1404/08/16</span> --%>
        </div>

        <!-- قوانین -->
        <div class="rules">
          <div class="rules-header">متن قوانین</div>
          <div class="rules-body" id="rules">
            <h3 id="rulesText" data-help-target="pr-rules">شرایط عمومی</h3>
          </div>
        </div>

        <!-- تایید مشتری -->
        <label class="agree">
          <input type="checkbox" id="agree" />
          <div>
            <strong>قوانین را مطالعه کردم و می‌پذیرم.</strong>
            <small>با تایید، نسخه فعلی قوانین برای شما ثبت می‌شود.</small>
          </div>
        </label>
      </div>

      <div class="footer">
        <div class="left">
          با تایید، اطلاعات پذیرش شما (زمان، نسخه قوانین، و شناسه مشتری) ذخیره می‌شود.
        </div>
        <div class="actions">
          <%-- <button class="btn" type="button" id="downloadBtn" data-help-target="pr-download">دانلود PDF قوانین</button> --%>
          <%-- <button class="btn btn-danger" type="button" id="rejectBtn">عدم پذیرش</button> --%>
          <button class="btn btn-primary" type="button" id="acceptBtn" disabled data-help-target="pr-accept">تایید و ادامه</button>
        </div>
      </div>
    </section>
  </main>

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


<script src="/assets/js/jquery-3.6.0.min.js"></script>
<script src="/assets/js/studio-v3/studio-maintenance-v1.js?v=<%=Constants.Version%>"></script>

<script>
function showProgress() {
    const divMain = document.getElementById("divMain");
    divMain.style.display = "none";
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
   let token = '';
   $(document).ready(function () {
            let params = new URLSearchParams(document.location.search);
            token = params.get('t');
            let route = baseUrl + `/ShortUrl/Click`;
            sendRequest(route, token, function (res) {
                if (res.success) {
                    let data = res.data;
                    $('#rulesText').html(data.text);
                    $('#projectType').html(`نوع پروژه: ${data.title}`);
                } else {
                    alert(res.message);
                }
                hideProgress();
            }, function (err) {
                alert(err.responseText);
                hideProgress();
            });
       });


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
    // دکمه تایید فقط با تیک زدن فعال شود
    const agree = document.getElementById('agree');
    const acceptBtn = document.getElementById('acceptBtn');
    //const rejectBtn = document.getElementById('rejectBtn');
    //const downloadBtn = document.getElementById('downloadBtn');

    agree.addEventListener('change', () => {
      acceptBtn.disabled = !agree.checked;
    });

    // نمونه ارسال پذیرش به سرور (جایگزین با API پروژه شما)
    acceptBtn.addEventListener('click', async () => {

       const agree = document.getElementById('agree');
       if(!agree.checked){
           alert('اول قوانین را تایید کنید');
       }

      // acceptBtn.disabled = true;
      // acceptBtn.textContent = "در حال ثبت...";
        showProgress();
       let route = baseUrl + `/ProjectRules/Create`;
       sendRequest(route, token, function (res) {
           if (res.success) {
               window.location.reload();
           } else {
               alert(res.message);
           }
           hideProgress();
       }, function (err) {
           alert(err.responseText);
           hideProgress();
       });
      
        // acceptBtn.textContent = "تایید و ادامه";
        // acceptBtn.disabled = !agree.checked;

    });

    // // عدم پذیرش
    // rejectBtn.addEventListener('click', () => {
    //   if (confirm('از عدم پذیرش قوانین مطمئن هستید؟')) {
    //     // رفتار دلخواه شما، مثلا بازگشت یا نمایش پیام
    //     alert('شما قوانین را نپذیرفتید. فرآیند ادامه نمی‌یابد.');
    //   }
    // });

    // // دانلود PDF (نمونه)
    // downloadBtn.addEventListener('click', () => {
    //   // در عمل اینجا فایل PDF قوانین را دانلود کنید
    //   alert('دانلود PDF قوانین (پیاده‌سازی واقعی در سرور/کلاینت شما).');
    // });
 </script>

