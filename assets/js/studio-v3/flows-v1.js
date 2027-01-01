/* Flows.aspx: the flows the studio builds itself («وقتی … / اگر … / آن‌وقت …»), ready samples and the history of what they did.
   API: /Flow/{Workspace|Save|SetEnabled|Delete|History}. The API decides what is allowed and which flows contradict each other; its
   message is shown as it is. Numbers of the enums are those of Studio.Domain/Enums/FlowEnums.cs. */
/* help-targets: fl-new fl-list fl-samples fl-history fl-when fl-if fl-then fl-save */
(function (w) {
    'use strict';
    const root = document.getElementById('flowsApp'), P = w.StudioPay;
    if (!root || !P) return;
    const byId = function (id) { return document.getElementById(id); };
    const el = P.el, add = P.add, fa = P.fa, chip = P.chip, icon = P.icon, button = P.button;

    const WHEN = { STEP: 1, ALL: 2, STATUS: 3, DEPOSIT: 4, CANCEL: 5 };
    const DO = { CREATE: 1, STATUS: 2, FAIL: 3, ALERT: 4, CUSTOMER: 5, STAFF: 6 };
    const WORKS = [[1, 'عکس'], [2, 'فیلم'], [3, 'آلبوم']];
    const TRIGGERS = [
        [WHEN.STEP, 'image', 'کار به یک مرحله برسد', 'کارت عکس، فیلم یا آلبوم در صفحهٔ آماده‌سازی جلو برود و به مرحله‌ای که انتخاب می‌کنید برسد.'],
        [WHEN.ALL, 'check', 'همهٔ کارهای پروژه تمام شود', 'عکس، فیلم و آلبومِ پروژه، هر کدام را که دارد، به مرحلهٔ آخر خودش برسد.'],
        [WHEN.STATUS, 'folder', 'پروژه به یک وضعیت برسد', 'خودتان یا همکارتان وضعیت پروژه را عوض کنید، یا پروژهٔ تازه‌ای با آن وضعیت ثبت شود.'],
        [WHEN.DEPOSIT, 'wallet', 'بیعانهٔ نوبت پرداخت شود', 'فرقی ندارد بیعانه را خودتان ثبت کنید یا مشتری آنلاین بپردازد.'],
        [WHEN.CANCEL, 'calendar', 'نوبت کنسل شود', 'خودتان نوبت را کنسل کنید یا سامانه به‌خاطر پرداخت نشدن بیعانه آن را لغو کند.']
    ];
    const ACTIONS = {
        1: ['folder', 'ساخت پروژه از نوبت', 'پروژه با همان خانواده، نوع، تاریخ و سالن ساخته می‌شود و بیعانه به آن وصل می‌شود. نوبتی که پروژه دارد، پروژهٔ دوم نمی‌گیرد.'],
        2: ['refresh', 'تغییر وضعیت پروژه', 'وضعیت پروژه خودش به وضعیتی که انتخاب می‌کنید می‌رود.'],
        3: ['alert', 'ناموفق کردن پروژه', 'پروژهٔ همان نوبت با علتی که انتخاب می‌کنید «ناموفق» می‌شود. اگر پروژه نوبت فعال دیگری داشته باشد، دست نمی‌خورد.'],
        4: ['bell', 'هشدار', 'در مرکز هشدارها دیده می‌شود. مدیر همیشه آن را می‌بیند.'],
        5: ['message', 'پیامک به مشتری', 'حدود ۱۰ دقیقه بعد ارسال می‌شود تا اگر اشتباهی شده بود، فرصت برگرداندن باشد.'],
        6: ['phone', 'پیامک به پرسنل', 'به شمارهٔ موبایل پرسنلی که انتخاب می‌کنید. این هم حدود ۱۰ دقیقه بعد می‌رود.']
    };
    const ALLOWED = { 1: [2, 4, 5, 6], 2: [2, 4, 5, 6], 3: [2, 4, 5, 6], 4: [1, 2, 4, 5, 6], 5: [3, 2, 4, 5, 6] };
    const KEY = { family: '{{عنوان خانواده}}', type: '{{نوع پروژه}}', step: '{{مرحله جاری}}', status: '{{وضعیت پروژه}}', code: '{{کد پروژه}}', date: '{{تاریخ نوبت}}', time: '{{ساعت نوبت}}', person: '{{نام پرسنل}}' };
    const KEY_TITLE = { family: 'نام خانواده', type: 'نوع پروژه', step: 'نام مرحله', status: 'وضعیت پروژه', code: 'کد پروژه', date: 'تاریخ نوبت', time: 'ساعت نوبت', person: 'نام گیرنده' };
    const STATE = { 1: ['انجام شد', 'success'], 2: ['بخشی انجام نشد', 'warning'], 3: ['برگشت خورد', 'neutral'] };
    const TEXT_MAX = 1000, ALERT_MAX = 400, PAGE = 20;
    const isSchedule = function (t) { return t === WHEN.DEPOSIT || t === WHEN.CANCEL; };
    const hasCurrent = function (t) { return t === WHEN.STEP || t === WHEN.ALL || t === WHEN.CANCEL; };

    /* The samples only fill the form; the person chooses what belongs to their studio. */
    const SAMPLES = [
        { title: 'پایان آماده‌سازی', note: 'وقتی عکس، فیلم و آلبوم همه به مرحلهٔ آخر رسیدند، وضعیت پروژه عوض شود و به منشی هشدار برود.',
            flow: { trigger: WHEN.ALL, actions: [{ kind: DO.STATUS }, { kind: DO.ALERT, text: 'کارهای {{عنوان خانواده}} آماده است؛ برای تحویل هماهنگ کنید.', toSecretaries: true }] } },
        { title: 'ساخت پروژه بعد از بیعانه', note: 'وقتی بیعانهٔ نوبت پرداخت شد، پروژه‌اش ساخته شود.',
            flow: { trigger: WHEN.DEPOSIT, actions: [{ kind: DO.CREATE }] } },
        { title: 'کنسل شدن نوبت', note: 'وقتی نوبت کنسل شد، پروژه‌اش ناموفق شود و به مدیر هشدار برود.',
            flow: { trigger: WHEN.CANCEL, actions: [{ kind: DO.FAIL }, { kind: DO.ALERT, text: 'نوبت {{عنوان خانواده}} در {{تاریخ نوبت}} کنسل شد.' }] } },
        { title: 'خبر به مشتری در یک مرحله', note: 'مثلاً وقتی عکس‌ها آمادهٔ انتخاب شد، برای مشتری پیامک برود.',
            flow: { trigger: WHEN.STEP, actions: [{ kind: DO.CUSTOMER, text: '{{عنوان خانواده}} عزیز، کار شما به مرحلهٔ «{{مرحله جاری}}» رسید.', toFather: true, toMother: true }] } },
        { title: 'خبر به همکار', note: 'وقتی کار به یک مرحله رسید، به مسئول همان کار یا همکار دیگری پیامک برود.',
            flow: { trigger: WHEN.STEP, actions: [{ kind: DO.STAFF, text: 'کار {{عنوان خانواده}} (کد {{کد پروژه}}) به مرحلهٔ «{{مرحله جاری}}» رسید.', toWorkers: true }] } },
        { title: 'خبر تغییر وضعیت به مشتری', note: 'وقتی پروژه به وضعیتی مثل «آمادهٔ تحویل» رسید، برای مشتری پیامک برود.',
            flow: { trigger: WHEN.STATUS, actions: [{ kind: DO.CUSTOMER, text: '{{عنوان خانواده}} عزیز، پروژهٔ شما «{{وضعیت پروژه}}» است.', toFather: true, toMother: true }] } }
    ];

    const state = { tab: 'list', data: null, draft: null, dirty: false, seq: 0, page: 0, runSeq: 0 };

    /* ---------- talking to the API ---------- */
    const errorText = function (err) {
        return err && err.status === 403 ? 'شما به صفحهٔ روندها دسترسی ندارید. مدیر می‌تواند آن را از دسترسی منوها در صفحهٔ پرسنل برای شما باز کند.' : P.errorText(err);
    };
    function call(method, url, data, ok, bad) {
        ajaxAuthCall(method, url, data, function (res) {
            if (res && res.success) ok(res.data); else bad((res && res.message) || 'انجام نشد؛ دوباره تلاش کنید.');
        }, function (err) { bad(errorText(err)); });
    }
    function load(then) {
        const seq = ++state.seq;
        if (!state.data) show('loading');
        call('GET', '/Flow/Workspace', null, function (data) {
            if (seq !== state.seq) return;
            state.data = data;
            byId('flNew').disabled = false;
            renderList();
            renderSamples();
            show(state.draft ? 'editor' : state.tab);
            if (then) then();
        }, function (text) {
            if (seq !== state.seq) return;
            if (state.data) { toastr.error(text); return; }
            byId('flErrorText').textContent = text;
            show('error');
        });
    }
    function show(part) {
        [['loading', 'flLoading'], ['error', 'flError'], ['list', 'flList'], ['editor', 'flEditor'], ['history', 'flHistory']].forEach(function (x) { byId(x[1]).hidden = x[0] !== part; });
        byId('flTabs').hidden = part === 'editor';
        byId('flNew').hidden = part === 'editor';
    }

    /* ---------- words ---------- */
    const lookups = function () { return state.data.lookups; };
    const nameOf = function (list, id, gone) { const x = list.find(function (o) { return o.id === id; }); return x ? x.title : gone || '؟'; };
    const names = function (list, ids) { return ids.map(function (id) { return nameOf(list, id, 'حذف‌شده'); }).join('، '); };
    const workTitle = function (work) { return (WORKS.find(function (x) { return x[0] === work; }) || ['', ''])[1]; };
    function whenText(f) {
        if (f.trigger === WHEN.STEP) {
            const step = lookups().steps.find(function (x) { return x.id === f.stepId; });
            return step ? 'کار ' + workTitle(step.work) + ' به مرحلهٔ «' + step.title + '» برسد' : 'کار به مرحلهٔ … برسد';
        }
        if (f.trigger === WHEN.STATUS) return 'پروژه به وضعیت «' + nameOf(lookups().statuses, f.statusId, '…') + '» برسد';
        if (f.trigger === WHEN.DEPOSIT) return 'بیعانهٔ نوبت پرداخت شود' + (f.minDeposit ? ' (دست‌کم ' + P.number(f.minDeposit) + ' ' + state.data.currency + ')' : '');
        return f.trigger === WHEN.ALL ? 'همهٔ کارهای پروژه به مرحلهٔ آخر برسد' : 'نوبت کنسل شود';
    }
    function ifText(f) {
        const parts = [];
        if (f.projectTypeIds.length) parts.push('نوع پروژه: ' + names(lookups().projectTypes, f.projectTypeIds));
        if (hasCurrent(f.trigger) && f.currentStatusIds.length) parts.push('وضعیت فعلی: ' + names(lookups().statuses, f.currentStatusIds));
        return parts.join(' و ');
    }
    function peopleText(a) {
        const list = [];
        if (a.kind === DO.CUSTOMER) { if (a.toFather) list.push('آقا'); if (a.toMother) list.push('خانم'); return list.join(' و '); }
        if (a.toManagers || a.kind === DO.ALERT) list.push('مدیر');
        if (a.toSecretaries) list.push('منشی');
        if (a.toWorkers) list.push('مسئول کار');
        if (a.userIds.length) list.push(names(lookups().users, a.userIds));
        return list.join('، ');
    }
    function actionText(a) {
        if (a.kind === DO.CREATE) return 'پروژه ساخته شود';
        if (a.kind === DO.STATUS) return 'وضعیت پروژه «' + nameOf(lookups().statuses, a.statusId, '…') + '» شود';
        if (a.kind === DO.FAIL) return 'پروژه ناموفق شود، به علت «' + nameOf(lookups().failReasons, a.reasonId, '…') + '»';
        const people = peopleText(a) || '…';
        return a.kind === DO.ALERT ? 'هشدار برای ' + people : a.kind === DO.CUSTOMER ? 'پیامک به مشتری (' + people + ')' : 'پیامک به ' + people;
    }
    function sentence(f) {
        const list = el('dl', 'st-flow-sentence');
        const row = function (title, text) { if (text) add(list, el('dt', '', title), el('dd', '', text)); };
        row('وقتی', f.trigger ? whenText(f) : '…');
        row('اگر', ifText(f));
        row('آن‌وقت', f.actions.length ? f.actions.map(actionText).join('؛ ') : '…');
        return list;
    }
    const dateFormat = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
    function moment(iso) {
        const p = {};
        dateFormat.formatToParts(new Date(iso)).forEach(function (x) { p[x.type] = x.value; });
        return p.year + '/' + p.month + '/' + p.day + ' ساعت ' + p.hour + ':' + p.minute;
    }
    function note(text, tone, action) {
        const box = el('div', 'st-flow-note' + (tone ? ' is-' + tone : ''));
        return add(box, icon(tone === 'danger' || tone === 'warning' ? 'alert' : 'info'), el('span', '', text), action);
    }
    const alertsOffNote = function () {
        return note('مرکز هشدارها خاموش است؛ تا روشنش نکنید، هشدار روندها ثبت نمی‌شود. بقیهٔ کارهای روند انجام می‌شود.', 'warning', P.link('st-link', 'رفتن به مرکز هشدارها', 'AlertCenter.aspx'));
    };

    /* ---------- the list ---------- */
    function switcher(checked, label, onChange) {
        const line = el('label', 'st-switch-field'), input = el('input');
        input.type = 'checkbox';
        input.setAttribute('role', 'switch');
        input.checked = checked;
        input.addEventListener('change', function () { onChange(input); });
        return add(line, input, el('span', '', label));
    }
    function renderList() {
        const flows = state.data.flows, rows = byId('flRows'), notices = byId('flNotices');
        byId('flCount').textContent = fa(flows.filter(function (f) { return f.enabled; }).length) + ' روشن از ' + fa(flows.length);
        byId('flCount').hidden = byId('flRows').hidden = !flows.length;
        byId('flEmpty').hidden = flows.length > 0;
        notices.replaceChildren();
        if (!state.data.alertsOn && flows.some(function (f) { return f.enabled && f.actions.some(function (a) { return a.kind === DO.ALERT; }); })) notices.append(alertsOffNote());
        rows.replaceChildren();
        flows.forEach(function (f) {
            const row = el('li', 'st-step st-flow-row' + (f.enabled ? '' : ' is-off')), body = el('div', 'st-step-body'), title = el('div', 'st-step-title');
            add(title, el('h3', '', f.title), f.problem ? chip('کار نمی‌کند', 'danger') : null);
            add(body, title, sentence(f));
            if (f.problem) body.append(note(f.problem, 'danger'));
            if (f.lastRunAtUtc) {
                const runs = button('st-link st-flow-runs-link', f.recentRuns ? fa(f.recentRuns) + ' بار اجرا در ۳۰ روز گذشته' : 'آخرین اجرا: ' + moment(f.lastRunAtUtc), 'history', { id: f.id });
                body.append(runs);
            } else if (f.enabled) body.append(el('p', '', 'هنوز اجرا نشده است.'));
            const actions = el('div', 'st-step-actions');
            const toggle = switcher(f.enabled, f.enabled ? 'روشن' : 'خاموش', function (input) { setEnabled(f, input); });
            toggle.querySelector('input').setAttribute('aria-label', 'روشن بودن روند ' + f.title);
            add(actions, toggle, button('st-btn is-small', 'ویرایش', 'edit', { id: f.id }), button('st-btn is-small', 'کپی', 'copy', { id: f.id }), button('st-btn is-small is-danger', 'حذف', 'delete', { id: f.id }));
            rows.append(add(row, add(el('span', 'st-tile'), icon(TRIGGERS.find(function (t) { return t[0] === f.trigger; })[1])), body, actions));
        });
    }
    function setEnabled(flow, input) {
        input.disabled = true;
        call('PUT', '/Flow/SetEnabled', { id: flow.id, enabled: input.checked }, function () {
            toastr.success(input.checked ? 'روند روشن شد و از همین حالا کار می‌کند.' : 'روند خاموش شد.');
            load();
        }, function (text) {
            input.checked = flow.enabled;
            input.disabled = false;
            ask('روند «' + flow.title + '» روشن نشد', text, 'ویرایش روند', function () { edit(flow); });
        });
    }
    function renderSamples() {
        byId('flSamples').replaceChildren.apply(byId('flSamples'), SAMPLES.map(function (s, i) {
            const body = add(el('div', 'st-step-body'), add(el('div', 'st-step-title'), el('h3', '', s.title)), el('p', '', s.note));
            return add(el('li', 'st-step'), add(el('span', 'st-tile'), icon(TRIGGERS.find(function (t) { return t[0] === s.flow.trigger; })[1])), body,
                add(el('div', 'st-step-actions'), button('st-btn is-small is-soft', 'باز کردن نمونه', 'sample', { index: i })));
        }));
    }

    /* One question with two answers. */
    function ask(title, text, yes, done, danger) {
        const box = el('dialog', 'st-quick'), form = el('form'), head = el('h2', '', title), foot = el('div', 'st-quick-foot');
        head.id = 'flAskTitle';
        box.dir = 'rtl';
        box.setAttribute('aria-labelledby', head.id);
        const ok = el('button', 'st-quick-btn is-primary', yes), cancel = button('st-quick-btn', danger ? 'انصراف' : 'بستن');
        ok.type = 'submit';
        form.addEventListener('submit', function (event) { event.preventDefault(); box.close(); done(); });
        cancel.addEventListener('click', function () { box.close(); });
        box.addEventListener('close', function () { box.remove(); });
        box.append(add(form, head, el('p', 'st-flow-ask', text), add(foot, ok, cancel)));
        root.append(box);
        box.showModal();
    }

    /* ---------- the editor ---------- */
    const blankAction = function (kind) {
        return { kind: kind, statusId: null, reasonId: null, text: '', toFather: kind === DO.CUSTOMER, toMother: kind === DO.CUSTOMER, toManagers: false, toSecretaries: false, toWorkers: false, userIds: [], repeat: false };
    };
    const copyOf = function (value) { return JSON.parse(JSON.stringify(value)); };
    function open(flow) {
        state.draft = Object.assign({ id: null, title: '', enabled: true, trigger: null, stepId: null, statusId: null, minDeposit: null, projectTypeIds: [], currentStatusIds: [], actions: [] }, copyOf(flow));
        state.draft.actions = state.draft.actions.map(function (a) { return Object.assign(blankAction(a.kind), a); });
        state.dirty = false;
        renderEditor();
        show('editor');
        window.scrollTo({ top: 0 });
        const first = byId('flEditor').querySelector('input');
        if (first) first.focus({ preventScroll: true });
    }
    const edit = function (flow) { open(flow); };
    function close() {
        const leave = function () { state.draft = null; state.dirty = false; show(state.tab); };
        if (state.dirty) ask('تغییرها ذخیره نشده است', 'اگر بیرون بروید، آنچه در این روند نوشته‌اید از بین می‌رود.', 'بیرون می‌روم', leave, true); else leave();
    }

    function section(help, number, title, text, nodes) {
        const card = el('section', 'st-card'), head = el('div', 'st-card-head'), h = el('h2', '', title);
        h.id = 'flPart' + number;
        card.dataset.helpTarget = help;
        card.setAttribute('aria-labelledby', h.id);
        add(head, el('span', 'st-tile st-flow-number', fa(number)), add(el('div'), h, el('p', '', text)));
        card.append(head);
        nodes.forEach(function (n) { if (n) card.append(n); });
        return card;
    }
    function picker(label, groups, value, onChange, hint) {
        const node = el('select', 'form-select');
        node.append(new Option('انتخاب کنید…', ''));
        groups.forEach(function (g) {
            const box = g.title ? el('optgroup') : node;
            if (g.title) { box.label = g.title; node.append(box); }
            g.options.forEach(function (o) { const x = new Option(o.title, o.id); x.disabled = !!o.disabled; box.append(x); });
        });
        node.value = value == null ? '' : String(value);
        node.addEventListener('change', function () { onChange(node.value ? Number(node.value) : null); });
        const field = P.field(label, node);
        if (hint) field.append(el('small', 'st-flow-hint', hint));
        return field;
    }
    function check(title, checked, onChange, hint) {
        const line = el('label', 'st-flow-check'), input = el('input'), text = add(el('span'), el('b', '', title), hint ? el('small', '', hint) : null);
        input.type = 'checkbox';
        input.checked = checked;
        input.addEventListener('change', function () { onChange(input.checked); });
        return add(line, input, text);
    }
    /* Chips that are ticked; nothing ticked = no condition. */
    function choices(title, list, ids, empty) {
        const box = el('fieldset', 'st-flow-choices'), hint = el('small', 'st-flow-hint');
        const say = function () { hint.textContent = ids.length ? '' : empty; };
        box.append(el('legend', '', title));
        list.forEach(function (o) {
            const line = el('label', 'st-flow-chip'), input = el('input');
            input.type = 'checkbox';
            input.checked = ids.includes(o.id);
            input.addEventListener('change', function () {
                const at = ids.indexOf(o.id);
                if (input.checked && at < 0) ids.push(o.id); else if (!input.checked && at >= 0) ids.splice(at, 1);
                say();
                changed();
            });
            box.append(add(line, input, el('span', '', o.title)));
        });
        say();
        box.append(hint);
        return box;
    }
    function changed() {
        state.dirty = true;
        byId('flFormError').hidden = true;
        byId('flSummary').replaceChildren(sentence(state.draft));
    }

    function renderEditor() {
        const d = state.draft, form = byId('flEditor');
        const title = el('input', 'form-control');
        title.maxLength = 100;
        title.value = d.title;
        title.placeholder = 'مثلاً: پایان آماده‌سازی';
        title.addEventListener('input', function () { d.title = title.value; changed(); });
        const head = el('section', 'st-card'), h = el('h2', '', d.id ? 'ویرایش روند' : 'روند جدید');
        h.id = 'flEditorTitle';
        add(head, add(el('div', 'st-card-head'), add(el('span', 'st-tile'), icon('edit')), add(el('div'), h, el('p', '', 'سه بخش زیر را پر کنید؛ جملهٔ پایین صفحه نشان می‌دهد روند دقیقاً چه می‌کند.')), button('st-btn is-ghost', 'بازگشت به فهرست', 'cancel')),
            add(el('div', 'st-filter-grid'), add(P.field('نام روند', title))));
        head.querySelector('.st-field').classList.add('is-wide');

        const triggers = el('div', 'st-flow-options');
        triggers.setAttribute('role', 'radiogroup');
        triggers.setAttribute('aria-labelledby', 'flPart1');
        TRIGGERS.forEach(function (t) {
            const line = el('label', 'st-flow-option'), input = el('input');
            input.type = 'radio';
            input.name = 'flTrigger';
            input.checked = d.trigger === t[0];
            input.addEventListener('change', function () {
                d.trigger = t[0];
                d.actions = d.actions.filter(function (a) { return ALLOWED[t[0]].includes(a.kind); });
                if (isSchedule(t[0])) d.actions.forEach(function (a) { a.toWorkers = false; });
                renderParts();
                changed();
            });
            triggers.append(add(line, input, icon(t[1]), add(el('span'), el('b', '', t[2]), el('small', '', t[3]))));
        });
        const whenMore = el('div', 'st-filter-grid'), ifBox = el('div', 'st-flow-stack'), thenBox = el('div', 'st-flow-stack');
        whenMore.id = 'flWhenMore'; ifBox.id = 'flIf'; thenBox.id = 'flThen';

        const error = el('p', 'st-quick-error'), summary = el('div'), save = el('button', 'st-btn is-primary', 'ذخیرهٔ روند');
        error.id = 'flFormError';
        error.hidden = true;
        error.setAttribute('role', 'alert');
        summary.id = 'flSummary';
        save.type = 'submit';
        save.id = 'flSave';
        const enabled = switcher(d.enabled, 'روند روشن باشد', function (input) { d.enabled = input.checked; changed(); });
        const end = el('section', 'st-card st-flow-end');
        end.dataset.helpTarget = 'fl-save';
        add(end, el('h2', '', 'این روند چه می‌کند؟'), summary, error, add(el('div', 'st-flow-foot'), enabled, save, button('st-btn', 'انصراف', 'cancel')));

        form.replaceChildren(head,
            section('fl-when', 1, 'وقتی…', 'چه اتفاقی این روند را راه بیندازد؟', [triggers, whenMore]),
            section('fl-if', 2, 'اگر… (اختیاری)', 'روند فقط برای بعضی پروژه‌ها باشد. اگر چیزی را انتخاب نکنید، برای همه است.', [ifBox]),
            section('fl-then', 3, 'آن‌وقت…', 'یک یا چند کار را روشن کنید.', [thenBox]), end);
        renderParts();
        byId('flSummary').replaceChildren(sentence(d));
    }

    function renderParts() {
        const d = state.draft, l = lookups(), more = byId('flWhenMore'), ifBox = byId('flIf'), thenBox = byId('flThen');
        const note1 = more.parentNode.querySelector('.st-flow-note');
        if (note1) note1.remove();
        more.replaceChildren();
        if (d.trigger === WHEN.STEP) {
            more.append(picker('کدام مرحله؟', WORKS.map(function (x) {
                return { title: 'آماده‌سازی ' + x[1], options: l.steps.filter(function (s) { return s.work === x[0]; }).map(function (s) {
                    return { id: s.id, title: s.title + (s.first ? ' (مرحلهٔ اول؛ قابل انتخاب نیست)' : s.last ? ' (مرحلهٔ آخر)' : ''), disabled: s.first };
                }) };
            }).filter(function (g) { return g.options.length; }), d.stepId, function (v) { d.stepId = v; changed(); }));
            more.after(note('مرحلهٔ اول انتخاب نمی‌شود، چون پروژه با انتخاب طراح یا تدوینگر آنجا قرار می‌گیرد و هنوز کاری شروع نشده است. اگر کارت از مرحله عقب برگردد، کارهای این روند هم برمی‌گردد.'));
        } else if (d.trigger === WHEN.STATUS) {
            more.append(picker('کدام وضعیت؟', [{ options: l.statuses }], d.statusId, function (v) { d.statusId = v; changed(); }));
            more.after(note('تغییر وضعیتی که خود روندها انجام می‌دهند، روند دیگری را راه نمی‌اندازد.'));
        } else if (d.trigger === WHEN.DEPOSIT) {
            const amount = P.numberInput(d.minDeposit, 'هر مبلغی');
            amount.addEventListener('input', function () { d.minDeposit = P.parse(amount.value); changed(); });
            more.append(P.field('حداقل بیعانه (' + state.data.currency + ')', amount));
            more.after(note('جمع بیعانه‌های همان نوبت حساب می‌شود. اگر خالی بگذارید، هر مبلغی کافی است. چک برگشتی و بیعانهٔ عودت‌شده حساب نمی‌شود.'));
        } else if (d.trigger === WHEN.ALL) more.after(note('کارهایی حساب می‌شود که در تایم‌های پروژه فعال‌اند. اگر بعد از آن یکی از کارت‌ها عقب برگردد، کارهای این روند هم برمی‌گردد.'));
        else if (d.trigger === WHEN.CANCEL) more.after(note('اگر نوبت کنسل‌شده برگردانده شود، وضعیت پروژه هم به قبل برمی‌گردد؛ مگر اینکه در این فاصله کسی وضعیت را عوض کرده باشد.'));
        more.hidden = !more.childElementCount;

        ifBox.replaceChildren();
        if (l.projectTypes.length) ifBox.append(choices('نوع پروژه', l.projectTypes, d.projectTypeIds, 'همهٔ نوع‌ها'));
        if (!d.trigger || hasCurrent(d.trigger)) ifBox.append(choices('وضعیت فعلی پروژه', l.statuses.filter(function (s) { return !s.failed; }), d.currentStatusIds, 'هر وضعیتی'));

        thenBox.replaceChildren();
        if (!d.trigger) { thenBox.append(el('p', 'st-empty', 'اول بخش «وقتی» را انتخاب کنید.')); return; }
        ALLOWED[d.trigger].forEach(function (kind) { thenBox.append(actionCard(kind)); });
    }

    function actionCard(kind) {
        const d = state.draft, info = ACTIONS[kind], box = el('div', 'st-flow-action'), more = el('div', 'st-flow-action-body');
        const find = function () { return d.actions.find(function (a) { return a.kind === kind; }); };
        const fill = function () {
            const a = find();
            box.classList.toggle('is-on', !!a);
            more.replaceChildren();
            more.hidden = !a || kind === DO.CREATE;
            if (a) actionFields(a, more);
        };
        const line = check(info[1], !!find(), function (on) {
            if (on) {
                d.actions.push(blankAction(kind));
                d.actions.sort(function (x, y) { return x.kind - y.kind; });
                // One of the two: the project cannot go to a status and fail at once.
                if (kind === DO.FAIL || kind === DO.STATUS) {
                    const other = kind === DO.FAIL ? DO.STATUS : DO.FAIL;
                    if (d.actions.some(function (x) { return x.kind === other; })) {
                        d.actions = d.actions.filter(function (x) { return x.kind !== other; });
                        renderParts();
                        changed();
                        return;
                    }
                }
            } else d.actions = d.actions.filter(function (x) { return x.kind !== kind; });
            fill();
            changed();
        }, info[2]);
        line.insertBefore(icon(info[0]), line.lastChild);
        fill();
        return add(box, line, more);
    }

    function actionFields(a, box) {
        const d = state.draft, l = lookups();
        if (a.kind === DO.STATUS) {
            const warn = el('div'), say = function () {
                const s = l.statuses.find(function (x) { return x.id === a.statusId; });
                warn.replaceChildren();
                if (s && s.success) warn.append(note('«' + s.title + '» یعنی پروژه تحویل شده و بسته است؛ پروژه از فهرست کارهای جاری بیرون می‌رود. اگر منظورتان «آمادهٔ تحویل» است، وضعیت دیگری انتخاب کنید.', 'warning'));
            };
            box.append(add(el('div', 'st-filter-grid'), picker('وضعیت پروژه چه شود؟', [{ options: l.statuses.filter(function (s) { return !s.failed; }) }], a.statusId, function (v) { a.statusId = v; say(); changed(); })), warn);
            say();
            return;
        }
        if (a.kind === DO.FAIL) {
            if (!l.failReasons.length) box.append(note('هنوز علتی برای ناموفق شدن پروژه تعریف نشده است. در اطلاعات پایه، نوع «علت عدم موفقیت پروژه» را انتخاب کنید و یکی بسازید؛ مثلاً «کنسل شدن نوبت». بعد این صفحه را تازه کنید.', 'warning', P.link('st-link', 'رفتن به اطلاعات پایه', 'BasicData.aspx?type=110')));
            else box.append(add(el('div', 'st-filter-grid'), picker('علت ناموفق شدن', [{ options: l.failReasons }], a.reasonId, function (v) { a.reasonId = v; changed(); }, 'فهرست علت‌ها در «اطلاعات پایه» است: «علت عدم موفقیت پروژه».')));
            return;
        }
        if (a.kind === DO.ALERT && !state.data.alertsOn) box.append(alertsOffNote());
        box.append(textField(a));
        const people = el('fieldset', 'st-flow-choices');
        people.append(el('legend', '', a.kind === DO.ALERT ? 'جز مدیر، چه کسی هشدار را ببیند؟' : 'برای چه کسی؟'));
        const person = function (title, name) { people.append(chipCheck(title, a[name], function (on) { a[name] = on; changed(); })); };
        if (a.kind === DO.CUSTOMER) { person('آقا', 'toFather'); person('خانم', 'toMother'); }
        else {
            if (a.kind === DO.STAFF) person('همهٔ مدیران', 'toManagers');
            person('همهٔ منشی‌ها', 'toSecretaries');
            if (!isSchedule(d.trigger)) person(d.trigger === WHEN.STEP ? 'مسئول همین کار (طراح یا تدوینگر)' : 'طراح و تدوینگر پروژه', 'toWorkers');
        }
        box.append(people);
        if (a.kind === DO.ALERT || a.kind === DO.STAFF) {
            const list = a.kind === DO.ALERT ? l.users.filter(function (u) { return u.seesAlerts || a.userIds.includes(u.id); }) : l.users;
            const extra = el('details', 'st-flow-more'), sum = el('summary');
            const say = function () { sum.textContent = 'افراد دیگر' + (a.userIds.length ? ' (' + fa(a.userIds.length) + ' نفر)' : ''); };
            say();
            extra.open = a.userIds.length > 0;
            const box2 = choices('انتخاب با نام', list, a.userIds, a.kind === DO.ALERT ? 'فقط کسانی اینجا هستند که مرکز هشدارها را می‌بینند.' : 'کسی انتخاب نشده است.');
            box2.addEventListener('change', say);
            box.append(add(extra, sum, box2));
        }
        if (a.kind !== DO.ALERT) box.append(check('اگر برای همین پروژه دوباره پیش آمد، باز هم ارسال شود', a.repeat, function (on) { a.repeat = on; changed(); },
            'مثلاً کار برای اصلاح عقب برگشته و دوباره جلو آمده است. بدون این تیک، برای هر پروژه فقط یک بار ارسال می‌شود.'));
    }
    function chipCheck(title, checked, onChange) {
        const line = el('label', 'st-flow-chip'), input = el('input');
        input.type = 'checkbox';
        input.checked = checked;
        input.addEventListener('change', function () { onChange(input.checked); });
        return add(line, input, el('span', '', title));
    }

    function textField(a) {
        const d = state.draft, box = el('div', 'st-field st-flow-text'), text = el('textarea', 'form-control'), label = el('label', '', a.kind === DO.ALERT ? 'متن هشدار (اختیاری)' : 'متن پیامک');
        const max = a.kind === DO.ALERT ? ALERT_MAX : TEXT_MAX;
        text.id = label.htmlFor = 'flText' + a.kind;
        text.rows = 3;
        text.maxLength = max;
        text.value = a.text || '';
        const keys = el('div', 'st-flow-keys');
        keys.append(el('span', '', 'افزودن به متن:'));
        const wanted = ['family', 'type'].concat(d.trigger === WHEN.STEP ? ['step'] : [], isSchedule(d.trigger) ? ['date', 'time'] : ['status', 'code'], a.kind === DO.STAFF ? ['person'] : []);
        const preview = el('p'), say = function () { preview.textContent = text.value.trim() ? sampleText(text.value.trim()) : a.kind === DO.ALERT ? whenDone() : 'هنوز متنی نوشته نشده است.'; };
        wanted.forEach(function (k) {
            const b = button('st-btn is-small', KEY_TITLE[k]);
            b.addEventListener('click', function () {
                if (text.value.length + KEY[k].length > max) return;
                text.setRangeText(KEY[k], text.selectionStart, text.selectionEnd, 'end');
                text.focus();
                text.dispatchEvent(new Event('input', { bubbles: true }));
            });
            keys.append(b);
        });
        text.addEventListener('input', function () { a.text = text.value; say(); changed(); });
        say();
        return add(box, label, text, keys, add(el('div', 'st-flow-preview'), el('small', '', 'پیش‌نمایش برای یک پروژهٔ نمونه'), preview));
    }
    const whenDone = function () { return 'بدون متن، خود اتفاق نوشته می‌شود؛ مثلاً «همهٔ کارهای پروژه به مرحلهٔ آخر رسید».'; };
    function sampleText(text) {
        const l = lookups(), d = state.draft, first = function (list, id, other) { return nameOf(list, id, list.length ? list[0].title : other); };
        const values = { family: 'احمدی', type: first(l.projectTypes, d.projectTypeIds[0], 'عروسی'), step: first(l.steps, d.stepId, 'روتوش'), status: first(l.statuses, d.statusId, 'آماده تحویل'), code: '۱۴۰۵-۰۱۴۲', date: '۱۴۰۵/۱۰/۲۵', time: '۱۷:۳۰', person: 'سارا رضایی' };
        return Object.keys(KEY).reduce(function (t, k) { return t.split(KEY[k]).join(values[k]); }, text);
    }

    function save() {
        const b = byId('flSave'), d = state.draft, error = byId('flFormError');
        if (b.disabled) return;
        const fail = function (text) { b.disabled = false; b.textContent = 'ذخیرهٔ روند'; error.textContent = text; error.hidden = false; error.scrollIntoView({ block: 'center' }); };
        if (!d.trigger) { fail('در بخش «وقتی» مشخص کنید چه اتفاقی روند را راه بیندازد.'); return; }
        b.disabled = true;
        b.textContent = 'در حال ذخیره…';
        error.hidden = true;
        call('POST', '/Flow/Save', d, function () {
            toastr.success(d.enabled ? 'روند ذخیره شد و از همین حالا کار می‌کند.' : 'روند ذخیره شد، ولی خاموش است.');
            state.draft = null;
            state.dirty = false;
            state.tab = 'list';
            select('list');
            load();
        }, fail);
    }

    /* ---------- history ---------- */
    function openHistory(flowId) {
        const box = byId('flFlow');
        box.replaceChildren(new Option('همهٔ روندها', ''));
        state.data.flows.forEach(function (f) { box.append(new Option(f.title, f.id)); });
        box.value = flowId ? String(flowId) : '';
        state.page = 0;
        loadRuns();
    }
    function loadRuns() {
        const seq = ++state.runSeq, runs = byId('flRuns'), q = { pageIndex: state.page, pageSize: PAGE };
        if (byId('flFlow').value) q.flowId = byId('flFlow').value;
        if (byId('flState').value) q.state = byId('flState').value;
        const search = P.latin(byId('flSearch').value).trim();
        if (search) q.search = search;
        byId('flPaging').hidden = true;
        runs.replaceChildren(el('p', 'st-empty', 'در حال دریافت تاریخچه…'));
        call('GET', '/Flow/History?' + new URLSearchParams(q), null, function (data) {
            if (seq !== state.runSeq) return;
            byId('flRunCount').textContent = fa(data.totalCount) + ' مورد';
            const pages = Math.max(1, Math.ceil(data.totalCount / PAGE));
            byId('flPaging').hidden = pages < 2;
            byId('flPageText').textContent = 'صفحهٔ ' + fa(state.page + 1) + ' از ' + fa(pages);
            byId('flPrev').disabled = state.page === 0;
            byId('flNext').disabled = state.page + 1 >= pages;
            runs.replaceChildren();
            if (!data.items.length) runs.append(el('p', 'st-empty', data.totalCount || q.flowId || q.state || q.search ? 'با این فیلتر چیزی پیدا نشد.' : 'هنوز هیچ روندی اجرا نشده است. اولین بار که اتفاقِ «وقتی» بیفتد، اینجا می‌آید.'));
            data.items.forEach(function (r) { runs.append(runCard(r)); });
        }, function (text) {
            if (seq !== state.runSeq) return;
            runs.replaceChildren(add(el('div', 'st-empty'), el('p', '', text), button('st-btn is-primary', 'تلاش دوباره', 'runs')));
        });
    }
    function runCard(r) {
        const box = el('article', 'st-flow-run'), s = STATE[r.state], about = el('p', 'st-flow-about');
        const who = [r.projectCode ? 'کد ' + fa(r.projectCode) : '', r.scheduleDate ? 'نوبت ' + fa(r.scheduleDate) : ''].filter(Boolean).join('، ');
        if (r.family) about.append(window.MahyaCustomerProfileLink.node(r.familyId, r.family), who || r.projectId ? '، ' : '');
        about.append(r.projectId ? P.link('st-link', who || 'پروژه', 'AddEditProject.aspx?id=' + encodeURIComponent(r.projectId)) : el('span', '', who));
        const results = el('ul');
        r.results.forEach(function (x) { results.append(add(el('li', x.done ? 'is-done' : 'is-failed'), icon(x.done ? 'check' : 'alert'), el('span', '', fa(x.text)))); });
        return add(box, add(el('div', 'st-flow-run-head'), el('h3', '', r.flowTitle), chip(s[0], s[1])), about, el('p', '', fa(r.reason)), results,
            el('small', '', moment(r.atUtc) + (r.by ? '، ' + r.by : '') + (r.undoneAtUtc ? '؛ برگشت: ' + moment(r.undoneAtUtc) : '')));
    }

    /* ---------- wiring ---------- */
    function select(tab) {
        state.tab = tab;
        byId('flTabs').querySelectorAll('[data-tab]').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === tab)); });
        history.replaceState(null, '', tab === 'history' ? '#history' : location.pathname + location.search);
    }
    byId('flTabs').addEventListener('click', function (event) {
        const b = event.target.closest('[data-tab]');
        if (!b || !state.data) return;
        select(b.dataset.tab);
        if (state.tab === 'history') openHistory();
        show(state.tab);
    });
    root.addEventListener('click', function (event) {
        const b = event.target.closest('[data-action]');
        if (!b || !state.data) return;
        const flow = state.data.flows.find(function (f) { return f.id === Number(b.dataset.id); });
        switch (b.dataset.action) {
            case 'edit': open(flow); break;
            case 'copy': open(Object.assign(copyOf(flow), { id: null, title: ('کپی ' + flow.title).slice(0, 100), enabled: false })); break;
            case 'sample': { const s = SAMPLES[Number(b.dataset.index)]; open(Object.assign({ title: s.title }, s.flow)); break; }
            case 'cancel': close(); break;
            case 'runs': loadRuns(); break;
            case 'history': select('history'); openHistory(flow.id); show('history'); break;
            case 'delete':
                ask('حذف روند «' + flow.title + '»', 'روند دیگر کاری نمی‌کند و پیامک‌هایی که از آن در صف مانده لغو می‌شود. آنچه تا امروز انجام داده و تاریخچه‌اش می‌ماند.', 'حذف روند', function () {
                    call('DELETE', '/Flow/Delete?id=' + encodeURIComponent(flow.id), null, function () { toastr.success('روند حذف شد.'); load(); }, function (text) { toastr.error(text); });
                }, true);
        }
    });
    byId('flNew').addEventListener('click', function () { open({}); });
    byId('flRetry').addEventListener('click', function () { load(); });
    byId('flEditor').addEventListener('submit', function (event) { event.preventDefault(); save(); });
    byId('flFilter').addEventListener('submit', function (event) { event.preventDefault(); state.page = 0; loadRuns(); });
    byId('flPrev').addEventListener('click', function () { state.page--; loadRuns(); });
    byId('flNext').addEventListener('click', function () { state.page++; loadRuns(); });
    w.addEventListener('beforeunload', function (event) { if (state.dirty) event.preventDefault(); });
    if (location.hash === '#history') select('history');
    load(function () {
        if (state.tab === 'history') openHistory();
        /* Flows.aspx?step=<id>: from the list of steps in BasicData.aspx. */
        const step = Number(new URLSearchParams(location.search).get('step'));
        if (step && lookups().steps.some(function (s) { return s.id === step && s.first; })) toastr.info('مرحلهٔ اول روندی را راه نمی‌اندازد؛ یکی از مرحله‌های بعد را انتخاب کنید.');
        if (step && lookups().steps.some(function (s) { return s.id === step && !s.first; })) {
            const mine = state.data.flows.filter(function (f) { return f.trigger === WHEN.STEP && f.stepId === step; });
            const target = mine.find(function (f) { return f.actions.some(function (a) { return a.kind === DO.CUSTOMER; }); });
            open(target || Object.assign({ title: 'پیامک مرحله «' + nameOf(lookups().steps, step) + '»' }, SAMPLES[3].flow, { stepId: step }));
            history.replaceState(null, '', location.pathname);
        }
    });
})(window);
