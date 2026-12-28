/*
 * MyDesk.aspx: the only page of a photographer or videographer (their week, follow-ups, password and second factor).
 * Standalone, without the master page. Needs jQuery, studio-storage.js, auth-session-v3.js, auth-landing-v3.js,
 * two-factor-ui-v3.js and auth-password-v3.js, and `baseUrl`. Also gives account-security-v3.js what the master would.
 */
(function (w, d) {
    'use strict';

    var root = d.getElementById('myDeskApp');
    if (!root) return;

    var LIMITED = { Photographer: true, Videographer: true };
    var DAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
    var login = w.StudioAuth.read();
    if (!login || !login.token) {
        location.replace('Login.aspx');
        return;
    }
    if (!LIMITED[login.role]) {
        location.replace(w.StudioLanding(login.role));
        return;
    }
    root.hidden = false;

    var ui = w.StudioTwoFactorUi;
    var el = ui.el;
    var state = { week: null, seq: { week: 0, follow: 0 } };

    function byId(id) { return d.getElementById(id); }

    function fa(value) {
        return String(value === null || value === undefined ? '' : value).replace(/[0-9]/g, function (c) {
            return String.fromCharCode(c.charCodeAt(0) + 0x06c0);
        });
    }

    // ---------- API ----------

    function leave() {
        w.StudioAuth.logout().then(function () { location.replace('Login.aspx'); });
    }

    /** Resolves to the API's result envelope; a transport failure becomes one with success = false. */
    function call(method, route, data) {
        return new Promise(function (resolve) {
            w.StudioAuth.ajax({
                type: method,
                url: baseUrl + route,
                data: data ? JSON.stringify(data) : undefined,
                contentType: data ? 'application/json; charset=utf-8' : false,
                success: resolve,
                error: function (err) {
                    if (err.status === 401) {
                        leave();
                        return;
                    }
                    var json = err.responseJSON || {};
                    var errors = json.errors ? Object.keys(json.errors).map(function (key) { return [].concat(json.errors[key]).join(' '); }).join(' ') : '';
                    resolve({ success: false, message: errors || json.message || json.title || 'ارتباط با سرور برقرار نشد.' });
                }
            });
        });
    }

    var toastTimer = 0;
    function toast(text, kind) {
        var box = byId('mdToast');
        box.textContent = text;
        box.dataset.kind = kind;
        box.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { box.hidden = true; }, 5000);
    }

    // account-security-v3.js uses the helpers of the master page.
    w.ajaxGet = function (route, done) { return call('GET', route).then(done); };
    w.ajaxPost = function (route, data, done) { return call('POST', route, data).then(done); };
    w.toastr = { success: function (text) { toast(text, 'success'); }, error: function (text) { toast(text, 'error'); } };

    function wait(box, text) { box.replaceChildren(el('span', 'md-spinner'), el('span', '', text)); box.hidden = false; }

    function retry(box, message, load) {
        var button = el('button', 'md-btn', 'تلاش دوباره');
        button.type = 'button';
        button.addEventListener('click', load);
        box.replaceChildren(el('span', 'md-error', message), button);
        box.hidden = false;
    }

    // ---------- week ----------

    function line(className, text) { return text ? el('span', className, text) : null; }

    function entry(kind, title, start, end, parts) {
        var item = el('li', 'md-item md-item-' + kind);
        var head = el('div', 'md-item-head');
        var clock = el('span', 'md-clock', start ? fa(start) + (end ? ' تا ' + fa(end) : '') : 'بدون ساعت');
        head.append(clock, el('span', 'md-chip', kind === 'shift' ? 'شیفت سالن' : title));
        item.append(head);
        parts.forEach(function (part) { if (part) item.append(part); });
        return item;
    }

    function place(row) { return [row.hall, row.location].filter(Boolean).join('، '); }

    function drawWeek(data) {
        var list = byId('mdWeek');
        list.replaceChildren.apply(list, data.days.map(function (day, index) {
            var column = el('li', 'md-day' + (day.isToday ? ' is-today' : ''));
            var head = el('div', 'md-day-head');
            head.append(el('strong', '', DAYS[index]), el('span', '', fa(day.date.slice(5))));
            if (day.isToday) head.append(el('span', 'md-now', 'امروز'));
            var items = el('ul', 'md-items');

            data.shifts.filter(function (x) { return x.date === day.date; }).forEach(function (x) {
                items.append(entry('shift', '', x.start, x.end, [line('md-place', place(x))]));
            });
            data.times.filter(function (x) { return x.date === day.date; }).forEach(function (x) {
                items.append(entry('time', x.roles.join('، '), x.start, x.end, [
                    line('md-family', x.familyTitle),
                    line('md-sub', [x.projectTitle, x.projectTypes].filter(Boolean).filter(function (v, i, all) { return all.indexOf(v) === i; }).join(' · ')),
                    line('md-place', place(x))
                ]));
            });
            if (!items.children.length) items.append(el('li', 'md-free', 'کاری ثبت نشده'));
            column.append(head, items);
            return column;
        }));
        byId('mdWeekRange').textContent = 'از ' + fa(data.days[0].date) + ' تا ' + fa(data.days[6].date);
        byId('mdStudio').textContent = data.studioName || '';
        byId('mdWeekState').hidden = true;
        list.hidden = false;
    }

    function loadWeek(from) {
        var n = ++state.seq.week;
        var box = byId('mdWeekState');
        byId('mdWeek').hidden = true;
        wait(box, 'در حال دریافت برنامه…');
        call('GET', '/MyDesk/Week' + (from ? '?' + new URLSearchParams({ from: from }) : '')).then(function (result) {
            if (n !== state.seq.week) return;
            if (!result.success || !result.data) {
                retry(box, result.message, function () { loadWeek(from); });
                return;
            }
            state.week = result.data;
            drawWeek(result.data);
        });
    }

    byId('mdPrev').addEventListener('click', function () { if (state.week) loadWeek(state.week.previousWeek); });
    byId('mdNext').addEventListener('click', function () { if (state.week) loadWeek(state.week.nextWeek); });
    byId('mdToday').addEventListener('click', function () { loadWeek(''); });

    // ---------- follow-ups ----------

    function due(row) {
        var text = 'موعد: ' + fa(row.dueDate) + (row.dueTime ? ' ساعت ' + fa(row.dueTime) : '');
        return el('span', 'md-due', text);
    }

    function phone(number) {
        var link = el('a', 'md-phone', number);
        link.href = 'tel:' + ui.digits(number).replace(/[^0-9+]/g, '');
        link.dir = 'ltr';
        return link;
    }

    function drawDetail(box, row, data) {
        var phones = el('div', 'md-phones');
        phones.append(el('span', 'md-label', 'شمارهٔ تماس'));
        if (data.phones.length) data.phones.forEach(function (number) { phones.append(phone(number)); });
        else phones.append(el('span', '', 'ثبت نشده'));

        var history = el('ol', 'md-history');
        data.entries.forEach(function (x) {
            var item = el('li');
            item.append(el('span', 'md-history-head', [fa(x.date), fa(x.time), x.byTitle].filter(Boolean).join(' · ')), el('p', '', x.description));
            history.append(item);
        });

        var form = el('form', 'md-form');
        form.noValidate = true;
        var label = el('label', 'md-label', 'نتیجهٔ پیگیری');
        var note = el('textarea', 'md-note');
        note.id = 'mdNote' + row.trackId;
        note.maxLength = 500;
        note.rows = 3;
        note.placeholder = 'مثلاً: تماس گرفتم، زمان جلسه تأیید شد.';
        label.htmlFor = note.id;
        var error = ui.message();
        var submit = el('button', 'md-btn md-primary', 'انجام شد');
        submit.type = 'submit';
        form.append(label, note, error, submit, el('p', 'md-hint', 'پس از ثبت، پرونده برای ادامه به دفتر برمی‌گردد.'));
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (submit.disabled) return;
            if (!note.value.trim()) {
                error.textContent = 'نتیجهٔ پیگیری را بنویسید.';
                note.focus();
                return;
            }
            submit.disabled = true;
            error.textContent = '';
            call('POST', '/MyDesk/CompleteFollowup', { trackId: row.trackId, detailId: data.detailId, description: note.value.trim() })
                .then(function (result) {
                    submit.disabled = false;
                    if (!result.success) {
                        error.textContent = result.message;
                        return;
                    }
                    toast(result.message || 'ثبت شد', 'success');
                    loadFollow();
                });
        });
        box.replaceChildren(phones, el('span', 'md-label', 'سابقهٔ پرونده'), history, form);
    }

    function followCard(row) {
        var card = el('article', 'md-case' + (row.isOverdue ? ' is-late' : ''));
        var head = el('div', 'md-case-head');
        var title = el('div');
        title.append(el('h4', '', row.familyTitle || 'بدون نام'), el('span', 'md-sub', row.typeTitle || ''));
        head.append(title, due(row));
        var detail = el('div', 'md-detail');
        detail.id = 'mdDetail' + row.trackId;
        detail.hidden = true;
        var open = el('button', 'md-btn', 'مشاهده و ثبت نتیجه');
        open.type = 'button';
        open.setAttribute('aria-expanded', 'false');
        open.setAttribute('aria-controls', detail.id);

        function load() {
            wait(detail, 'در حال دریافت…');
            call('GET', '/MyDesk/Followup?' + new URLSearchParams({ trackId: row.trackId })).then(function (result) {
                if (result.success && result.data) drawDetail(detail, row, result.data);
                else retry(detail, result.message, load);
            });
        }
        open.addEventListener('click', function () {
            var show = detail.hidden;
            detail.hidden = !show;
            open.setAttribute('aria-expanded', String(show));
            open.textContent = show ? 'بستن' : 'مشاهده و ثبت نتیجه';
            if (show && !detail.children.length) load();
        });
        card.append(head, el('p', 'md-case-text', row.description || ''), open, detail);
        return card;
    }

    function drawFollow(rows) {
        var box = byId('mdFollow');
        var groups = [
            ['عقب‌افتاده', rows.filter(function (x) { return x.isOverdue; })],
            ['امروز', rows.filter(function (x) { return x.isToday; })],
            ['روزهای آینده', rows.filter(function (x) { return !x.isOverdue && !x.isToday; })]
        ].filter(function (group) { return group[1].length; });
        box.replaceChildren.apply(box, groups.map(function (group) {
            var part = el('section', 'md-group');
            part.append(el('h3', '', group[0] + ' (' + fa(group[1].length) + ')'));
            group[1].forEach(function (row) { part.append(followCard(row)); });
            return part;
        }));
        var stateBox = byId('mdFollowState');
        stateBox.hidden = rows.length > 0;
        if (!rows.length) stateBox.replaceChildren(el('span', '', 'پیگیری بازی برای شما ثبت نشده است.'));
        box.hidden = !rows.length;
    }

    function loadFollow() {
        var n = ++state.seq.follow;
        var box = byId('mdFollowState');
        byId('mdFollow').hidden = true;
        wait(box, 'در حال دریافت پیگیری‌ها…');
        call('GET', '/MyDesk/Followups').then(function (result) {
            if (n !== state.seq.follow) return;
            if (result.success && Array.isArray(result.data)) drawFollow(result.data);
            else retry(box, result.message, loadFollow);
        });
    }

    // ---------- password ----------

    function buildPassword() {
        var current = ui.input('md-current', 'رمز عبور فعلی', { type: 'password', autocomplete: 'current-password' });
        var next = ui.input('md-new', 'رمز عبور جدید', { type: 'password', autocomplete: 'new-password', maxlength: '64' });
        var again = ui.input('md-again', 'تکرار رمز عبور جدید', { type: 'password', autocomplete: 'new-password', maxlength: '64' });
        var list = el('ul', 'ap-rules');
        var error = ui.message();
        var submit = ui.button('تغییر رمز', 'tf-primary');
        submit.type = 'submit';
        var form = el('form', 'tf-body');
        form.noValidate = true;
        form.append(current.wrap, next.wrap, again.wrap, list, error, submit);
        root.querySelector('[data-md-password]').replaceChildren(form);
        var rules = w.StudioPasswordStep.rules(list, next.box, again.box);

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (submit.disabled) return;
            var unmet = rules.error();
            error.textContent = !current.box.value ? 'رمز فعلی را وارد کنید.' : unmet ? 'این مورد برقرار نیست: ' + unmet : '';
            if (error.textContent) return;
            submit.disabled = true;
            call('PATCH', '/Authentication/ChangePassword', { password: next.box.value, currentPassword: current.box.value }).then(function (result) {
                submit.disabled = false;
                if (!result.success) {
                    error.textContent = result.message;
                    return;
                }
                form.reset();
                rules.update();
                toast('رمز عبور تغییر کرد.', 'success');
            });
        });
    }

    byId('mdPerson').textContent = login.fullName || '';
    byId('mdSignOut').addEventListener('click', function () { this.disabled = true; leave(); });
    buildPassword();
    loadWeek('');
    loadFollow();
})(window, document);
