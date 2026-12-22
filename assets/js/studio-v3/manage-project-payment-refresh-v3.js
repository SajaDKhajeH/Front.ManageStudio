/* ManageProject: after a payment or deposit is saved, refresh only the cards of that customer (family) — no page reload.
 * MasPage.Master fires `studio:payment:saved` ({ familyId, projectId }) after /Pay/Create succeeds.
 * Balances are per customer ledger, so every project of the family can change; one request (familyId filter, no other
 * filters) returns just those projects and their cards are replaced in place. List view reloads only its current page. */
(function (window) {
    'use strict';
    if (!document.getElementById('kanban-container')) return;

    var seq = 0;

    function cardsOf(id) {
        return document.querySelectorAll('.project-card[data-id="' + String(id).replace(/[^0-9]/g, '') + '"]');
    }

    // «فقط بدهکاران» hides a family once it is settled: its card must leave the board, so reload the touched columns.
    function reloadColumns(columns) {
        columns.forEach(function (col) {
            var take = parseInt((col.querySelector('.project-count') || {}).value, 10) || 50;
            var sortBy = (col.querySelector('.sort-select') || {}).value || 'des';
            if (typeof window.reloadSingleColumn === 'function') window.reloadSingleColumn(col.dataset.status, col, take, sortBy);
        });
    }

    function refreshFamily(familyId) {
        var mine = ++seq;
        var query = '?familyId=' + encodeURIComponent(familyId);
        window.ajaxGet('/Project/GetAllProjectsWithDetail' + query, function (res) {
            if (mine !== seq || !res || !res.success || !res.data) return;
            var onlyDebtors = document.getElementById('filter_Bedehkar');
            var touched = new Set();
            (res.data.projects || []).forEach(function (item) {
                cardsOf(item.id).forEach(function (old) {
                    var column = old.closest('.kanban-column');
                    if (onlyDebtors && onlyDebtors.checked) { if (column) touched.add(column); return; }
                    var fresh = window.createCard(item);
                    old.replaceWith(fresh);
                });
            });
            if (touched.size) reloadColumns(touched);
        });
    }

    window.addEventListener('studio:payment:saved', function (ev) {
        var familyId = Number(ev && ev.detail && ev.detail.familyId) || 0;
        if (typeof window.ajaxGet !== 'function') return;
        if (typeof currentViewMode !== 'undefined' && currentViewMode === 'list') {
            if (typeof window.loadListPageAsync === 'function') window.loadListPageAsync();
            return;
        }
        if (familyId > 0 && typeof window.createCard === 'function') refreshFamily(familyId);
        else if (typeof window.reloadPageAsync === 'function') window.reloadPageAsync();
    });
})(window);
