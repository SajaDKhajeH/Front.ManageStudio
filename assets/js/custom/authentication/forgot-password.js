/* Password recovery UI; requires server-side endpoints set in forgot-password.config.js. */
(function (window, $) {
    'use strict';
    var mobile = '';
    var cooldownUntil = 0;
    var timerId = null;
    var isSubmitting = false;
    var config = window.StudioPasswordRecoveryConfig || {};

    function showMessage(kind, message) {
        if (window.toastr && typeof window.toastr[kind] === 'function') {
            // Server text is shown as text, never as HTML (FE-HIGH-02).
            window.toastr.options.escapeHtml = true;
            window.toastr[kind](message);
        } else {
            alert(message);
        }
    }
    function normalizeDigits(text) {
        return String(text || '').replace(/[۰-۹]/g, function (digit) {
            return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit));
        }).replace(/[٠-٩]/g, function (digit) {
            return String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit));
        }).replace(/[\s-]/g, '');
    }
    function normalizedPhone(value) {
        var x = normalizeDigits(value);
        if (/^\+989\d{9}$/.test(x)) { return '0' + x.slice(3); }
        if (/^989\d{9}$/.test(x)) { return '0' + x.slice(2); }
        return x;
    }
    function validPhone(value) { return /^09\d{9}$/.test(value); }
    function resolveApiUrl(path) {
        if (!path || typeof path !== 'string') { return ''; }
        // To prevent accidental calls to attacker-controlled domains, routes must be relative.
        if (path.indexOf('//') === 0 || /^[a-z][a-z\d+.-]*:/i.test(path)) { return ''; }
        var apiBase = (typeof baseUrl !== 'undefined' && typeof baseUrl === 'string') ? baseUrl : '';
        return apiBase.replace(/\/$/, '') + (path.charAt(0) === '/' ? path : '/' + path);
    }
    function backendConfigured() {
        return !!(resolveApiUrl(config.requestCode) && resolveApiUrl(config.verifyAndSendTemporaryPassword));
    }
    function enterStep(step) {
        $('#recovery-step-mobile, #recovery-step-otp, #recovery-step-done').removeClass('is-active');
        $('#recovery-step-' + step).addClass('is-active');
    }
    function setWorking(isWorking, buttonSelector, label) {
        isSubmitting = isWorking;
        $('#recovery-send-code, #recovery-confirm-code, #recovery-resend-code').prop('disabled', isWorking);
        if (buttonSelector) { $(buttonSelector).text(isWorking ? 'در حال ارسال...' : label); }
        if (!isWorking) { refreshCooldown(); }
    }
    function refreshCooldown() {
        var left = Math.ceil((cooldownUntil - Date.now()) / 1000);
        if (left > 0) {
            $('#recovery-resend-code').prop('disabled', true);
            $('#recovery-timer').text('ارسال مجدد تا ' + left + ' ثانیه دیگر');
        } else {
            if (!isSubmitting) { $('#recovery-resend-code').prop('disabled', false); }
            $('#recovery-timer').text('');
            if (timerId) { clearInterval(timerId); timerId = null; }
        }
    }
    function beginCooldown() {
        var seconds = Number(config.resendCooldownSeconds) || 60;
        cooldownUntil = Date.now() + Math.max(30, seconds) * 1000;
        if (timerId) { clearInterval(timerId); }
        refreshCooldown();
        timerId = setInterval(refreshCooldown, 1000);
    }
    function postRecovery(route, data) {
        return $.ajax({
            type:'POST',
            url:resolveApiUrl(route),
            data:JSON.stringify(data),
            contentType:'application/json; charset=utf-8',
            dataType:'json',
            timeout:20000
        });
    }
    function errorMessage(xhr) {
        // Avoid exposing raw server errors or personally identifying data in the UI.
        if (xhr && xhr.status === 429) { return 'تعداد درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.'; }
        var json = xhr && xhr.responseJSON;
        // Result envelope arriving with a 4xx status (backend MapFailuresToHttpStatusCodes=true, FE-MED-10).
        if (json && json.success === false && typeof json.message === 'string' && json.message) { return json.message; }
        // 400 ValidationProblemDetails: first field message.
        if (json && json.errors) {
            var first = Object.keys(json.errors).map(function (k) { return json.errors[k]; })
                .reduce(function (all, x) { return all.concat(x); }, [])[0];
            if (typeof first === 'string' && first) { return first; }
        }
        return 'در انجام درخواست مشکلی رخ داد. لطفاً دوباره تلاش کنید.';
    }
    function serverMessage(res, fallback) {
        return (res && typeof res.message === 'string' && res.message) ? res.message : fallback;
    }
    function sendCode(isResend) {
        if (isSubmitting) { return; }
        if (!backendConfigured()) {
            showMessage('warning', 'بازیابی رمز هنوز به API سامانه متصل نشده است. مسیرهای واقعی را در فایل تنظیمات مشخص کنید.');
            return;
        }
        var entered = isResend ? mobile : normalizedPhone($('#recovery-mobile').val());
        if (!validPhone(entered)) {
            showMessage('warning', 'شماره موبایل باید به صورت 09 و شامل 11 رقم باشد.');
            $('#recovery-mobile').focus();
            return;
        }
        if (isResend && Date.now() < cooldownUntil) { return; }
        setWorking(true, '#recovery-send-code', 'ارسال کد تایید');
        postRecovery(config.requestCode, { mobile: entered })
            .done(function (res) {
                if (!res || res.success !== true) {
                    // e.g. the per-mobile throttle: "لطفاً 30 ثانیه صبر کنید …"
                    showMessage('error', serverMessage(res, 'ارسال کد انجام نشد. لطفاً دوباره تلاش کنید.'));
                    return;
                }
                mobile = entered;
                $('#recovery-phone-display').text(entered);
                $('#recovery-code').val('');
                enterStep('otp');
                beginCooldown();
                showMessage('success', serverMessage(res, 'اگر این شماره در سامانه ثبت شده باشد، کد تایید ارسال می‌شود.'));
            })
            .fail(function (xhr) { showMessage('error', errorMessage(xhr)); })
            .always(function () { setWorking(false, '#recovery-send-code', 'ارسال کد تایید'); });
    }
    function submitCode() {
        if (isSubmitting) { return; }
        if (!backendConfigured()) { showMessage('warning', 'تنظیمات API بازیابی کامل نیست.'); return; }
        var code = normalizeDigits($('#recovery-code').val()).replace(/\D/g, '');
        if (!/^\d{4,8}$/.test(code)) {
            showMessage('warning', 'کد تایید معتبر را وارد کنید.');
            return;
        }
        setWorking(true, '#recovery-confirm-code', 'تایید و ارسال رمز موقت');
        postRecovery(config.verifyAndSendTemporaryPassword, { mobile: mobile, code: code })
            .done(function (res) {
                if (!res || res.success !== true) {
                    showMessage('error', serverMessage(res, 'کد تایید صحیح نیست یا اعتبار آن تمام شده است.'));
                    return;
                }
                showMessage('success', serverMessage(res, 'رمز موقت برای شما پیامک شد.'));
                $('#recovery-done-phone').text(mobile);
                $('#recovery-code').val('');
                enterStep('done');
            })
            .fail(function (xhr) { showMessage('error', errorMessage(xhr)); })
            .always(function () { setWorking(false, '#recovery-confirm-code', 'تایید و ارسال رمز موقت'); });
    }
    function reset() {
        mobile = '';
        cooldownUntil = 0;
        if (timerId) { clearInterval(timerId); timerId = null; }
        $('#recovery-mobile,#recovery-code').val('');
        $('#recovery-timer,#recovery-phone-display,#recovery-done-phone').text('');
        setWorking(false, null, '');
        enterStep('mobile');
    }
    $(function () {
        $('#recovery-send-code').on('click', function () { sendCode(false); });
        $('#recovery-resend-code').on('click', function () { sendCode(true); });
        $('#recovery-confirm-code').on('click', submitCode);
        $('#recovery-edit-mobile').on('click', function () { enterStep('mobile'); });
        $('#forgotPasswordModal').on('hidden.bs.modal', reset);
        $('#recovery-mobile').on('input', function () { this.value = normalizeDigits(this.value).replace(/[^\d+]/g, ''); });
        $('#recovery-code').on('input', function () { this.value = normalizeDigits(this.value).replace(/\D/g, ''); });
        $('#password-visibility').on('click', function () {
            var input = document.getElementById('password');
            var visible = input.type === 'password';
            input.type = visible ? 'text' : 'password';
            $(this).attr('aria-label', visible ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور').attr('aria-pressed', visible ? 'true' : 'false');
        });
        // Support Enter without changing the existing LoginToPortal behavior.
        $('#username,#password').on('keydown', function (event) {
            if (event.key === 'Enter') { event.preventDefault(); window.LoginToPortal(); }
        });
        $('#recovery-mobile').on('keydown', function (event) { if (event.key === 'Enter') { event.preventDefault(); sendCode(false); } });
        $('#recovery-code').on('keydown', function (event) { if (event.key === 'Enter') { event.preventDefault(); submitCode(); } });
    });
})(window, jQuery);
