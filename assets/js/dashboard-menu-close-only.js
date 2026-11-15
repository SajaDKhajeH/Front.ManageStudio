/*
 * Dashboard appointment menu close fix.
 * Standalone listener: no changes to IDs, API calls, page HTML, or styles.
 * Load only on Dashboard.aspx (or its independently tested V2 page).
 */
(function () {
    'use strict';
    if (window.__dashboardMenuCloseOnlyInstalled) return;
    window.__dashboardMenuCloseOnlyInstalled = true;

    function closeAppointmentMenu() {
        var menu = document.getElementById('globalApptMenu');
        if (menu && menu.classList.contains('show')) {
            menu.classList.remove('show');
        }
    }

    // Capture phase: still runs when page/framework code stops bubbling.
    document.addEventListener('click', function (event) {
        var target = event.target;
        if (!target || typeof target.closest !== 'function') return;

        // Let the existing toggleApptMenu() handle clicking the same menu button.
        if (target.closest('.appt-menu-btn') || target.closest('#globalApptMenu')) return;
        closeAppointmentMenu();
    }, true);

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeAppointmentMenu();
    }, true);
})();
