/* Login Audit report V3 — GET /LoginAudit/Logs (paged grid) and GET /LoginAudit/Summary (KPIs, charts).
   API only through ajaxGet (MasPage.Master); digits via main.js; every API string goes in through textContent. */
(function () {
    'use strict';
    const root = document.getElementById('loginAuditApp');
    if (!root) return;

    const byId = (id) => document.getElementById(id);
    const toFa = (v) => convertEnglishToPersianNumbers(v == null ? '' : v);
    const toEn = (v) => convertPersianToEnglishNumbers(String(v == null ? '' : v)).replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    const pad2 = (n) => String(n).padStart(2, '0');
    const el = (tag, cls, text) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text != null) node.textContent = text;
        return node;
    };

    // ---- labels (wire values come from the API enums by name) ----
    const OUTCOMES = {
        Succeeded: { label: 'ورود موفق', tone: 'ok' },
        RoleSelectionRequired: { label: 'انتخاب سمت', tone: 'info' },
        SecondFactorRequired: { label: 'در انتظار کد تأیید', tone: 'info' },
        WrongSecondFactor: { label: 'کد تأیید اشتباه', tone: 'bad' },
        PasswordChangeRequired: { label: 'در انتظار تغییر رمز', tone: 'info' },
        UnknownUser: { label: 'کاربر ناشناس', tone: 'warn' },
        WrongPassword: { label: 'رمز عبور اشتباه', tone: 'bad' },
        AccountInactive: { label: 'حساب غیرفعال', tone: 'warn' },
        NoActiveRole: { label: 'بدون سمت فعال', tone: 'warn' },
        InvalidRole: { label: 'سمت نامعتبر', tone: 'warn' },
        Throttled: { label: 'توقف به‌دلیل تلاش زیاد', tone: 'bad' },
        InvalidOtp: { label: 'کد یکبار مصرف نامعتبر', tone: 'bad' }
    };
    // Security events: listed only when asked for, never counted in the summary.
    const EVENTS = {
        PasswordChanged: { label: 'تغییر رمز عبور', tone: 'info' },
        PasswordResetBySms: { label: 'بازیابی رمز با پیامک', tone: 'warn' },
        PasswordSetByAdmin: { label: 'تعیین رمز توسط مدیر یا منشی', tone: 'warn' },
        PasswordSetByPlatform: { label: 'تعیین رمز توسط پشتیبانی سامانه', tone: 'warn' },
        TwoFactorEnabled: { label: 'فعال‌سازی ورود دومرحله‌ای', tone: 'ok' },
        TwoFactorDisabled: { label: 'غیرفعال‌سازی ورود دومرحله‌ای', tone: 'warn' },
        TwoFactorResetByAdmin: { label: 'بازنشانی ورود دومرحله‌ای توسط مدیر', tone: 'warn' },
        TwoFactorResetByPlatform: { label: 'بازنشانی ورود دومرحله‌ای توسط پشتیبانی سامانه', tone: 'warn' },
        RecoveryCodesRegenerated: { label: 'ساخت کدهای پشتیبان جدید', tone: 'info' },
        SessionRevoked: { label: 'خروج از یک دستگاه', tone: 'info' },
        SessionRevokedByAdmin: { label: 'خروج یک دستگاه توسط مدیر', tone: 'warn' },
        SignedOutEverywhere: { label: 'خروج از همه دستگاه‌ها', tone: 'info' },
        SignedOutEverywhereByAdmin: { label: 'خروج از همه دستگاه‌ها توسط مدیر', tone: 'warn' },
        RefreshTokenReused: { label: 'ابطال نشست به‌دلیل استفاده دوباره از توکن', tone: 'bad' },
        AccountPaused: { label: 'توقف موقت حساب', tone: 'bad' }
    };
    const METHODS = { Password: 'رمز عبور (پرسنل)', Otp: 'کد یکبار مصرف (مشتری)' };
    const ROLES = {
        Admin: 'مدیر', DesignSupervisor: 'سرپرست طراحی', Designer: 'طراح', Photographer: 'عکاس', Secretary: 'منشی',
        PhotographerInHospital: 'عکاس بیمارستان', Editor: 'ادیتور', Videographer: 'فیلمبردار', EditorSupervisor: 'سرپرست ادیتور',
        Helishot: 'هلی‌شات', Crane: 'کرین', Reservation: 'رزرواسیون', Reception: 'پذیرش', PhotoSelection: 'انتخاب عکس'
    };
    const MAX_SUMMARY_DAYS = 366; // mirrors LoginAuditRules.MaxSummaryDays
    const TEHRAN_OFFSET = '+03:30'; // Iran has no DST since 2022

    const state = { page: 0, size: 20, logsSeq: 0, sumSeq: 0, filters: null, busy: false };

    // ---- Jalali helpers (Intl, Asia/Tehran — the same approach as the other v3 modules) ----
    function jalaliParts(date, timeZone) {
        const parts = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', { timeZone: timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
        return Object.fromEntries(parts.map(p => [p.type, p.value]));
    }
    function jalaliText(date, timeZone) {
        try { const p = jalaliParts(date, timeZone || 'Asia/Tehran'); return p.year.padStart(4, '0') + '/' + p.month + '/' + p.day; } catch (_) { return ''; }
    }
    function timeText(date) {
        try { return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(date); } catch (_) { return ''; }
    }
    /** Jalali "yyyy/MM/dd" → {gy,gm,gd} or null. */
    function toGregorian(text) {
        const m = toEn(text).trim().match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/);
        if (!m || !window.jalaali) return null;
        const jy = +m[1], jm = +m[2], jd = +m[3];
        return window.jalaali.isValidJalaaliDate(jy, jm, jd) ? window.jalaali.toGregorian(jy, jm, jd) : null;
    }
    /** Midnight (Tehran) of the given Gregorian day + offset days, as an ISO string with offset. */
    function isoMidnight(g, addDays) {
        const d = new Date(Date.UTC(g.gy, g.gm - 1, g.gd + addDays));
        return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate()) + 'T00:00:00' + TEHRAN_OFFSET;
    }
    const dayNumber = (g) => Math.round(Date.UTC(g.gy, g.gm - 1, g.gd) / 86400000);

    // ---- filters ----
    function readFilters() {
        const fromText = byId('lalFromDate').value.trim();
        const toText = byId('lalToDate').value.trim();
        const from = fromText ? toGregorian(fromText) : null;
        const to = toText ? toGregorian(toText) : null;
        if (fromText && !from) return fail('تاریخ شروع معتبر نیست (مثال: ۱۴۰۵/۰۹/۰۱).');
        if (toText && !to) return fail('تاریخ پایان معتبر نیست (مثال: ۱۴۰۵/۰۹/۳۰).');
        if (from && to) {
            if (dayNumber(from) > dayNumber(to)) return fail('تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد.');
            if (dayNumber(to) - dayNumber(from) + 1 > MAX_SUMMARY_DAYS) return fail('بازه گزارش نمی‌تواند بیشتر از ' + toFa(MAX_SUMMARY_DAYS) + ' روز باشد.');
        }
        const period = new URLSearchParams();
        if (from) period.set('from', isoMidnight(from, 0));
        if (to) period.set('to', isoMidnight(to, 1)); // "to" is exclusive on the API → next midnight
        const method = byId('lalMethod').value;
        if (method) period.set('method', method);

        const list = new URLSearchParams(period);
        const kind = byId('lalCategoryField').hidden ? '' : byId('lalCategory').value;
        const securityOnly = isSecurityOnly(kind);
        if (kind.indexOf('event:') === 0) list.set('eventType', kind.slice(6));
        else if (kind) list.set('category', kind);
        // Events have no sign-in result or method; those filters would only empty the list.
        if (securityOnly) list.delete('method');
        const result = securityOnly ? '' : byId('lalResult').value;
        const outcome = securityOnly ? '' : byId('lalOutcome').value;
        const search = byId('lalSearch').value.trim();
        const ip = toEn(byId('lalIp').value).trim();
        if (result) list.set('succeeded', result);
        if (outcome) list.set('outcome', outcome);
        if (search) list.set('searchText', search);
        if (ip) list.set('ipAddress', ip);

        const labels = [];
        if (fromText) labels.push('از ' + fromText);
        if (toText) labels.push('تا ' + toText);
        if (method) labels.push('روش: ' + METHODS[method]);
        if (kind) labels.push('رویداد: ' + byId('lalCategory').selectedOptions[0].textContent);
        if (result) labels.push(result === 'true' ? 'فقط موفق' : 'فقط ناموفق');
        if (outcome) labels.push('وضعیت: ' + (OUTCOMES[outcome] ? OUTCOMES[outcome].label : outcome));
        if (search) labels.push('جستجو: ' + search);
        if (ip) labels.push('IP: ' + ip);
        return { period: period, list: list, labels: labels };
    }
    const isSecurityOnly = (kind) => kind === 'Security' || kind.indexOf('event:') === 0;
    function syncCategory() {
        const securityOnly = isSecurityOnly(byId('lalCategory').value);
        byId('lalResult').disabled = securityOnly;
        byId('lalOutcome').disabled = securityOnly;
    }
    function fillCategories() {
        const group = document.createElement('optgroup');
        group.label = 'فقط یک رویداد امنیتی';
        Object.keys(EVENTS).forEach(function (key) { group.appendChild(new Option(EVENTS[key].label, 'event:' + key)); });
        byId('lalCategory').appendChild(group);
    }
    function fail(message) {
        if (window.toastr) window.toastr.error(message, 'خطا'); else if (typeof window.ShowError === 'function') window.ShowError(message);
        return null;
    }
    function setDefaultRange() {
        const now = new Date();
        const start = new Date(now.getTime() - 29 * 86400000);
        byId('lalFromDate').value = toFa(jalaliText(start));
        byId('lalToDate').value = toFa(jalaliText(now));
    }

    // ---- shared state helpers ----
    function setControlsBusy(busy) {
        state.busy = busy;
        byId('lalApply').disabled = busy;
        byId('lalResetFilters').disabled = busy;
    }
    function updatePagination(data) {
        const total = data ? Number(data.totalCount) || 0 : 0;
        const pages = Math.max(1, data ? Number(data.totalPages) || 1 : 1);
        byId('lalPageNo').textContent = toFa(state.page + 1);
        byId('lalPageCount').textContent = toFa(pages);
        byId('lalTotal').textContent = toFa(total);
        byId('lalHeaderCount').textContent = toFa(total);
        byId('lalPrev').disabled = !(data && data.hasPreviousPage) || state.busy;
        byId('lalNext').disabled = !(data && data.hasNextPage) || state.busy;
    }
    function listView(view, message) { // 'loading' | 'error' | 'empty' | 'data'
        byId('lalLoading').hidden = view !== 'loading';
        byId('lalError').hidden = view !== 'error';
        byId('lalEmpty').hidden = view !== 'empty';
        byId('lalTableWrap').hidden = view !== 'data';
        byId('lalMobileCards').hidden = view !== 'data';
        if (view === 'error') byId('lalErrorText').textContent = message || 'دریافت گزارش با خطا مواجه شد.';
    }

    // ---- grid ----
    function uaSummary(ua) {
        if (!ua) return '—';
        const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox'
            : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : '';
        const os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad|iOS/.test(ua) ? 'iOS'
            : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : '';
        const text = [browser, os].filter(Boolean).join(' · ');
        return text || (ua.length > 40 ? ua.slice(0, 40) + '…' : ua);
    }
    function badge(outcome, eventType) {
        const meta = (eventType ? EVENTS[eventType] : OUTCOMES[outcome]) || { label: eventType || outcome || '—', tone: 'info' };
        return el('span', 'lal-badge lal-tone-' + meta.tone, meta.label);
    }
    function rowView(row) {
        const when = new Date(row.occurredAtUtc);
        const valid = !isNaN(when.getTime());
        const dateText = valid ? toFa(jalaliText(when)) : '—';
        const clock = valid ? toFa(timeText(when)) : '';
        const who = row.fullName || (row.method === 'Otp' ? 'مشتری' : 'کاربر ناشناس');
        const ident = row.attemptedIdentifier || '—';
        const role = row.role ? (ROLES[row.role] || row.role) : '—';
        const method = row.eventType ? '—' : METHODS[row.method] || row.method || '—';
        const actor = row.actorName ? 'توسط ' + row.actorName : '';
        const ip = row.ipAddress || '—';
        const ua = uaSummary(row.userAgent);
        return { dateText, clock, who, ident, role, method, ip, ua, actor, outcome: row.outcome, eventType: row.eventType, fullUa: row.userAgent || '' };
    }
    function renderRows(items) {
        const body = byId('lalBody');
        const cards = byId('lalMobileCards');
        body.replaceChildren();
        cards.replaceChildren();
        items.forEach(function (row) {
            const v = rowView(row);

            const tr = document.createElement('tr');
            const timeCell = el('td', 'lal-cell-time', v.dateText);
            timeCell.appendChild(el('small', null, v.clock));
            const userCell = el('td', 'lal-cell-user');
            userCell.append(el('strong', null, v.who), el('small', null, v.ident));
            if (v.actor) userCell.appendChild(el('small', null, v.actor));
            const outcomeCell = document.createElement('td');
            outcomeCell.appendChild(badge(v.outcome, v.eventType));
            const uaCell = el('td', 'lal-cell-ua', v.ua);
            if (v.fullUa) uaCell.title = v.fullUa;
            tr.append(timeCell, userCell, el('td', null, v.method), outcomeCell, el('td', null, v.role), el('td', 'lal-cell-ip', v.ip), uaCell);
            body.appendChild(tr);

            const card = el('article', 'lal-mobile-card');
            const head = el('div', 'lal-mobile-card-head');
            head.append(el('strong', null, v.who), badge(v.outcome, v.eventType));
            card.appendChild(head);
            const lines = [['زمان', v.dateText + (v.clock ? ' — ' + v.clock : '')], ['شناسه', v.ident], ['روش', v.method], ['سمت', v.role], ['IP', v.ip], ['دستگاه', v.ua]];
            if (v.actor) lines.splice(2, 0, ['انجام‌دهنده', v.actor.slice(5)]);
            lines.forEach(function (pair) {
                    const line = el('div', 'lal-mobile-row');
                    line.append(el('span', null, pair[0]), el('b', null, pair[1]));
                    card.appendChild(line);
                });
            cards.appendChild(card);
        });
    }
    function loadLogs() {
        if (!state.filters) return;
        const seq = ++state.logsSeq;
        const params = new URLSearchParams(state.filters.list);
        params.set('pageIndex', String(state.page));
        params.set('pageSize', String(state.size));
        listView('loading');
        setControlsBusy(true);
        updatePagination(null);
        byId('lalBody').replaceChildren();
        byId('lalMobileCards').replaceChildren();
        ajaxGet('/LoginAudit/Logs?' + params.toString(), function (res) {
            if (seq !== state.logsSeq) return;
            setControlsBusy(false);
            if (!res || res.success === false) { listView('error', res && res.message); updatePagination(null); return; }
            const data = res.data;
            if (!data || !Array.isArray(data.items)) { listView('error', 'پاسخ سرویس گزارش ورود معتبر نیست.'); updatePagination(null); return; }
            // A page past the end (e.g. after narrowing the filter) → go back to the last real page.
            const pages = Math.max(1, Number(data.totalPages) || 1);
            if (data.items.length === 0 && state.page > 0 && Number(data.totalCount) > 0) { state.page = pages - 1; loadLogs(); return; }
            renderRows(data.items);
            updatePagination(data);
            listView(data.items.length ? 'data' : 'empty');
        }, function (err) {
            if (seq !== state.logsSeq) return;
            setControlsBusy(false);
            const forbidden = err && err.status === 403;
            listView('error', forbidden ? 'شما به این گزارش دسترسی ندارید.' : 'دریافت گزارش ورود با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
            updatePagination(null);
        });
    }

    // ---- summary ----
    function summaryView(view, message) { // 'loading' | 'error' | 'empty' | 'data'
        byId('lalSummaryLoading').hidden = view !== 'loading';
        byId('lalSummaryError').hidden = view !== 'error';
        byId('lalSummaryEmpty').hidden = view !== 'empty';
        byId('lalSummaryBody').hidden = view !== 'data';
        if (view === 'error') byId('lalSummaryErrorText').textContent = message || 'دریافت خلاصه گزارش با خطا مواجه شد.';
        if (view !== 'data' && view !== 'empty') byId('lalPeriod').hidden = true;
    }
    function pct(part, total) { return total > 0 ? Math.round(part * 100 / total) : 0; }
    function renderBars(listEl, entries, total, labelOf, toneOf) {
        listEl.replaceChildren();
        if (!entries.length) { listEl.appendChild(el('li', 'lal-top-none', 'داده‌ای نیست')); return; }
        entries.forEach(function (entry) {
            const li = el('li', 'lal-bar-row');
            const track = el('span', 'lal-bar-track');
            const fill = el('i', 'lal-bar-fill lal-tone-' + toneOf(entry.key));
            fill.style.width = Math.max(2, pct(entry.count, total)) + '%';
            track.appendChild(fill);
            li.append(el('span', null, labelOf(entry.key)), track, el('span', 'lal-bar-count', toFa(entry.count) + ' (' + toFa(pct(entry.count, total)) + '٪)'));
            listEl.appendChild(li);
        });
    }
    function renderTop(listEl, entries) {
        listEl.replaceChildren();
        if (!entries.length) { listEl.appendChild(el('li', 'lal-top-none', 'تلاش ناموفقی ثبت نشده است')); return; }
        entries.forEach(function (entry) {
            const li = document.createElement('li');
            li.append(el('span', 'lal-top-value', entry.value), el('b', null, toFa(entry.failedCount)));
            listEl.appendChild(li);
        });
    }
    function renderChart(daily) {
        const chart = byId('lalDaily');
        chart.replaceChildren();
        const peak = Math.max(1, ...daily.map(d => d.succeeded + d.failed));
        daily.forEach(function (d) {
            const col = el('div', 'lal-chart-col');
            const date = new Date(d.date);
            col.title = toFa(jalaliText(date, 'UTC')) + ' — موفق: ' + toFa(d.succeeded) + '، ناموفق: ' + toFa(d.failed);
            if (d.failed) { const bad = el('div', 'lal-chart-bar lal-chart-bar-bad'); bad.style.height = (d.failed * 100 / peak) + '%'; col.appendChild(bad); }
            if (d.succeeded) { const ok = el('div', 'lal-chart-bar lal-chart-bar-ok'); ok.style.height = (d.succeeded * 100 / peak) + '%'; col.appendChild(ok); }
            chart.appendChild(col);
        });
        byId('lalAxisStart').textContent = daily.length ? toFa(jalaliText(new Date(daily[0].date), 'UTC')) : '';
        byId('lalAxisEnd').textContent = daily.length ? toFa(jalaliText(new Date(daily[daily.length - 1].date), 'UTC')) : '';
    }
    function renderSummary(s) {
        // Absent on an older API and false while recording is off: the filter then stays hidden.
        byId('lalCategoryField').hidden = !s.securityEventsAvailable;
        const period = byId('lalPeriod');
        period.textContent = 'بازه: ' + toFa(jalaliText(new Date(s.fromUtc))) + ' تا ' + toFa(jalaliText(new Date(s.toUtc)));
        period.hidden = false;
        if (!s.total) { summaryView('empty'); return; }
        byId('lalKpiTotal').textContent = toFa(s.total);
        byId('lalKpiTotalNote').textContent = s.roleSelectionRequired ? toFa(s.roleSelectionRequired) + ' مرحله انتخاب سمت (جدا از ورود)' : '';
        byId('lalKpiOk').textContent = toFa(s.succeeded);
        byId('lalKpiOkNote').textContent = toFa(pct(s.succeeded, s.total)) + '٪ کل تلاش‌ها';
        byId('lalKpiFail').textContent = toFa(s.failed);
        byId('lalKpiFailNote').textContent = toFa(pct(s.failed, s.total)) + '٪ کل تلاش‌ها';
        byId('lalKpiUsers').textContent = toFa(s.uniqueUsers);
        renderChart(s.daily || []);
        renderBars(byId('lalByOutcome'), s.byOutcome || [], s.total, k => (OUTCOMES[k] ? OUTCOMES[k].label : k), k => (OUTCOMES[k] ? OUTCOMES[k].tone : 'info'));
        renderBars(byId('lalByMethod'), s.byMethod || [], s.total, k => METHODS[k] || k, () => 'info');
        renderTop(byId('lalTopIps'), s.topFailedIpAddresses || []);
        renderTop(byId('lalTopIds'), s.topFailedIdentifiers || []);
        summaryView('data');
    }
    function loadSummary() {
        if (!state.filters) return;
        const seq = ++state.sumSeq;
        summaryView('loading');
        const query = state.filters.period.toString();
        ajaxGet('/LoginAudit/Summary' + (query ? '?' + query : ''), function (res) {
            if (seq !== state.sumSeq) return;
            if (!res || res.success === false || !res.data) { summaryView('error', res && res.message); return; }
            renderSummary(res.data);
        }, function (err) {
            if (seq !== state.sumSeq) return;
            summaryView('error', err && err.status === 403 ? 'شما به این گزارش دسترسی ندارید.' : null);
        });
    }

    // ---- wiring ----
    function apply() {
        if (state.busy) return;
        const filters = readFilters();
        if (!filters) return;
        state.filters = filters;
        state.page = 0;
        byId('lalFilterState').textContent = filters.labels.length ? 'فیلترهای اعمال‌شده: ' + filters.labels.join('  ·  ') : 'فیلتری اعمال نشده است';
        loadSummary();
        loadLogs();
    }

    document.addEventListener('DOMContentLoaded', function () {
        // Cosmetic only (CLAUDE.md): the API enforces Admin/Secretary and answers 403 for anyone else.
        if (typeof window.isLoginedUserStaffTeam === 'function' && !window.isLoginedUserStaffTeam()) {
            summaryView('error', 'شما به این گزارش دسترسی ندارید.');
            listView('error', 'شما به این گزارش دسترسی ندارید.');
            byId('lalApply').disabled = true;
            byId('lalSummaryRetry').hidden = true;
            byId('lalRetry').hidden = true;
            return;
        }
        if (window.jQuery && $.fn && typeof $.fn.persianDatepicker === 'function') {
            ['lalFromDate', 'lalToDate'].forEach(function (id) {
                $('#' + id).persianDatepicker({ format: 'YYYY/MM/DD', initialValue: false, autoClose: true, calendar: { persian: { locale: 'fa' } } });
            });
        }
        setDefaultRange();
        fillCategories();
        byId('lalCategory').addEventListener('change', syncCategory);
        byId('lalApply').addEventListener('click', apply);
        byId('lalSearch').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); apply(); } });
        byId('lalIp').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); apply(); } });
        byId('lalResetFilters').addEventListener('click', function () {
            ['lalCategory', 'lalMethod', 'lalResult', 'lalOutcome', 'lalSearch', 'lalIp'].forEach(function (id) { byId(id).value = ''; });
            syncCategory();
            setDefaultRange();
            apply();
        });
        byId('lalRetry').addEventListener('click', loadLogs);
        byId('lalSummaryRetry').addEventListener('click', loadSummary);
        byId('lalPrev').addEventListener('click', function () { if (state.page > 0 && !state.busy) { state.page--; loadLogs(); } });
        byId('lalNext').addEventListener('click', function () { if (!state.busy) { state.page++; loadLogs(); } });
        byId('lalPageSize').addEventListener('change', function () {
            const size = Number(byId('lalPageSize').value);
            if (size > 0) { state.size = size; state.page = 0; loadLogs(); }
        });
        apply();
    });
})();
