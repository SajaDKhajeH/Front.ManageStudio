/*
 * The public demo (Session/Options `demo`, the API's DemoOptions): every page says so.
 *  - a thin striped line along the top edge, on every page, that never takes space or clicks;
 *  - a small «نسخهٔ نمایشی» badge in the bottom-left corner, which opens the explanation again;
 *  - the explanation as a snackbar, once per browser session (sessionStorage), until it is closed.
 * Off everywhere else: without `demo` nothing here touches the page.
 * MasPage.Master loads it with data-auto (the answer comes from the account UI's cache, or one request);
 * Login.aspx calls StudioDemoMode.apply(answer) with the Session/Options answer it already has.
 * demo-mode-v1.css also hides the account menu's «امنیت حساب» (account-center-v3.js stays off in the demo).
 * Personnel.aspx asks isOn() before it offers the password of an existing user (the API refuses it in the demo).
 * Needs studio-storage.js (MasPage) and the page's `baseUrl`.
 */
(function (w, d) {
    'use strict';

    var OPTIONS_KEY = 'studio-account-options'; // shared with account-ui-v3.js
    var SEEN_KEY = 'studio-demo-notice';
    var applied = false;
    var snackbar = null;

    function el(tag, className, text) {
        var node = d.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function seen() {
        try { return sessionStorage.getItem(SEEN_KEY) === '1'; } catch (e) { return false; }
    }

    function markSeen() {
        try { sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* storage unavailable */ }
    }

    function closeSnackbar() {
        if (!snackbar) return;
        markSeen();
        var node = snackbar;
        snackbar = null;
        node.classList.remove('is-open');
        setTimeout(function () { node.remove(); }, 250);
    }

    function openSnackbar(focus) {
        if (snackbar) return;
        snackbar = el('section', 'demo-snackbar');
        snackbar.setAttribute('role', 'status');
        snackbar.setAttribute('aria-labelledby', 'demoSnackbarTitle');
        snackbar.dir = 'rtl';

        var text = el('div', 'demo-snackbar-text');
        var title = el('strong', '', 'این نسخهٔ نمایشی است');
        title.id = 'demoSnackbarTitle';
        text.append(title,
            el('p', '', 'اطلاعات این سامانه نمونه است و ممکن است پاک شود؛ اطلاعات واقعی وارد نکنید.'),
            el('p', 'demo-snackbar-muted', 'تغییر رمز عبور، ورود دومرحله‌ای و ورودهای اخیر در این نسخه غیرفعال است.'));

        var ok = el('button', 'demo-snackbar-ok', 'متوجه شدم');
        ok.type = 'button';
        ok.addEventListener('click', closeSnackbar);

        snackbar.append(text, ok);
        d.body.append(snackbar);
        // Next frame, so the entrance plays (or not, with reduced motion).
        w.requestAnimationFrame(function () { if (snackbar) snackbar.classList.add('is-open'); });
        if (focus) ok.focus();
    }

    function apply(options) {
        if (applied || !options || !options.demo || !d.body) return;
        applied = true;
        d.documentElement.classList.add('studio-demo');

        var stripe = el('div', 'demo-stripe');
        stripe.setAttribute('aria-hidden', 'true');

        var badge = el('button', 'demo-badge', 'نسخهٔ نمایشی');
        badge.type = 'button';
        badge.title = 'دربارهٔ نسخهٔ نمایشی';
        badge.addEventListener('click', function () {
            if (snackbar) closeSnackbar();
            else openSnackbar(true);
        });

        d.body.append(stripe, badge);
        d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSnackbar(); });
        if (!seen()) openSnackbar(false);
    }

    w.StudioDemoMode = { apply: apply, isOn: function () { return applied; } };

    var script = d.currentScript;
    if (!script || !script.hasAttribute('data-auto')) return;

    function start() {
        var cached = null;
        try { cached = JSON.parse((w.getLocalStorage && w.getLocalStorage(OPTIONS_KEY)) || 'null'); } catch (e) { cached = null; }
        if (cached) {
            apply(cached);
            return;
        }
        if (typeof baseUrl === 'undefined' || !w.jQuery) return; // the page's let binding
        w.jQuery.getJSON(baseUrl + '/Session/Options').done(function (answer) {
            if (w.saveLocalStorage) w.saveLocalStorage(OPTIONS_KEY, JSON.stringify(answer), 300);
            apply(answer);
        });
    }

    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start);
    else start();
})(window, document);
