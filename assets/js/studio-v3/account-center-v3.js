/*
 * «امنیت حساب» on PersonnelProfile.aspx (AUTH 4): password, devices and recent sign-ins of the signed-in user, in a tab
 * next to the profile. Two-factor stays in account-security-v3.js. On only while Session/Options says `accountUi`.
 * Off in the demo (Session/Options `demo`): the API refuses all of it there, and two-factor is off too.
 * Needs two-factor-ui-v3.js, auth-password-v3.js, auth-session-v3.js and the master page's ajaxAuthCall.
 */
(function (w, d, $) {
    'use strict';

    var tabs = d.getElementById('profileTabs');
    var panel = d.getElementById('securityPanel');
    var profile = d.getElementById('mahyaStaffProfile');
    var ui = w.StudioTwoFactorUi;
    // On somebody else's profile (or a chosen one) these would read as theirs.
    if (!tabs || !panel || !profile || !ui || new URLSearchParams(location.search).has('id')) return;

    var passwordCard = d.getElementById('accountPassword');
    var devicesCard = d.getElementById('accountDevices');
    var signInsCard = d.getElementById('accountSignIns');
    var sessionsOn = false;
    var loaded = false;
    var seq = { devices: 0, signIns: 0 };

    function call(method, route, data) {
        return new Promise(function (resolve) {
            function failed(err) {
                var json = err && err.responseJSON;
                resolve({ success: false, message: (json && (json.message || json.title)) || 'ارتباط با سرور برقرار نشد.' });
            }
            w.ajaxAuthCall(method, route, data, resolve, failed).catch(function () { /* handled by failed */ });
        });
    }

    function body(card) { return card.querySelector('[data-acu-body]'); }

    // ---------- password ----------

    function buildPassword() {
        var current = ui.input('acu-current', 'رمز عبور فعلی', { type: 'password', autocomplete: 'current-password' });
        var next = ui.input('acu-new', 'رمز عبور جدید', { type: 'password', autocomplete: 'new-password', maxlength: '64' });
        var again = ui.input('acu-again', 'تکرار رمز عبور جدید', { type: 'password', autocomplete: 'new-password', maxlength: '64' });
        var list = ui.el('ul', 'ap-rules');
        var error = ui.message();
        var done = ui.el('p', 'acu-success');
        done.setAttribute('role', 'status');
        var submit = ui.button('تغییر رمز', 'tf-primary');
        submit.type = 'submit';

        var form = ui.el('form', 'tf-body');
        form.noValidate = true;
        form.append(current.wrap, next.wrap, again.wrap, list, error, done, submit);
        body(passwordCard).replaceChildren(form);
        var rules = w.StudioPasswordStep.rules(list, next.box, again.box);

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (submit.disabled) return;
            done.textContent = '';
            var unmet = rules.error();
            error.textContent = !current.box.value ? 'رمز فعلی را وارد کنید.' : unmet ? 'این مورد برقرار نیست: ' + unmet : '';
            if (error.textContent) return;
            submit.disabled = true;
            call('PATCH', '/Authentication/ChangePassword', { password: next.box.value, currentPassword: current.box.value })
                .then(function (result) {
                    submit.disabled = false;
                    if (!result.success) {
                        error.textContent = result.message;
                        return;
                    }
                    form.reset();
                    rules.update();
                    done.textContent = 'رمز عبور تغییر کرد.';
                    loadDevices(); // the other devices were signed out
                });
        });
    }

    // ---------- devices ----------

    function describe(userAgent) {
        var text = String(userAgent || '');
        var browser = /Edg\//.test(text) ? 'Edge' : /OPR\//.test(text) ? 'Opera' : /Firefox\//.test(text) ? 'Firefox'
            : /Chrome\//.test(text) ? 'Chrome' : /Safari\//.test(text) ? 'Safari' : 'مرورگر نامشخص';
        var system = /Android/.test(text) ? 'اندروید' : /iPhone|iPad/.test(text) ? 'iOS' : /Windows/.test(text) ? 'ویندوز'
            : /Mac OS/.test(text) ? 'مک' : /Linux/.test(text) ? 'لینوکس' : '';
        return system ? browser + ' · ' + system : browser;
    }

    var clock = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
        timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
    });

    function when(value) {
        var date = new Date(value);
        return isNaN(date.getTime()) ? '' : clock.format(date);
    }

    function row(title, badge, badgeClass, detail, action) {
        var item = ui.el('li', 'acu-row');
        var info = ui.el('div', 'acu-info');
        var head = ui.el('div', 'acu-head');
        head.append(ui.el('strong', '', title));
        if (badge) head.append(ui.el('span', 'acu-badge ' + badgeClass, badge));
        info.append(head, ui.el('span', 'acu-meta', detail));
        item.append(info);
        if (action) item.append(action);
        return item;
    }

    function retry(card, message, load) {
        var box = ui.message();
        box.textContent = message;
        body(card).replaceChildren(box, ui.button('تلاش دوباره', '', load));
    }

    function loading(card) { body(card).replaceChildren(ui.el('p', 'tf-text', 'در حال دریافت…')); }

    function leave() {
        w.StudioAuth.logout().then(function () { location.href = 'Logout.aspx'; });
    }

    /** Signs out one device or several; `current` means this browser is among them. */
    function revoke(button, question, route, data, current) {
        if (button.disabled || !w.confirm(question)) return;
        button.disabled = true;
        call('POST', route, data).then(function (result) {
            button.disabled = false;
            if (!result.success) {
                w.toastr.error(result.message);
                return;
            }
            if (current) leave();
            else loadDevices();
        });
    }

    function loadDevices() {
        if (!sessionsOn) return;
        var n = ++seq.devices;
        loading(devicesCard);
        call('GET', '/Session/List', null).then(function (result) {
            if (n !== seq.devices) return;
            if (!result.success || !Array.isArray(result.data)) {
                retry(devicesCard, result.message, loadDevices);
                return;
            }
            var list = ui.el('ul', 'acu-list');
            result.data.forEach(function (session) {
                var out = ui.button('خروج', 'tf-danger', function () {
                    revoke(out, session.current ? 'از همین دستگاه خارج می‌شوید. ادامه می‌دهید؟' : 'این دستگاه از حساب شما خارج شود؟',
                        '/Session/Revoke', { sid: session.sid }, session.current);
                });
                out.setAttribute('aria-label', 'خروج از ' + describe(session.userAgent));
                list.append(row(describe(session.userAgent), session.current ? 'همین دستگاه' : '', 'is-ok',
                    'آخرین فعالیت: ' + when(session.lastSeenUtc) + (session.ip ? ' · ' + session.ip : ''), out));
            });
            var others = ui.button('خروج از دستگاه‌های دیگر', '', function () {
                revoke(others, 'همهٔ دستگاه‌های دیگر از حساب شما خارج شوند؟', '/Session/RevokeAll', { keepCurrent: true }, false);
            });
            others.disabled = result.data.length < 2;
            var all = ui.button('خروج از همه', 'tf-danger', function () {
                revoke(all, 'از همهٔ دستگاه‌ها، از جمله همین دستگاه، خارج می‌شوید. ادامه می‌دهید؟',
                    '/Session/RevokeAll', { keepCurrent: false }, true);
            });
            var actions = ui.el('div', 'tf-actions');
            actions.append(others, all);
            body(devicesCard).replaceChildren(list, actions);
        });
    }

    // ---------- recent sign-ins ----------

    function loadSignIns() {
        var n = ++seq.signIns;
        loading(signInsCard);
        call('GET', '/Session/RecentSignIns', null).then(function (result) {
            if (n !== seq.signIns) return;
            if (!result.success || !Array.isArray(result.data)) {
                retry(signInsCard, result.message, loadSignIns);
                return;
            }
            if (!result.data.length) {
                body(signInsCard).replaceChildren(ui.el('p', 'tf-text', 'ورودی ثبت نشده است.'));
                return;
            }
            var list = ui.el('ul', 'acu-list');
            result.data.forEach(function (entry) {
                list.append(row(describe(entry.userAgent), entry.isSuccess ? 'موفق' : 'ناموفق', entry.isSuccess ? 'is-ok' : 'is-bad',
                    when(entry.occurredAtUtc) + (entry.ipAddress ? ' · ' + entry.ipAddress : '')));
            });
            body(signInsCard).replaceChildren(list);
        });
    }

    // ---------- side menu (one section at a time, like the profile's) ----------

    var menu = panel.querySelector('.acs-nav');
    var items = Array.prototype.slice.call(menu.querySelectorAll('[data-acs]'));

    function show(id) {
        items.forEach(function (item) {
            var on = item.getAttribute('data-acs') === id;
            if (on) item.setAttribute('aria-current', 'page');
            else item.removeAttribute('aria-current');
            d.getElementById(item.getAttribute('data-acs')).classList.toggle('is-current', on);
        });
    }

    // A menu item is offered only while its card is; account-security-v3.js reveals the two-factor card later.
    function syncMenu() {
        items.forEach(function (item) { item.hidden = d.getElementById(item.getAttribute('data-acs')).hidden; });
    }

    items.forEach(function (item) {
        new MutationObserver(syncMenu).observe(d.getElementById(item.getAttribute('data-acs')),
            { attributes: true, attributeFilter: ['hidden'] });
    });
    menu.addEventListener('click', function (e) {
        var item = e.target.closest('[data-acs]');
        if (item) show(item.getAttribute('data-acs'));
    });

    // ---------- tabs ----------
    // «پرونده من», «کار پرسنل» (the Admin only; staff-day-v1.js) and «امنیت حساب» (only while the account screens are on).

    var team = d.getElementById('staffDayPanel');
    var buttons = Array.prototype.slice.call(tabs.querySelectorAll('[role="tab"]'));
    var securityTab = d.getElementById('tab-security');
    var teamTab = d.getElementById('tab-team');
    var accountOn = false;
    var current = buttons[0];
    // «#security» has to wait until the account screens are known to be on.
    var wanted = location.hash;

    function shown() { return buttons.filter(function (b) { return !b.hidden; }); }
    function byHash() {
        return location.hash === '#security' && !securityTab.hidden ? securityTab
            : location.hash === '#team' && !teamTab.hidden ? teamTab : buttons[0];
    }

    function select(button, focus) {
        var name = button.id.slice(4);
        current = button;
        buttons.forEach(function (other) {
            var on = other === button;
            other.setAttribute('aria-selected', String(on));
            other.tabIndex = on ? 0 : -1;
        });
        profile.hidden = name !== 'profile';
        team.hidden = name !== 'team';
        // With the account screens off this panel is only the two-factor card under the profile.
        panel.hidden = accountOn ? name !== 'security' : name !== 'profile';
        history.replaceState(null, '', location.pathname + location.search + (name === 'profile' ? '' : '#' + name));
        if (focus) button.focus();
        if (name === 'security' && !loaded) {
            loaded = true;
            buildPassword();
            loadDevices();
            loadSignIns();
        }
        d.dispatchEvent(new CustomEvent('studio:profile-tab', { detail: name }));
    }

    tabs.addEventListener('click', function (e) {
        var button = e.target.closest('[role="tab"]');
        if (button) select(button, false);
    });
    tabs.addEventListener('keydown', function (e) {
        var list = shown(), at = list.indexOf(e.target);
        if (at < 0 || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
        e.preventDefault();
        // Right to left: the next tab is on the left.
        select(list[(at + (e.key === 'ArrowLeft' ? 1 : list.length - 1)) % list.length], true);
    });

    // The account menu links to #security; on this page that changes only the hash.
    w.addEventListener('hashchange', function () {
        if (!tabs.hidden && /^#(security|team)$/.test(location.hash)) select(byHash(), false);
    });

    // account-2fa-coach-v3.js waits for data-account before it scrolls to the two-factor card.
    w.addEventListener('studio:show-two-factor', function () {
        if (!accountOn) return;
        select(securityTab, false);
        show('accountSecurity');
    });

    // Cosmetic: the API answers this tab to nobody else (owner's decision: not a secretary either).
    function isAdmin() {
        try { return (JSON.parse(w.getLocalStorage('login') || '{}') || {}).role === 'Admin'; } catch (e) { return false; }
    }
    if (team && isAdmin()) {
        profile.setAttribute('role', 'tabpanel');
        teamTab.hidden = false;
        securityTab.hidden = true;
        tabs.hidden = false;
        select(byHash(), false);
    }

    $.getJSON(baseUrl + '/Session/Options').done(function (options) {
        if (!options || !options.accountUi || options.demo) {
            panel.dataset.account = 'off';
            return;
        }
        sessionsOn = !!options.enabled;
        profile.setAttribute('role', 'tabpanel');
        panel.setAttribute('role', 'tabpanel');
        passwordCard.hidden = false;
        signInsCard.hidden = false;
        devicesCard.hidden = !sessionsOn;
        tabs.hidden = securityTab.hidden = false;
        accountOn = true;
        panel.classList.add('is-split');
        panel.querySelector('[data-acs-head]').hidden = false;
        menu.hidden = false;
        syncMenu();
        show('accountPassword');
        select(wanted === '#security' && current === buttons[0] ? securityTab : current, false);
        panel.dataset.account = 'on';
    }).fail(function () { panel.dataset.account = 'off'; });
})(window, document, jQuery);
