/*
 * Arrival from Login.aspx for an Admin who still has to set up two-factor: opens «امنیت حساب» → «ورود دومرحله‌ای» and
 * walks the eye to it. Plays once. Needs account-center-v3.js, and account-security-v3.js.
 */
(function (w, d) {
    'use strict';

    var KEY = 'studio-2fa-enroll';
    var panel = d.getElementById('securityPanel');
    var card = d.getElementById('accountSecurity');
    if (!panel || !card) return;

    try {
        if (!sessionStorage.getItem(KEY)) return;
        sessionStorage.removeItem(KEY);
    } catch (e) {
        return;
    }

    var calm = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var observer = new MutationObserver(check);
    var giveUp = setTimeout(stop, 15000);

    function stop() {
        observer.disconnect();
        clearTimeout(giveUp);
    }

    // Both answers are needed: whether the tabs exist, and whether there is something to set up.
    function check() {
        var account = panel.dataset.account;
        var enroll = card.dataset.enroll;
        if (!account || !enroll) return;
        stop();
        if (enroll !== 'pending') return;
        w.dispatchEvent(new CustomEvent('studio:show-two-factor'));
        if (account === 'on') setTimeout(play, 250);
        else whenProfileSettled(Date.now() + 4000);
    }

    // Without tabs the card sits under the profile, which grows while it loads; scrolling early would miss the card.
    function whenProfileSettled(deadline) {
        setTimeout(function () {
            if (Date.now() < deadline && d.querySelector('#mahyaStaffProfile [role="status"]')) whenProfileSettled(deadline);
            else play();
        }, 300);
    }

    function play() {
        var start = card.querySelector('.tfe-start');
        if (!start) return;

        var item = panel.querySelector('[data-acs="accountSecurity"]');
        var menu = item && item.parentElement;
        // The menu scrolls sideways on a phone.
        if (menu && menu.scrollWidth > menu.clientWidth) item.scrollIntoView({ block: 'nearest', inline: 'center' });

        card.classList.add('is-coached');
        if (item) item.classList.add('is-coached');
        card.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });

        start.focus({ preventScroll: true });

        function end() {
            card.classList.remove('is-coached');
            if (item) item.classList.remove('is-coached');
            card.removeEventListener('click', onClick);
            d.removeEventListener('keydown', onKey);
        }
        function onClick(e) { if (e.target.closest('.tfe-start')) end(); }
        function onKey(e) { if (e.key === 'Escape') end(); }

        card.addEventListener('click', onClick);
        d.addEventListener('keydown', onKey);
    }

    observer.observe(panel, { attributes: true, subtree: true, attributeFilter: ['data-account', 'data-enroll'] });
    check();
})(window, document);
