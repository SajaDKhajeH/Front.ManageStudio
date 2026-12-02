/* Management Reports — API adapter. Implements window.StudioReportsAPI for studio-reports-v1.js (the engine).
   Backend: ReportController (../backend/Studio.Api/Controllers/ReportController.cs) — GET only, Result<ReportPayloadDto>:
     { kpis:[{key,value}], trend:{labels,values,label}, breakdown:[{label,value}], rows:[…one page…], total }.
   Only the reports listed in ROUTES are live; every other report keeps the engine's "not connected" state until the
   backend implements it. All calls go through ajaxGet (MasPage.Master) — no token handling, no baseUrl here. */
(function () {
    'use strict';

    const ROUTES = {
        invoices: '/Report/Invoices',
        payments: '/Report/Payments',
        expenses: '/Report/Expenses',
        appointments: '/Report/Appointments',
        production: '/Report/Production',
        cheques: '/Report/Cheques',
        tracking: '/Report/Tracking'
    };
    // Admin only on the API (expenses, cheques). Cosmetic here: the API answers 403 to anyone else.
    const RESTRICTED = new Set(['expenses', 'cheques']);
    // Page filter key → API query-string name. Lookup filters carry ids; the others carry the option text.
    const FILTER_PARAMS = {
        invoices: { projectType: 'projectTypeId', paymentStatus: 'paymentStatus' },
        payments: { method: 'payTypeId', registrar: 'registrarId' },
        expenses: { expenseType: 'expenseTypeId', payer: 'payerId' },
        appointments: { hall: 'hallId', appointmentStatus: 'status' },
        production: { productionType: 'type', productionStage: 'stage' },
        cheques: { chequeStatus: 'status', bank: 'bank' },
        tracking: { trackingType: 'typeId', trackingStatus: 'status', result: 'result' }
    };
    const ALL = 'همه';
    const EXPORT_PAGE_SIZE = 500;   // = the API's maximum page size
    const EXPORT_MAX_ROWS = 20000;  // an export is assembled in the browser: keep it bounded

    function loginRole() {
        try { return (JSON.parse(getLocalStorage('login') || '{}') || {}).role || ''; } catch (_) { return ''; }
    }

    /** 'ok' | 'notConnected' | 'forbidden' — read by the engine for the badge, the empty state, lookups and export. */
    function availability(reportId) {
        if (!Object.prototype.hasOwnProperty.call(ROUTES, reportId)) return 'notConnected';
        if (RESTRICTED.has(reportId) && loginRole() !== 'Admin') return 'forbidden';
        return 'ok';
    }

    /** ajaxGet as a Promise that resolves with the Result's data, or rejects with the server message / transport error. */
    function get(url) {
        return new Promise(function (resolve, reject) {
            ajaxGet(url, function (res) {
                if (res && res.success === false) { reject(new Error(res.message || 'request failed')); return; }
                resolve(res && res.data);
            }, function (err) { reject(err || new Error('request failed')); });
        });
    }

    function buildQuery(request, pageIndex, pageSize) {
        const q = new URLSearchParams();
        q.set('year', String(request.year));
        if (request.month && request.month !== 'all') q.set('month', String(request.month));
        q.set('pageIndex', String(pageIndex));
        q.set('pageSize', String(pageSize));
        const search = String(request.search || '').trim();
        if (search) q.set('searchText', search);
        const names = FILTER_PARAMS[request.reportId] || {};
        Object.keys(request.filters || {}).forEach(function (key) {
            const value = request.filters[key];
            if (value === undefined || value === null || value === '' || value === ALL || !names[key]) return;
            q.set(names[key], String(value));
        });
        return q.toString();
    }

    function checked(request) {
        const state = availability(request.reportId);
        if (state !== 'ok') throw new Error('report unavailable: ' + state);
    }

    function aborted(request) { return !!(request.signal && request.signal.aborted); }

    async function loadReport(request) {
        checked(request);
        const data = await get(ROUTES[request.reportId] + '?' + buildQuery(request, Math.max(0, (Number(request.page) || 1) - 1), Number(request.pageSize) || 10));
        if (aborted(request)) throw new DOMException('aborted', 'AbortError');
        if (!data || !Array.isArray(data.rows)) throw new Error('invalid report payload');
        return data;
    }

    /** Dynamic filter options (tenant items / users / banks): { filterKey: [{value,label}] }. Optional for the page. */
    async function getLookups(request) {
        if (availability(request.reportId) !== 'ok') return null;
        const data = await get('/Report/Lookups?reportId=' + encodeURIComponent(request.reportId));
        return data && typeof data === 'object' ? data : null;
    }

    /** Full export: every row of the current filter (not just the visible page), written by the engine's XLSX builder. */
    async function exportReport(request) {
        checked(request);
        const engine = window.StudioReportsEngine;
        if (!engine || typeof engine.buildXlsx !== 'function') throw new Error('xlsx builder missing');
        const rows = [];
        let total = Infinity;
        for (let page = 0; rows.length < total; page++) {
            const data = await get(ROUTES[request.reportId] + '?' + buildQuery(request, page, EXPORT_PAGE_SIZE));
            if (!data || !Array.isArray(data.rows)) throw new Error('invalid report payload');
            total = Number(data.total) || 0;
            if (total > EXPORT_MAX_ROWS) {
                window.alert('تعداد ردیف‌ها (' + total.toLocaleString('fa-IR') + ') بیش از سقف خروجی (' + EXPORT_MAX_ROWS.toLocaleString('fa-IR') + ') است؛ بازه یا فیلتر را محدودتر کنید.');
                throw new Error('export too large');
            }
            rows.push.apply(rows, data.rows);
            if (!data.rows.length) break; // never loop on a shrinking result
        }
        return engine.buildXlsx({ reportId: request.reportId, year: request.year, month: request.month, filters: request.filters, search: request.search, rows: rows });
    }

    window.StudioReportsAPI = { availability: availability, loadReport: loadReport, getLookups: getLookups, exportReport: exportReport };
})();
