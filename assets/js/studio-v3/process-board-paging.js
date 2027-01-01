/* Server-side paging of the preparation boards (photo / video / album): each step receives only the cards its column
 * shows. Uses the page globals kanbanData, onCardDrop and ajaxGet. Rows carry stepTotal, the number of matching
 * projects of their step; without it (older API) every row is already loaded and nothing more is requested. */
(function (window) {
    'use strict';

    var PAGE_SIZE = 50;           // the default of the column's "show" select
    var route = '', query = '';
    var load = 0;                 // serial of the full board loads
    var totals = new Map();       // step -> matching projects on the server
    var sorts = new Map();        // step -> order the loaded rows were requested in
    var requests = new Map();     // step -> serial of its own column requests

    function rows(key) { return kanbanData[key] || []; }

    function total(key) {
        key = String(key);
        if (totals.has(key)) return totals.get(key);
        var list = rows(key);
        if (list.length && list[0].stepTotal != null) {
            totals.set(key, list[0].stepTotal);
            return list[0].stepTotal;
        }
        return list.length;
    }

    function invalidate(key) {
        var serial = (requests.get(key) || 0) + 1;
        requests.set(key, serial);
        return serial;
    }

    window.ProcessBoard = {
        total: total,

        /* The project type filter of the three boards. The API lists only the types the user may see. */
        fillTypes: function () {
            return ajaxGet('/BasicData/ProjectTypes', function (types) {
                var select = document.getElementById('filter_ProjectType');
                types.forEach(function (x) { select.add(new Option(x.title, x.id)); });
                select.value = new URLSearchParams(location.search).get('projectTypeId') || '';
                if (select.selectedIndex < 0) select.value = '';
            });
        },

        typeQuery: function () {
            var type = document.getElementById('filter_ProjectType').value;
            return type ? '&projectTypeId=' + encodeURIComponent(type) : '';
        },

        sum: function () {
            return Object.keys(kanbanData).reduce(function (sum, key) { return sum + total(key); }, 0);
        },

        /* Start of a full board load. isCurrent() turns false once a newer load has started. */
        begin: function (boardRoute, boardQuery) {
            route = boardRoute;
            query = boardQuery;
            totals.clear();
            sorts.clear();
            var serial = ++load;
            return {
                url: route + query + '&takePerStep=' + PAGE_SIZE,
                isCurrent: function () { return serial === load; }
            };
        },

        /* Requests the column again when the loaded rows cannot show the chosen order and size.
         * Returns true while a request is on its way; render() runs when its rows have arrived. */
        sync: function (key, sort, limit, render, failed) {
            key = String(key);
            var order = ['oldest', 'code', 'nearDeadline'].includes(sort) ? sort : 'newest';
            var have = rows(key).length;
            var all = total(key);
            if (have >= all) return false;
            var wanted = limit === -1 ? all : Math.min(limit, all);
            if (have >= wanted && (sorts.get(key) || 'newest') === order) return false;

            var board = load;
            var serial = invalidate(key);
            var url = route + query + '&stepId=' + encodeURIComponent(key) + '&sortBy=' + order +
                (limit === -1 ? '' : '&takePerStep=' + limit);
            ajaxGet(url, function (res) {
                if (board !== load || requests.get(key) !== serial) return;
                if (!res.success) {
                    ShowError(res.message);
                    failed();
                    return;
                }
                var list = kanbanData[key];
                list.length = 0;
                res.data.forEach(function (item) { list.push(item); });
                totals.set(key, res.data.length ? res.data[0].stepTotal : 0);
                sorts.set(key, order);
                render();
            }, function () {
                if (board === load && requests.get(key) === serial) failed();
            }).catch(function () { /* reported by ajaxAuthCall and failed() */ });
            return true;
        }
    };

    // A confirmed move changes the totals of both columns.
    var move = window.onCardDrop;
    window.onCardDrop = function (card, from, to) {
        var source = from.dataset.status, target = to.dataset.status;
        var sourceTotal = total(source), targetTotal = total(target);
        move(card, from, to);
        if (source === target) return;
        totals.set(source, Math.max(0, sourceTotal - 1));
        totals.set(target, targetTotal + 1);
        invalidate(source);
        invalidate(target);
        // The move may have opened or closed a return; only the server knows.
        var item = rows(target).find(function (x) { return String(x.id) === String(card.dataset.id); });
        if (item && window.ProjectReturns) ProjectReturns.refresh(item, function () { window.reloadColumnHeader(target); });
    };
})(window);
