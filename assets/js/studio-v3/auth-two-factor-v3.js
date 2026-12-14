/*
 * Two-factor sign-in (AUTH 2) on Login.aspx: the step between the password and the role choice.
 * Needs two-factor-ui-v3.js, jQuery and the page's `baseUrl`.
 */
(function (w, d, $) {
    'use strict';

    var ui = w.StudioTwoFactorUi;
    var DEVICE_KEY = 'studio-2fa-device:';

    function deviceKey(username) { return DEVICE_KEY + String(username || '').trim().toLowerCase(); }

    /** The token that lets this browser skip the code for this user name, if it has one. */
    function deviceToken(username) {
        try { return localStorage.getItem(deviceKey(username)) || null; } catch (e) { return null; }
    }

    function remember(username, token) {
        try { if (token) localStorage.setItem(deviceKey(username), token); } catch (e) { /* storage unavailable */ }
    }

    function call(route, body) {
        return new Promise(function (resolve) {
            $.ajax({
                type: 'POST',
                url: baseUrl + '/Authentication/' + route, // the page's let binding, not a window property
                data: JSON.stringify(body),
                contentType: 'application/json; charset=utf-8',
                dataType: 'json',
                success: resolve,
                error: function (err) {
                    var json = err.responseJSON;
                    resolve(json && json.success === false && json.message ? json : {
                        success: false,
                        message: (json && json.title) || 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.'
                    });
                }
            });
        });
    }

    /**
     * @param {object} options { form, panel, username, login (the Login answer), onSignedIn(data) }
     * onSignedIn gets what Login returns without two-factor: a token, or the roles and a ticket.
     */
    function start(options) {
        var form = options.form, panel = options.panel;
        var ticket = options.login.loginTicket;
        var heading = ui.el('h3', 'tf-title');
        var body = ui.el('div', 'tf-body');
        var back = ui.button('بازگشت به ورود', 'tf-link', close);

        panel.replaceChildren(heading, body, back);
        form.hidden = true;
        panel.hidden = false;

        function close() {
            panel.hidden = true;
            panel.replaceChildren();
            form.hidden = false;
            d.getElementById('password').value = '';
            d.getElementById('password').focus();
        }

        /** An error text to show in the step, or null when the step is over. */
        function failed(result) {
            if (result.errorType !== 'Unauthorized') return result.message;
            // The ticket is gone (time out, too many codes, paused): only the password step helps.
            toastr.error(result.message);
            close();
            return null;
        }

        function finish(data) {
            panel.hidden = true;
            panel.replaceChildren();
            form.hidden = false;
            options.onSignedIn(data);
        }

        function codeStep() {
            var backup = false;
            var intro = ui.el('p', 'tf-text');
            var field = ui.codeField('tf-code');
            var rememberLabel = ui.el('label', 'tf-check');
            var rememberBox = ui.el('input');
            rememberBox.type = 'checkbox';
            rememberLabel.append(rememberBox, d.createTextNode(' این دستگاه را ۳۰ روز به خاطر بسپار (روی کامپیوتر مشترک فعال نکنید)'));
            var error = ui.message();
            var submit = ui.button('تأیید', 'tf-primary', send);
            var toggle = ui.button('', 'tf-link', function () { backup = !backup; show(); });

            function show() {
                heading.textContent = 'کد تأیید';
                intro.textContent = backup
                    ? 'یکی از کدهای پشتیبان استفاده‌نشده را وارد کنید.'
                    : 'کد ۶ رقمی برنامهٔ تأیید هویت را وارد کنید.';
                field.wrap.firstChild.textContent = backup ? 'کد پشتیبان' : 'کد ۶ رقمی برنامه';
                field.box.maxLength = backup ? 14 : 6;
                field.box.setAttribute('inputmode', backup ? 'text' : 'numeric');
                field.box.value = '';
                error.textContent = '';
                toggle.textContent = backup ? 'از کد برنامه استفاده می‌کنم' : 'از کد پشتیبان استفاده می‌کنم';
                field.box.focus();
            }

            function send() {
                if (submit.disabled) return;
                if (!field.box.value.trim() || (!backup && ui.digits(field.box.value).length !== 6)) {
                    error.textContent = 'کد را کامل وارد کنید.';
                    return;
                }
                submit.disabled = true;
                error.textContent = '';
                call('VerifyTwoFactor', { loginTicket: ticket, code: field.box.value, rememberDevice: rememberBox.checked })
                    .then(function (result) {
                        submit.disabled = false;
                        if (result.success) {
                            remember(options.username, result.data.deviceToken);
                            finish(result.data);
                            return;
                        }
                        var text = failed(result);
                        if (text) {
                            error.textContent = text;
                            field.box.select();
                        }
                    });
            }

            field.box.addEventListener('input', function () {
                if (!backup && ui.digits(field.box.value).length === 6) send();
            });
            field.box.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') { e.preventDefault(); send(); }
            });
            body.replaceChildren(intro, field.wrap, rememberLabel, error, submit, toggle);
            show();
        }

        function setupStep() {
            heading.textContent = 'راه‌اندازی ورود دومرحله‌ای';
            body.replaceChildren(ui.el('p', 'tf-text', 'در حال آماده‌سازی…'));
            call('SetupTwoFactorByTicket', { loginTicket: ticket }).then(function (result) {
                if (!result.success) {
                    var text = failed(result);
                    if (text) body.replaceChildren(ui.el('p', 'tf-message', text));
                    return;
                }
                ui.setup(body, result.data, function (code) {
                    return call('ConfirmTwoFactorByTicket', { loginTicket: ticket, code: code }).then(function (confirmed) {
                        if (!confirmed.success) return failed(confirmed);
                        heading.textContent = 'کدهای پشتیبان';
                        back.hidden = true;
                        ui.recoveryCodes(body, confirmed.data.recoveryCodes, function () { finish(confirmed.data); });
                        return null;
                    });
                });
                body.prepend(ui.el('p', 'tf-text tf-strong', 'ورود دومرحله‌ای برای حساب مدیر الزامی است.'));
            });
        }

        if (options.login.twoFactorSetupRequired) setupStep();
        else codeStep();
    }

    w.StudioTwoFactorLogin = { start: start, deviceToken: deviceToken };
})(window, document, jQuery);
