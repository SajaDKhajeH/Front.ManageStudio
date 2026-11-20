<%@ Page Language="C#" AutoEventWireup="true" CodeFile="ProjectRules.aspx.cs" Inherits="AdakStudio.Panels.Customer.ProjectRules" %>

<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>قوانین آتلیه</title>
    <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;700&display=swap" rel="stylesheet">
    <link href="/assets/css/progress.threedot.css" rel="stylesheet" />
    <style>
     body {
            margin: 0;
            padding: 0;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            background: linear-gradient(135deg, #8e9eab, #eef2f3);
            font-family: 'Vazirmatn', sans-serif;
            direction: rtl;
            position: relative;
        }
         .logo-top {
            position: absolute;
            top: 10px;
            width: 120px; /* اندازه بزرگ‌تر شده */
            height: auto;
        }
        .card {
            width: 600px; /* بزرگتر شده */
            max-width: 90%;
            background: #fff;
            border-radius: 15px;
            box-shadow: 0 15px 30px rgba(0, 0, 0, 0.2);
            overflow: hidden;
            padding: 30px 20px;
        }
        .card-header {
            text-align: center;
            padding: 10px 15px;
            color: #007bff;
            font-size: 1.5rem;
            font-weight: bold;
            margin-bottom: 20px;
        }
        .card-body {
            padding: 0 15px;
            max-height: 400px; /* کنترل ارتفاع */
            overflow-y: auto; /* فعال‌سازی اسکرول */
        }
        .divider {
            height: 1px;
            background: #ddd;
            margin: 20px 0;
        }
        h4 {
            font-weight: 700;
            margin-bottom: 10px;
        }
        p {
            margin: 5px 0;
            font-size: 0.9rem;
            color: #333;
            line-height: 1.6;
            text-align: justify;
            white-space: pre-line; /* حفظ ساختار خطوط */
        }
        .form-check {
            margin-top: 20px;
            font-size: 0.9rem;
        }
        #confirm-button {
            background: linear-gradient(90deg, #007bff, #0056b3);
            color: #fff;
            border: none;
            padding: 15px 20px;
            font-size: 1.2rem;
            border-radius: 30px;
            cursor: pointer;
            width: 100%;
            margin-top: 20px;
            transition: background 0.3s ease;
        }
        #confirm-button:disabled {
            background: #ccc;
            cursor: not-allowed;
        }
        #confirm-button:hover:enabled {
            background: linear-gradient(90deg, #0056b3, #003f8b);
        }
        .alert {
            background: #f8f9fa;
            border-left: 5px solid #007bff;
            padding: 10px 15px;
            border-radius: 5px;
            margin-bottom: 15px;
            font-size: 0.85rem;
        }
    </style>
</head>
<body>

<img src="<%Response.Write(SpecialStudio.Logo); %>" alt="لوگوی آتلیه" class="logo-top">
    <div id="divMain" class="card">
        <div id="studioName" class="card-header">
            آتلیه عکاسی و فیلم‌برداری
        </div>
        <div class="card-body">
            <p><strong>نام خانوادگی مشتری:</strong> <span id="customer-name">...</span></p>
            <div id="previous-acceptance" class="alert" style="display: none;">
                شما در تاریخ <span style="direction:rtl" id="acceptance-date"></span> قوانین را تایید کرده‌اید.
            </div>
            <div class="divider"></div>
            <h4>متن قوانین:</h4>
            <p id="rulesText" style="white-space: pre-line">
                -
            </p>
            <div class="divider"></div>
            <div class="form-check">
                <input type="checkbox" class="form-check-input" id="agree-checkbox">
                <label class="form-check-label" for="agree-checkbox">قوانین را مطالعه کردم و موافقم.</label>
            </div>
            <button onclick="btnConfirmClicked();" id="confirm-button" disabled>تایید</button>
        </div>
    </div>
    <script>
        document.getElementById('agree-checkbox').addEventListener('change', function () {
            document.getElementById('confirm-button').disabled = !this.checked;
        });
    </script>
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
        divMain.style.display = "block";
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
                if (data.type === 'RulesAcceptance') {
                    $('#rulesText').text(data.text || '');
                    document.getElementById('customer-name').textContent = data.data.customerName;
                    $('#studioName').text(data.data.studioName || '');

                    if (data.data.accepted) {
                        document.getElementById('agree-checkbox').style.display = 'none';
                        document.getElementById('confirm-button').style.display = 'none';

                        document.getElementById('previous-acceptance').style.display = 'block';
                        document.getElementById('acceptance-date').textContent = convertEnglishToPersianNumbers(data.data.acceptedTime);
                    }
                } else if (data.type === 'Payment') {
                    window.location.href = '/r?r=' + encodeURIComponent(token);
                }
            } else {
                alert(res.message);
            }
            hideProgress();
        }, function (err) {
            alert((err.responseJSON && (err.responseJSON.message || err.responseJSON.title)) || err.responseText);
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
    function btnConfirmClicked() {
        const agree = document.getElementById('agree-checkbox');
        if (!agree.checked) {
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
            alert((err.responseJSON && (err.responseJSON.message || err.responseJSON.title)) || err.responseText);
            hideProgress();
        });
    }
</script>

<script>
    function PersianCurrencyFormatted(amount) {
        return convertEnglishToPersianNumbers((new Intl.NumberFormat().format(amount)).toString())
    };
    function convertEnglishToPersianNumbers(englishNumber) {
        const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
        return englishNumber.replace(/\d/g, (digit) => persianDigits[digit]);
    };
</script>
