/*
 * Support session (a platform admin acting as a staff member): the warning bar and its «پایان» button.
 * Needs studio-storage.js and auth-session-v3.js. Does nothing for a normal sign-in.
 */
(function (w, d) {
    'use strict';

    var login = w.StudioAuth && w.StudioAuth.read();
    var info = login && login.impersonation;
    if (!info) return;

    var bar = d.createElement('div');
    bar.setAttribute('role', 'status');
    bar.dir = 'rtl';
    bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;flex-wrap:wrap;' +
        'gap:12px;align-items:center;justify-content:center;padding:8px 16px;color:#fff;font-size:13px;' +
        'box-shadow:0 -4px 16px rgba(0,0,0,.18);background:' + (info.allowWrite ? '#b3261e' : '#8a5300');

    var text = d.createElement('strong');
    var end = d.createElement('button');
    end.type = 'button';
    end.textContent = 'پایان دسترسی';
    end.style.cssText = 'border:0;border-radius:8px;padding:8px 14px;min-height:36px;background:#fff;color:#1b2c4d;font-weight:700';
    bar.append(text, end);

    function leave() {
        w.StudioAuth.logout().then(function () {
            w.close(); // the tab ManageTenants opened; a tab opened by hand stays and goes to the sign-in page
            w.location.href = 'Login.aspx';
        });
    }

    function render() {
        var minutes = Math.ceil((info.endsAt - Date.now()) / 60000);
        if (minutes <= 0) {
            w.clearInterval(timer);
            leave();
            return;
        }
        text.textContent = 'نشست پشتیبانی: شما به‌جای «' + info.userName + '» هستید · ' +
            (info.allowWrite ? 'تغییرات واقعی ثبت و پیامک‌ها ارسال می‌شوند' : 'فقط مشاهده') +
            ' · ' + minutes.toLocaleString('fa-IR') + ' دقیقه مانده';
    }

    end.addEventListener('click', function () { end.disabled = true; leave(); });
    var timer = w.setInterval(render, 15000);
    render();
    d.body.appendChild(bar);
    d.body.style.paddingBottom = '56px';
})(window, document);
