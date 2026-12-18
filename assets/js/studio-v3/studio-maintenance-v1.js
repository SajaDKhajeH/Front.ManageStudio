/* Studio maintenance overlay.
 *
 * While a deploy runs, the API (and sometimes this site) is replaced by app_offline.htm (HTTP 503, no CORS headers). A page that is already
 * open then sees failing calls: status 0 (blocked cross-origin 503), 502, 503 or 504. This module turns those into a calm
 * "system is updating" screen instead of a pile of error toasts, keeps the page (and any unsaved form) alive underneath,
 * polls the API health endpoint and removes the screen by itself as soon as the API answers again.
 *
 * Triggered only by the `studio:api-error` event that ajaxAuthCall already dispatches (MasPage.Master) — no shared global is patched.
 * Other pages: jQuery pages (Login, r.aspx, ProjectRules) are covered by jQuery's own ajaxError event; fetch-based pages (customer
 * portal) call window.dispatchEvent(new CustomEvent('studio:maintenance-suspect')) when a request fails at network level.
 * Nothing here touches API data: all text is constant.
 */
(function () {
    'use strict';
    if (window.StudioMaintenance) return;

    var SUSPECT_STATUSES = { 0: 1, 502: 1, 503: 1, 504: 1 };
    var PROBE_TIMEOUT_MS = 6000;
    var POLL_MIN_MS = 3000, POLL_MAX_MS = 10000;

    var state = { root: null, open: false, checking: false, dismissed: false, timer: null, delay: POLL_MIN_MS, since: 0, tick: null, mode: 'update' };
    var els = {};

    var COPY = {
        update: { title: 'در حال به‌روزرسانی سیستم هستیم', sub: 'نسخه‌ی تازه در حال نصب است. به‌محض آماده‌شدن، خودکار به کار شما برمی‌گردیم؛ نیازی به رفرش نیست و اطلاعاتی که روی صفحه دارید حفظ می‌شود.' },
        offline: { title: 'اتصال شما به اینترنت قطع است', sub: 'به‌محض وصل‌شدن دوباره‌ی اینترنت، خودکار ادامه می‌دهیم. اطلاعات روی صفحه حفظ شده است.' }
    };

    function fa(n) { return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.charAt(d); }); }
    function pad(n) { return (n < 10 ? '0' : '') + n; }

    function apiBase() {
        try { if (typeof baseUrl === 'string' && baseUrl) return baseUrl; } catch (e) { /* page without the staff/login API helpers */ }
        return typeof window.customerApiBaseUrl === 'string' ? window.customerApiBaseUrl : '';   // customer portal pages
    }

    /* ---------- build ---------- */
    function aperture() {
        var blade = '<g transform="rotate(%R%)"><g transform="translate(0 -40)"><path class="stm-blade" d="M0 0 L38 -6 A44 44 0 0 1 0 54 Z" fill="url(#stmBl)" stroke="rgba(255,255,255,.28)" stroke-width=".8" stroke-linejoin="round"/></g></g>';
        var blades = '';
        for (var i = 0; i < 6; i++) blades += blade.replace('%R%', i * 60);
        return '<svg viewBox="0 0 148 148" focusable="false"><defs>' +
            '<linearGradient id="stmG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fa0ff"/><stop offset="1" stop-color="#4fd1c5"/></linearGradient>' +
            '<linearGradient id="stmBl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b6cf0"/><stop offset="1" stop-color="#2a3796"/></linearGradient></defs>' +
            '<circle cx="74" cy="74" r="72" fill="none" stroke="rgba(255,255,255,.1)"/>' +
            '<g class="stm-orbit"><circle cx="74" cy="74" r="72" fill="none" stroke="url(#stmG)" stroke-width="2" stroke-linecap="round" stroke-dasharray="70 380"/><circle class="stm-dot" cx="74" cy="2" r="3.4"/></g>' +
            '<g class="stm-orbit2"><circle cx="74" cy="74" r="62" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1.2" stroke-dasharray="2 9" stroke-linecap="round"/></g>' +
            '<circle cx="74" cy="74" r="52" fill="#0d1730" stroke="rgba(255,255,255,.14)"/>' +
            '<g class="stm-irisg"><g transform="translate(74 74)">' + blades + '</g></g>' +
            '<circle class="stm-core" cx="74" cy="74" r="14" fill="url(#stmG)" opacity=".9"/></svg>';
    }

    function build() {
        if (state.root) return;
        var root = document.createElement('div');
        root.className = 'stm-root';
        root.setAttribute('role', 'alertdialog');
        root.setAttribute('aria-modal', 'true');
        root.setAttribute('aria-labelledby', 'stmTitle');
        root.setAttribute('aria-describedby', 'stmSub');
        // Constant markup only — never put API/user text in here.
        root.innerHTML =
            '<div class="stm-bg" aria-hidden="true"><div class="stm-blob stm-b1"></div><div class="stm-blob stm-b2"></div></div>' +
            '<div class="stm-card" tabindex="-1">' +
            '<div class="stm-mark" aria-hidden="true"><div class="stm-halo"></div>' + aperture() + '</div>' +
            '<h2 class="stm-title" id="stmTitle"></h2>' +
            '<p class="stm-sub" id="stmSub"></p>' +
            '<div class="stm-bar" aria-hidden="true"><i></i></div>' +
            '<div class="stm-foot" role="status" aria-live="polite">' +
            '<span class="stm-pill"><span class="stm-live"></span>مدت انتظار <b id="stmElapsed">۰۰:۰۰</b></span>' +
            '<span class="stm-actions"><button type="button" class="stm-btn" data-action="retry">بررسی دوباره</button>' +
            '<button type="button" class="stm-btn is-ghost" data-action="dismiss">بستن</button></span></div>' +
            '<div class="stm-ok" aria-hidden="true"><svg viewBox="0 0 74 74"><circle cx="37" cy="37" r="28" transform="rotate(-90 37 37)"/><path d="M26 38l8 8 15-17"/></svg><span>آماده شد!</span></div>' +
            '</div>';
        document.body.appendChild(root);
        state.root = root;
        els.title = root.querySelector('#stmTitle');
        els.sub = root.querySelector('#stmSub');
        els.elapsed = root.querySelector('#stmElapsed');
        els.card = root.querySelector('.stm-card');
        root.addEventListener('click', function (ev) {
            var b = ev.target.closest ? ev.target.closest('[data-action]') : null;
            if (!b) return;
            if (b.getAttribute('data-action') === 'retry') { state.delay = POLL_MIN_MS; check(true); }
            else if (b.getAttribute('data-action') === 'dismiss') { state.dismissed = true; hide(); }
        });
        root.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { state.dismissed = true; hide(); } });
    }

    /* ---------- show / hide ---------- */
    function setMode(mode) {
        state.mode = mode;
        els.title.textContent = COPY[mode].title;
        els.sub.textContent = COPY[mode].sub;
    }

    function show(mode) {
        build();
        setMode(mode);
        state.root.classList.remove('is-done');
        if (!state.open) {
            state.open = true;
            state.since = Date.now();
            state.previousFocus = document.activeElement;
            // next frame so the transition runs
            requestAnimationFrame(function () { state.root.classList.add('is-open'); if (els.card) els.card.focus({ preventScroll: true }); });
            state.tick = setInterval(renderElapsed, 1000);
            renderElapsed();
        }
        schedule();
    }

    function renderElapsed() {
        var s = Math.floor((Date.now() - state.since) / 1000);
        els.elapsed.textContent = fa(pad(Math.floor(s / 60)) + ':' + pad(s % 60));
    }

    function hide() {
        clearTimeout(state.timer); clearInterval(state.tick);
        state.open = false; state.timer = null;
        if (state.root) state.root.classList.remove('is-open');
        try { if (state.previousFocus && state.previousFocus.focus) state.previousFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }

    function recovered() {
        clearTimeout(state.timer);
        if (!state.open) return;
        state.root.classList.add('is-done');
        setTimeout(function () {
            hide();
            try { window.dispatchEvent(new CustomEvent('studio:maintenance-over')); } catch (e) { /* ignore */ }
            if (window.toastr && window.toastr.success) window.toastr.success('سیستم دوباره آماده است؛ می‌توانید ادامه دهید.');
        }, 1400);
    }

    /* ---------- probing ---------- */
    // Cross-origin on purpose (cors mode): app_offline.htm has no CORS headers, so a deploy in progress rejects here,
    // while a live API answers (any status below 500, even 401/404) for a tenant origin it knows.
    function probe() {
        var base = apiBase();
        if (!base || !window.fetch) return Promise.resolve(true); // cannot tell → do not nag
        var ctl = window.AbortController ? new AbortController() : null;
        var to = setTimeout(function () { if (ctl) ctl.abort(); }, PROBE_TIMEOUT_MS);
        return fetch(base.replace(/\/+$/, '') + '/health', { cache: 'no-store', mode: 'cors', credentials: 'omit', signal: ctl ? ctl.signal : undefined })
            .then(function (r) { return r.status < 500; })
            .catch(function () { return false; })
            .then(function (up) { clearTimeout(to); return up; });
    }

    function check(manual) {
        if (state.checking) return Promise.resolve();
        state.checking = true;
        var offline = navigator.onLine === false;
        return (offline ? Promise.resolve(false) : probe()).then(function (up) {
            state.checking = false;
            if (up) {
                if (state.open) recovered();
                return;
            }
            if (state.dismissed && !manual && !state.open) return; // user closed it; stay quiet until the next failing call
            show(offline ? 'offline' : 'update');
        });
    }

    function schedule() {
        clearTimeout(state.timer);
        state.timer = setTimeout(function () {
            check(false).then(function () { if (state.open && !state.root.classList.contains('is-done')) schedule(); });
        }, state.delay);
        state.delay = Math.min(Math.round(state.delay * 1.25), POLL_MAX_MS);
    }

    function suspect() {
        state.dismissed = false;
        state.delay = POLL_MIN_MS;
        check(false);
    }

    /* ---------- wiring ---------- */
    window.addEventListener('studio:api-error', function (ev) {
        var d = ev && ev.detail;
        if (!d || d.aborted) return;
        if (SUSPECT_STATUSES[d.status]) suspect();
    });
    window.addEventListener('studio:maintenance-suspect', suspect);
    function bindJquery() {
        if (!window.jQuery || bindJquery.done) return;
        bindJquery.done = true;
        window.jQuery(document).ajaxError(function (ev, xhr, settings) {
            if (!xhr || xhr.statusText === 'abort') return;
            if (SUSPECT_STATUSES[xhr.status]) suspect();
        });
    }
    bindJquery();
    if (!bindJquery.done) document.addEventListener('DOMContentLoaded', bindJquery);
    window.addEventListener('offline', function () { suspect(); });
    window.addEventListener('online', function () { if (state.open) { state.delay = POLL_MIN_MS; check(true); } });

    window.StudioMaintenance = {
        // Console / QA helper: StudioMaintenance.preview() shows the screen without a real outage; .preview(false) hides it.
        preview: function (on) {
            if (on === false) { hide(); return; }
            show('update');
            clearTimeout(state.timer);
        }
    };
})();
