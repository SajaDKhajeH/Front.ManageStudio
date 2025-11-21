<%@ Page Language="C#" AutoEventWireup="true" CodeFile="PR.aspx.cs" Inherits="Panels_Customer_PR" %>

<!DOCTYPE html>

<!DOCTYPE html>
<!DOCTYPE html>
<html lang="fa">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>قوانین آتلیه</title>
    <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;700&display=swap" rel="stylesheet">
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
            width: 80px;
            height: auto;
        }
        .card {
            width: 400px;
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

<img src="https://via.placeholder.com/80" alt="لوگوی آتلیه" class="logo-top">

<div class="card">
    <!-- سربرگ با نام آتلیه -->
    <div class="card-header">
        آتلیه عکاسی و فیلم‌برداری
    </div>

    <div class="card-body">
        <!-- بخش نام مشتری -->
        <p><strong>نام خانوادگی مشتری:</strong> <span id="customer-name">...</span></p>

        <!-- نمایش تایید قبلی قوانین -->
        <div id="previous-acceptance" class="alert" style="display: none;">
            شما در تاریخ <span id="acceptance-date"></span> قوانین را تایید کرده‌اید.
        </div>

        <div class="divider"></div>

        <!-- متن قوانین -->
        <h4>متن قوانین:</h4>
        <p>
            این یک متن آزمایشی است که برای تست طراحی صفحه استفاده می‌شود. قوانین و مقررات همکاری شامل شرایط و ضوابط متعددی است که باید پیش از ثبت پروژه به دقت مطالعه شوند. حفظ حریم خصوصی و حقوق مشتریان از اولویت‌های ماست. لطفاً تمامی بخش‌های این قرارداد را با دقت بررسی کنید. تغییرات جزیی در شرایط ممکن است به مرور زمان اعمال شود. همکاری شما در این پروسه بسیار مهم و ارزشمند است. ما متعهد به ارائه بهترین تجربه برای مشتریان خود هستیم. در صورت هرگونه سوال یا ابهامی، با ما در تماس باشید. اجرای صحیح پروژه‌ها و تعهد به زمانبندی‌های مشخص شده، بخشی از مسئولیت‌های ما به شمار می‌آید. لطفاً پس از مطالعه کامل، با خیال راحت به همکاری با ما ادامه دهید. 
        </p>

        <div class="divider"></div>

        <!-- چک‌باکس موافقت با قوانین -->
        <div class="form-check">
            <input type="checkbox" class="form-check-input" id="agree-checkbox">
            <label class="form-check-label" for="agree-checkbox">قوانین را مطالعه کردم و موافقم.</label>
        </div>

        <!-- کلید تایید -->
        <button id="confirm-button" disabled>تایید</button>
    </div>
</div>

<script>
    document.getElementById('agree-checkbox').addEventListener('change', function () {
        document.getElementById('confirm-button').disabled = !this.checked;
    });

    // اگر کاربر قبلاً قوانین را تایید کرده باشد، نمایش تاریخ تایید قبلی
    const hasAcceptedBefore = true; // این را با داده واقعی پر کنید
    if (hasAcceptedBefore) {
        document.getElementById('previous-acceptance').style.display = 'block';
        document.getElementById('acceptance-date').textContent = 'تاریخ مورد نظر'; // تاریخ واقعی تایید قبلی
    }

    // درج نام واقعی مشتری
    document.getElementById('customer-name').textContent = 'نام خانوادگی واقعی'; // نام خانوادگی واقعی مشتری
</script>
</body>
</html>