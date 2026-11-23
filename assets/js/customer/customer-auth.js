(function () {
    'use strict';
    var root = document.getElementById('customerAuth');
    if (!root) return;
    var api = String(window.customerApiBaseUrl || '').replace(/\/$/, '');
    var captchaId = 0, mobile = '', seconds = 0, timer = null;
    var $ = function (id) { return document.getElementById(id); };
    var mobileForm = $('mobileForm'), otpForm = $('otpForm'), notice = $('notice');
    var toEnglish = function (value) { return String(value || '').replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }); };
    function showNotice(message, kind) { notice.textContent = message || 'خطایی رخ داد. دوباره تلاش کنید.'; notice.dataset.kind = kind || 'error'; notice.hidden = false; }
    function clearNotice() { notice.hidden = true; notice.textContent = ''; }
    function send(path, payload, done, fail) {
        var request;
        try {
            request = window.fetch(api + path, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json; charset=utf-8', 'Accept': 'application/json' },
                body: JSON.stringify(payload || {}),
                credentials: 'omit'
            });
        } catch (_) {
            fail('مرورگر امکان اتصال به سامانه را ندارد.');
            return;
        }
        request.then(function (response) {
            return response.text().then(function (text) {
                var body = null;
                try { body = text ? JSON.parse(text) : null; } catch (_) { body = null; }
                // The API may return Result envelopes with either 2xx or 4xx status codes.
                // Successful Result<T> responses may have message=null (e.g. GenerateCaptcha).
                if (body && typeof body.success === 'boolean') {
                    done(body);
                    return;
                }
                if (!response.ok && window.apiErrorMessage) {
                    fail(body && body.title ? body.title : 'درخواست انجام نشد. دوباره تلاش کنید.');
                    return;
                }
                fail('پاسخ معتبری از سامانه دریافت نشد.');
            });
        }).catch(function () {
            fail('ارتباط با سامانه برقرار نشد. اتصال اینترنت و آدرس سرویس را بررسی کنید.');
        });
    }
    function busy(button, value) { button.disabled = value; button.setAttribute('aria-busy', value ? 'true' : 'false'); }
    function loadCaptcha() {
        var button = $('refreshCaptcha'); button.disabled = true;
        $('captchaPlaceholder').textContent = 'در حال دریافت کد امنیتی…'; $('captchaImage').removeAttribute('src'); clearNotice();
        send('/Authentication/GenerateCaptcha', {}, function (res) {
            button.disabled = false;
            if (!res || !res.success || !res.data || !res.data.captchaId || !res.data.captchaImage) { captchaId = 0; $('captchaPlaceholder').textContent = 'بارگذاری کپچا ناموفق بود'; showNotice(res && res.message, 'error'); return; }
            captchaId = res.data.captchaId; $('captchaImage').src = res.data.captchaImage; $('captchaPlaceholder').textContent = '';
        }, function (message) { button.disabled = false; $('captchaPlaceholder').textContent = 'بارگذاری کپچا ناموفق بود'; showNotice(message, 'error'); });
    }
    function displayForm(showOtp) {
        mobileForm.classList.toggle('is-hidden', showOtp); otpForm.classList.toggle('is-hidden', !showOtp);
        $('formTitle').textContent = showOtp ? 'کد ورود را وارد کنید' : 'ورود به پنل مشتری';
        $('formHint').textContent = showOtp ? 'کد پیامک‌شده را وارد کنید تا وارد فضای اختصاصی خود شوید.' : 'شماره موبایلی که هنگام ثبت پروژه اعلام کردید وارد کنید.';
    }
    function stopTimer() { if (timer) window.clearInterval(timer); timer = null; }
    function tick() { var m = Math.floor(seconds / 60), s = seconds % 60; $('countdown').textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
    function startTimer() { stopTimer(); seconds = 120; $('countdownText').classList.remove('is-hidden'); $('resendOtp').classList.add('is-hidden'); tick(); timer = window.setInterval(function () { seconds--; tick(); if (seconds <= 0) { stopTimer(); $('countdownText').classList.add('is-hidden'); $('resendOtp').classList.remove('is-hidden'); } }, 1000); }
    function requestOtp(button) {
        clearNotice(); mobile = toEnglish($('mobile').value).replace(/\s+/g, '').trim();
        var code = toEnglish($('captchaCode').value).trim();
        if (!/^09\d{9}$/.test(mobile)) { showNotice('شماره موبایل معتبر وارد کنید؛ مانند ۰۹۱۲۱۲۳۴۵۶۷.'); $('mobile').focus(); return; }
        if (!captchaId || !code) { showNotice('کد امنیتی تصویر را وارد کنید.'); $('captchaCode').focus(); return; }
        busy(button, true);
        send('/Authentication/SendCustomerOTP', { mobileNumber: mobile, captchaId: captchaId, captchaCode: code, ipAddress: '' }, function (res) {
            busy(button, false); captchaId = 0;
            if (!res || !res.success) { showNotice(res && res.message, 'error'); loadCaptcha(); return; }
            $('mobilePreview').textContent = mobile; $('otpCode').value = ''; displayForm(true); startTimer(); showNotice(res.message || 'اگر این شماره در سامانه ثبت باشد، کد ورود برای آن پیامک می‌شود.', 'success'); $('otpCode').focus();
        }, function (message) { busy(button, false); showNotice(message, 'error'); loadCaptcha(); });
    }
    mobileForm.addEventListener('submit', function (event) { event.preventDefault(); requestOtp($('sendOtp')); });
    $('resendOtp').addEventListener('click', function () { displayForm(false); $('captchaCode').value = ''; loadCaptcha(); });
    $('changeMobile').addEventListener('click', function () { stopTimer(); displayForm(false); $('otpCode').value = ''; $('captchaCode').value = ''; clearNotice(); loadCaptcha(); $('mobile').focus(); });
    $('refreshCaptcha').addEventListener('click', loadCaptcha);
    otpForm.addEventListener('submit', function (event) {
        event.preventDefault(); clearNotice(); var code = toEnglish($('otpCode').value).replace(/\D/g, '');
        if (!/^\d{6}$/.test(code)) { showNotice('کد تأیید شش‌رقمی را وارد کنید.'); $('otpCode').focus(); return; }
        var button = $('verifyOtp'); busy(button, true);
        send('/Authentication/VerifyOTP', { mobileNumber: mobile, code: Number(code) }, function (res) {
            if (!res || !res.success || !res.data || !res.data.token) { busy(button, false); showNotice(res && res.message, 'error'); $('otpCode').select(); return; }
            var session = JSON.stringify({ token: res.data.token, customerName: res.data.fullName || '' });
            window.saveLocalStorage('login-customer', session, 1800);
            stopTimer(); showNotice('ورود با موفقیت انجام شد. در حال انتقال…', 'success');
            window.setTimeout(function () { window.location.assign('/Panels/Customer/CustomerPanel.aspx'); }, 350);
        }, function (message) { busy(button, false); showNotice(message, 'error'); });
    });
    $('mobile').addEventListener('input', function () { this.value = this.value.replace(/[^0-9۰-۹٠-٩+\s-]/g, ''); });
    $('captchaCode').addEventListener('input', function () { this.value = this.value.replace(/[^0-9۰-۹٠-٩]/g, ''); });
    $('otpCode').addEventListener('input', function () { this.value = toEnglish(this.value).replace(/\D/g, '').slice(0, 6); });
    try { var existing = window.getLocalStorage('login-customer'); if (existing) { var parsed = JSON.parse(existing); if (parsed && parsed.token) { window.location.replace('/Panels/Customer/CustomerPanel.aspx'); return; } } } catch (_) { window.removeLocalStorage('login-customer'); }
    loadCaptcha();
})();
