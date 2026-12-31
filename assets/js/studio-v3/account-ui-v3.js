/*
 * Account UI of the staff shell (AUTH 4), on only while Session/Options says `accountUi`:
 *  - «تغییر نقش» in the account menu,
 *  - a warning five minutes before the session ends,
 *  - sign-in again over the page when it has expired, so a half-filled form is not lost (a session ended on purpose
 *    still leaves the page),
 *  - a stop when another tab signs in as someone else or switches the role.
 * Needs studio-storage.js, auth-session-v3.js, auth-landing-v3.js, jQuery and the page's `baseUrl`.
 * With the switch off (or an older API) nothing here changes the page.
 */
(function (w, d, $) {
    'use strict';

    var script = d.currentScript;
    var ROOT = (script && script.getAttribute('data-root')) || '/';
    var OPTIONS_KEY = 'studio-account-options';
    var WARN_MS = 5 * 60000;
    var EARLY_MS = 2 * 60000; // a refusal this long before the expected end is not an expiry

    var options = null;   // the Session/Options answer
    var me = identity();  // who this page was rendered for
    var dialog = null;    // the sign-in dialog, while the session is over (or being renewed)
    var replaced = null;  // the sign-in that has to be replaced
    var banner = null;
    var expectedEnd = 0;  // when this session should expire, as far as the browser knows

    function el(tag, className, text) {
        var node = d.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    // ---------- the stored sign-in ----------

    function claims(token) {
        try {
            return JSON.parse(atob(String(token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
        } catch (e) {
            return {};
        }
    }

    // Read as stored: getLocalStorage would delete an ended entry before it is noticed here.
    function stored() {
        try {
            var entry = JSON.parse(localStorage.getItem('login') || 'null');
            var login = entry && JSON.parse(entry.data || 'null');
            if (!login || !login.token) return null;
            login.endsAt = entry.expire ? new Date(entry.expire).getTime() : 0;
            return login;
        } catch (e) {
            return null;
        }
    }

    function identity() {
        var login = stored();
        if (!login) return null;
        var payload = claims(login.token);
        return { userId: String(payload.UserId || ''), role: login.role, token: login.token, sid: payload.sid || '' };
    }

    // Kept, because an ended entry is removed from storage before anyone can ask.
    function noteExpectedEnd() {
        var login = stored();
        if (!login) return;
        if (!login.refreshToken) {
            expectedEnd = (claims(login.token).exp || 0) * 1000;
            return;
        }
        var idle = options && options.idleMinutes && login.issuedAt
            ? login.issuedAt + options.idleMinutes * 60000
            : Infinity;
        expectedEnd = Math.min(login.endsAt || Infinity, idle);
    }

    function isOther(now) { return now.userId !== me.userId || now.role !== me.role; }

    // ---------- sign-in again, over the page ----------

    function createDialog() {
        var node = el('dialog', 'acu-reauth');
        node.dir = 'rtl';
        // Escape must not drop the user onto a page that can no longer save.
        node.addEventListener('cancel', function (e) { e.preventDefault(); });
        d.body.append(node);
        return node;
    }

    // This page was built for someone else: saving its form now would save it under the new name or role.
    function showOtherAccount() {
        askReload('با حساب یا نقش دیگری وارد شدید');
    }

    function askReload(heading) {
        if (!dialog) dialog = createDialog();
        if (dialog.dataset.other) return;
        dialog.dataset.other = '1';
        if (banner) banner.hidden = true;
        var title = el('h2', 'acu-title', heading);
        title.id = 'acu-reauth-title';
        var reload = el('button', 'acu-btn acu-primary', 'بارگذاری دوبارهٔ صفحه');
        reload.type = 'button';
        reload.addEventListener('click', function () { location.reload(); });
        dialog.setAttribute('aria-labelledby', title.id);
        dialog.replaceChildren(title,
            el('p', 'acu-text', 'برای ادامه صفحه باید دوباره بارگذاری شود و اطلاعات ذخیره‌نشده از بین می‌رود.'),
            reload);
        if (!dialog.open) dialog.showModal();
        reload.focus();
    }

    // Another tab may have changed who is signed in.
    function watchAccount() {
        if (dialog) {
            checkSignedIn();
            return;
        }
        var now = identity();
        if (me && now && isOther(now)) showOtherAccount();
    }

    function openSignIn(ended) {
        if (dialog) return;
        replaced = identity() || me;
        if (banner) banner.hidden = true;

        var title = el('h2', 'acu-title', ended ? 'نشست شما تمام شده است' : 'ورود دوباره');
        title.id = 'acu-reauth-title';
        var hint = el('p', 'acu-text', 'برای ادامه دوباره وارد شوید؛ اطلاعاتی که در این صفحه وارد کرده‌اید حفظ می‌شود.');
        var address = ROOT + 'Login.aspx?reauth=1&role=' + encodeURIComponent(me.role || '');
        var frame = el('iframe', 'acu-frame');
        frame.title = 'ورود به سامانه';
        frame.src = address;

        // Also the way in if the server refuses to be framed.
        var link = el('a', 'acu-btn', 'ورود در زبانهٔ جدید');
        link.href = address;
        link.target = '_blank';
        link.rel = 'noopener';
        var leave = el('button', 'acu-btn', ended ? 'خروج' : 'انصراف');
        leave.type = 'button';
        leave.addEventListener('click', function () {
            if (ended) w.logout();
            else closeSignIn();
        });
        var actions = el('div', 'acu-actions');
        actions.append(link, leave);

        dialog = createDialog();
        dialog.setAttribute('aria-labelledby', title.id);
        dialog.append(title, hint, frame, actions);
        // A modal <dialog> sits above the Bootstrap modal that may hold the half-filled form, and keeps focus here.
        dialog.showModal();
    }

    function closeSignIn() {
        if (!dialog) return;
        dialog.close();
        dialog.remove();
        dialog = null;
        replaced = null;
    }

    // A sign-in finished in the frame or in another tab.
    function checkSignedIn() {
        if (!dialog || dialog.dataset.other) return;
        var now = identity();
        if (!now || w.isJwtExpired(now.token)) return;
        var isNew = now.sid ? now.sid !== replaced.sid : now.token !== replaced.token;
        if (!isNew) return;

        if (isOther(now)) {
            showOtherAccount();
            return;
        }
        closeSignIn();
        if (w.toastr) w.toastr.success('دوباره وارد شدید؛ می‌توانید ادامه دهید.');
        w.ajaxGet('/Setting/MoneyUnit', function (unit) { checkUnit(unit && unit.version); }, function () { /* the cache ends in minutes */ });
    }

    // The studio's money unit changed while this page was open: the amounts and the unit on it are of before.
    function checkUnit(version) {
        if (version && typeof AppConfig !== 'undefined' && AppConfig.unitVersion && version !== AppConfig.unitVersion) {
            w.removeLocalStorage('setting');
            askReload('واحد پول آتلیه تغییر کرده است');
        }
    }

    // Another tab signed in again and read the settings (AppConfig in the master).
    function watchUnit(value) {
        try { checkUnit(JSON.parse(JSON.parse(value).data).unitVersion); } catch (e) { /* removed, or not readable */ }
    }

    /** The master calls this instead of leaving the page on a 401. True when it is handled here. */
    function sessionEnded() {
        if (!options || !options.accountUi || !me || !w.HTMLDialogElement) return false;
        if (dialog) return true;
        noteExpectedEnd();
        // Refused well before its time: signed out from elsewhere, or deactivated. That leaves the page, as before.
        if (expectedEnd - Date.now() > EARLY_MS) return false;
        openSignIn(true);
        return true;
    }

    // ---------- warning before the end ----------

    function showWarning(minutes, canContinue) {
        if (!banner) {
            banner = el('div', 'acu-banner');
            banner.dir = 'rtl';
            banner.setAttribute('role', 'alert');
            var button = el('button', 'acu-btn acu-primary');
            button.type = 'button';
            banner.append(el('span', 'acu-text'), button);
            d.body.append(banner);
        }
        var count = Math.max(1, minutes).toLocaleString('fa-IR');
        var text = canContinue
            ? 'به دلیل بی‌کاری، ' + count + ' دقیقهٔ دیگر خارج می‌شوید.'
            : 'نشست شما ' + count + ' دقیقهٔ دیگر تمام می‌شود.';
        // Only on a change, so a screen reader is not interrupted twice a minute.
        if (banner.firstChild.textContent !== text) banner.firstChild.textContent = text;
        var action = banner.lastChild;
        action.textContent = canContinue ? 'ادامه می‌دهم' : 'ورود دوباره';
        action.onclick = canContinue
            ? function () {
                banner.hidden = true;
                var login = stored();
                if (login) w.StudioAuth.ensureToken(login.token).catch(function () { /* the next request tries again */ });
            }
            : function () { openSignIn(false); };
        banner.hidden = false;
    }

    function tick() {
        checkSignedIn();
        if (dialog || !me) return;
        noteExpectedEnd();
        var login = stored();
        if (!login || !login.refreshToken || !login.endsAt) return;

        var now = Date.now();
        var untilEnd = login.endsAt - now;
        var untilIdle = options.idleMinutes && login.issuedAt
            ? login.issuedAt + options.idleMinutes * 60000 - now
            : Infinity;
        var left = Math.min(untilEnd, untilIdle);

        if (left <= 0) sessionEnded();
        else if (left <= WARN_MS) showWarning(Math.ceil(left / 60000), untilIdle < untilEnd);
        else if (banner) banner.hidden = true;
    }

    // ---------- role switch ----------

    function addRoleSwitch() {
        var menu = d.getElementById('menuProfile');
        if (!menu || !options.enabled || !me) return;
        w.ajaxAuthCall('GET', '/Session/Roles', null, function (res) {
            var others = (res && res.success && res.data || []).filter(function (role) { return role.name !== me.role; });
            if (!others.length) return;
            var signOut = menu.lastElementChild;
            var header = el('li');
            header.append(el('h6', 'dropdown-header', 'تغییر نقش'));
            menu.insertBefore(header, signOut);
            others.forEach(function (role) {
                var button = el('button', 'dropdown-item acu-role-item', role.title || role.name);
                button.type = 'button';
                button.addEventListener('click', function () { switchRole(role.name, button); });
                var item = el('li');
                item.append(button);
                menu.insertBefore(item, signOut);
            });
        }).catch(function () { /* the menu stays as it was */ });
    }

    function switchRole(role, button) {
        if (button.disabled) return;
        button.disabled = true;
        function failed() {
            button.disabled = false;
            if (w.toastr) w.toastr.error('تغییر نقش انجام نشد. دوباره تلاش کنید.');
        }
        w.ajaxAuthCall('POST', '/Session/SwitchRole', { role: role }, function (res) {
            if (!res.success) {
                button.disabled = false;
                if (w.toastr) w.toastr.error(res.message);
                return;
            }
            w.StudioAuth.save(res.data);
            location.href = ROOT + w.StudioLanding(res.data.role);
        }, failed).catch(function () { /* handled by failed */ });
    }

    // ---------- start ----------

    function start(answer) {
        if (!answer || !answer.accountUi) return;
        options = answer;
        addRoleSwitch();
        setInterval(tick, 30000);
        setInterval(checkSignedIn, 1000);
        w.addEventListener('storage', function (e) { if (e.key === 'login') watchAccount(); else if (e.key === 'setting') watchUnit(e.newValue); });
        d.addEventListener('visibilitychange', function () {
            if (d.hidden) return;
            watchAccount();
            tick();
        });
        tick();
    }

    w.StudioAccountUi = { sessionEnded: sessionEnded };

    // Cached for a few minutes, so every page does not ask.
    var cached = null;
    try { cached = JSON.parse(w.getLocalStorage(OPTIONS_KEY) || 'null'); } catch (e) { cached = null; }
    if (cached) start(cached);
    else $.getJSON(baseUrl + '/Session/Options').done(function (answer) { // the page's let binding
        w.saveLocalStorage(OPTIONS_KEY, JSON.stringify(answer), 300);
        start(answer);
    });
})(window, document, jQuery);
