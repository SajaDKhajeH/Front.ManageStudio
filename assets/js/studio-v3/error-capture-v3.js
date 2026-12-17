/*
 * Keeps the last failed API calls and script errors of this tab, to attach to a «گزارش خطا» report.
 * Loaded first on staff pages. Query strings and fragments are never kept; the API cleans everything again.
 */
(function (w) {
    'use strict';

    var KEY = 'studio-errors';
    var LIMIT = 10;
    var MAX_AGE = 15 * 60 * 1000;

    function read() {
        var data;
        try { data = JSON.parse(w.sessionStorage.getItem(KEY)) || {}; } catch (e) { data = {}; }
        var since = Date.now() - MAX_AGE;
        function recent(list) {
            return (Array.isArray(list) ? list : []).filter(function (x) { return Date.parse(x.at) >= since; });
        }
        return { apiErrors: recent(data.apiErrors), jsErrors: recent(data.jsErrors) };
    }

    var buffer = read();

    function path(url) { return String(url || '').split(/[?#]/)[0].slice(0, 200); }

    function add(list, item) {
        item.at = new Date().toISOString();
        list.push(item);
        if (list.length > LIMIT) list.shift();
        try { w.sessionStorage.setItem(KEY, JSON.stringify(buffer)); } catch (e) { /* storage full or blocked */ }
    }

    w.addEventListener('studio:api-error', function (e) {
        var d = e.detail || {};
        add(buffer.apiErrors, {
            method: String(d.method || '').toUpperCase(),
            route: path(d.route),
            status: Number(d.status) || 0,
            traceId: d.traceId || null,
            message: String(d.message || '').slice(0, 300)
        });
    });

    w.addEventListener('error', function (e) {
        if (!e.message) return; // a failed image or script tag, not a script error
        add(buffer.jsErrors, { message: String(e.message).slice(0, 300), source: path(e.filename), line: e.lineno || null });
    });

    w.addEventListener('unhandledrejection', function (e) {
        var reason = e.reason;
        if (!reason || reason.status !== undefined) return; // a failed request is already recorded above
        add(buffer.jsErrors, { message: String(reason.message || reason).slice(0, 300), source: null, line: null });
    });

    w.StudioErrors = { snapshot: function () { return read(); } };
})(window);
