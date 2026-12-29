/* StaffPayRates.aspx: what the studio pays each role (administrator only). GET /StaffPay/Rates; every change is its own POST
   and starts on a date, so earlier work keeps its rate. Texts and the dialog are in staff-pay-common-v1.js.
   help-targets: spr-salary spr-work spr-exception spr-dialog */
(function (w) {
    'use strict';
    const root = document.getElementById('staffPayRatesApp'), P = w.StudioPay;
    if (!root || !P) return;
    const byId = function (id) { return document.getElementById(id); };
    const el = P.el, add = P.add, fa = P.fa, number = P.number;
    const query = new URLSearchParams(w.location.search);
    const state = { seq: 0, data: null, role: Number(query.get('role')) || null, open: new Set() };

    const titleOf = function (list, id) { const x = list.find(function (i) { return i.id === id; }); return x ? x.title : null; };
    const names = function () {
        const d = state.data;
        return {
            currency: d.currency,
            status: function (id) { return titleOf(d.statuses, id); },
            clip: function (id) { return titleOf(d.clipTypes, id) || 'نوع کلیپ غیرفعال'; }
        };
    };
    const role = function () { return state.data.roles.find(function (r) { return r.roleId === state.role; }); };
    const cardOf = function (work) { return role().cards.find(function (c) { return c.work === Number(work); }); };
    const personName = function (id) { const p = role().people.find(function (x) { return x.userId === id; }); return p ? p.name : 'شخص حذف‌شده'; };

    /* ---------- which version applies ---------- */
    function versions(card, userId, typeId) { return card.rules.filter(function (r) { return r.userId === userId && r.projectTypeId === typeId; }); }
    function current(list) { return list.filter(function (r) { return r.effectiveFrom <= state.data.today; }).pop() || null; }
    function coming(list) { return list.filter(function (r) { return r.effectiveFrom > state.data.today; }); }
    function currentSalary(person) { return person.salaries.filter(function (s) { return s.fromMonth <= state.data.today.slice(0, 7); }).pop() || null; }
    /* pays something, or is set to «no commission» on purpose */
    function isSet(r) { return r.hasSalary || r.cards.some(function (c) { return c.rules.length > 0; }); }

    function monthAfter(day) {
        const y = Number(day.slice(0, 4)), m = Number(day.slice(5, 7));
        return (m === 12 ? y + 1 : y) + '/' + String(m === 12 ? 1 : m + 1).padStart(2, '0');
    }
    const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
    const monthTitle = function (m) { return MONTHS[Number(m.slice(5, 7)) - 1] + ' ' + fa(m.slice(0, 4)); };

    /* ---------- page ---------- */
    function show(section) {
        byId('sprLoading').hidden = section !== 'loading';
        byId('sprError').hidden = section !== 'error';
        byId('sprSettings').hidden = byId('sprRoles').hidden = section !== 'data';
    }
    function load(quiet) {
        const seq = ++state.seq;
        if (!quiet) show('loading');
        const fail = function (text) {
            if (seq !== state.seq) return;
            byId('sprErrorText').textContent = text || 'نرخ‌ها دریافت نشد.';
            show('error');
        };
        ajaxGet('/StaffPay/Rates', function (res) {
            if (seq !== state.seq) return;
            if (!res || !res.success) { fail(res && res.message); return; }
            state.data = res.data;
            if (!role()) state.role = res.data.roles.length ? (res.data.roles.find(function (r) { return r.people.length; }) || res.data.roles[0]).roleId : null;
            if (!quiet) renderSettings();
            renderRoles();
            show('data');
        }, function (err) { fail(P.errorText(err)); });
    }

    function renderSettings() {
        const d = state.data, s = d.settings;
        byId('sprStart').value = fa(s ? s.startDate : d.today.slice(0, 7) + '/01');
        [['sprPhotoStep', d.photoSteps, s && s.photoDoneStepId], ['sprAlbumStep', d.albumSteps, s && s.albumDoneStepId], ['sprVideoStep', d.videoSteps, s && s.videoDoneStepId]].forEach(function (x) {
            const node = byId(x[0]);
            node.replaceChildren(new Option('فقط با پایان موفق پروژه', ''));
            x[1].forEach(function (i) { node.append(new Option('مرحلهٔ «' + i.title + '»', i.id)); });
            // The usual last step is offered the first time; nothing is stored until it is saved.
            node.value = s ? String(x[2] || '') : x[1].length ? String(x[1][x[1].length - 1].id) : '';
        });
        const chip = byId('sprSettingsChip');
        chip.textContent = s ? 'ذخیره شده' : 'هنوز ذخیره نشده';
        chip.className = 'st-chip ' + (s ? 'is-success' : 'is-warning');
    }

    function renderRoles() {
        const nav = byId('sprNav');
        nav.replaceChildren.apply(nav, state.data.roles.map(function (r) {
            const b = P.button('', null, 'role', { id: r.roleId });
            add(b, el('span', '', r.title), isSet(r) ? null : r.people.length ? P.chip('بدون نرخ', 'warning') : P.chip('بدون نفر', 'neutral'));
            if (r.roleId === state.role) b.setAttribute('aria-current', 'true');
            return b;
        }));
        renderRole();
    }

    function renderRole() {
        const host = byId('sprRole'), r = role();
        if (!r) { host.replaceChildren(el('p', 'st-empty', 'نقشی برای نمایش نیست.')); return; }
        const parts = [];
        if (!state.data.settings) parts.push(el('p', 'st-quick-note', 'اول بخش ۱ را ذخیره کنید؛ بعد می‌توانید نرخ نقش‌ها را وارد کنید.'));
        parts.push(add(el('h3', 'st-pay-role-title'), r.title));
        parts.push(salaryBlock(r));
        r.cards.forEach(function (c) { parts.push(workBlock(c)); });
        host.replaceChildren.apply(host, parts);
    }

    function salaryBlock(r) {
        const box = el('section', 'st-pay-block'), head = el('div', 'st-pay-block-head');
        box.setAttribute('data-help-target', 'spr-salary');
        const toggle = el('input');
        toggle.type = 'checkbox'; toggle.id = 'sprHasSalary'; toggle.checked = r.hasSalary; toggle.disabled = !state.data.settings;
        toggle.setAttribute('role', 'switch');
        const label = el('label', '', 'حقوق ثابت ماهانه');
        label.htmlFor = toggle.id;
        add(head, add(el('div'), add(el('h4'), label), el('p', '', 'مبلغی که هر ماه، جدا از تعداد کار، پرداخت می‌شود. برای هر نفر جدا وارد می‌شود.')), toggle);
        box.append(head);
        if (!r.hasSalary) return box;
        const list = el('ul', 'st-pay-list');
        r.people.forEach(function (p) {
            const now = currentSalary(p), next = p.salaries.filter(function (s) { return s.fromMonth > state.data.today.slice(0, 7); })[0];
            const text = add(el('div', 'st-pay-item-text'), el('strong', '', p.name));
            if (!p.active) text.append(P.chip('غیرفعال', 'neutral'));
            text.append(now ? el('span', '', number(now.amount) + ' ' + state.data.currency + ' در ماه، از ' + monthTitle(now.fromMonth)) : P.chip('مبلغ وارد نشده', 'warning'));
            if (next) text.append(el('span', 'st-pay-hint', 'از ' + monthTitle(next.fromMonth) + ': ' + number(next.amount) + ' ' + state.data.currency));
            const actions = el('div', 'st-row-actions');
            if (p.active) actions.append(P.button('st-btn is-small' + (now ? '' : ' is-primary'), now ? 'تغییر' : 'وارد کردن مبلغ', 'salary', { user: p.userId }));
            if (p.salaries.length) actions.append(historyButton('s' + p.userId));
            const li = add(el('li'), text, actions);
            if (state.open.has('s' + p.userId)) li.append(historyList(p.salaries.map(function (s) {
                return { text: 'از ' + monthTitle(s.fromMonth) + ': ' + (s.amount ? number(s.amount) + ' ' + state.data.currency : 'پایان حقوق ثابت'), action: 'remove-salary', id: s.id };
            })));
            list.append(li);
        });
        box.append(r.people.length ? list : el('p', 'st-pay-hint', 'هنوز کسی این نقش را ندارد. از صفحهٔ «پرسنل» نقش را به افراد بدهید.'));
        return box;
    }

    function historyButton(key) {
        const b = P.button('st-btn is-small st-expander', 'سوابق', 'history', { key: key });
        b.setAttribute('aria-expanded', state.open.has(key));
        return b;
    }
    function historyList(rows) {
        const list = el('ol', 'st-pay-history');
        rows.slice().reverse().forEach(function (x) {
            add(list, add(el('li'), add(el('div'), el('span', '', x.text), x.note ? el('small', 'st-pay-hint', x.note) : null), P.button('st-link', 'حذف', x.action, { id: x.id, text: x.text })));
        });
        return list;
    }

    function ruleLines(rule, work) {
        const d = P.describe(rule, work, names()), box = el('div', 'st-pay-rule');
        box.append(el('strong', '', d.main));
        d.details.forEach(function (t) { box.append(el('span', '', t)); });
        return box;
    }
    function ruleRow(card, userId, typeId) {
        const list = versions(card, userId, typeId), now = current(list), key = [card.work, userId, typeId].join('-');
        const general = userId == null && typeId == null;
        const li = el('li'), text = el('div', 'st-pay-item-text');
        if (!general) text.append(el('strong', '', [userId != null ? personName(userId) : null, typeId != null ? titleOf(state.data.projectTypes, typeId) || 'نوع پروژهٔ غیرفعال' : null].filter(Boolean).join('، پروژهٔ ')));
        if (now) add(text, ruleLines(now, card.work), el('span', 'st-pay-hint', 'از ' + fa(now.effectiveFrom)));
        else if (!list.length) text.append(P.chip('نرخ مشخص نشده', 'warning'));
        coming(list).forEach(function (r) { text.append(el('span', 'st-pay-hint', 'از ' + fa(r.effectiveFrom) + ': ' + P.describe(r, card.work, names()).main)); });
        const actions = el('div', 'st-row-actions'), data = { work: card.work, user: userId == null ? '' : userId, type: typeId == null ? '' : typeId };
        const edit = P.button('st-btn is-small' + (list.length ? '' : ' is-primary'), list.length ? 'تغییر' : 'تعیین نرخ', 'rule', data);
        edit.disabled = !state.data.settings;
        actions.append(edit);
        if (!general) actions.append(P.button('st-btn is-small', 'پایان استثنا', 'end', data));
        if (list.length) actions.append(historyButton(key));
        add(li, text, actions);
        if (state.open.has(key)) li.append(historyList(list.map(function (r) {
            return { text: 'از ' + fa(r.effectiveFrom) + ': ' + P.describe(r, card.work, names()).main, note: 'ثبت: ' + (r.savedBy || 'شخص حذف‌شده') + '، ' + fa(r.savedOn), action: 'remove-rule', id: r.id };
        })));
        return li;
    }
    function workBlock(card) {
        const box = el('section', 'st-pay-block'), head = el('div', 'st-pay-block-head');
        box.setAttribute('data-help-target', 'spr-work');
        head.append(add(el('div'), el('h4', '', 'کارمزد: ' + P.WORK_TITLE[card.work]), el('p', '', 'نرخ عمومی برای همهٔ افراد این نقش است؛ استثنا برای یک نفر یا یک نوع پروژه.')));
        const list = el('ul', 'st-pay-list');
        list.append(ruleRow(card, null, null));
        const seen = new Set();
        const ended = [];
        card.rules.forEach(function (r) {
            const key = r.userId + '-' + r.projectTypeId;
            if ((r.userId == null && r.projectTypeId == null) || seen.has(key)) return;
            seen.add(key);
            const all = versions(card, r.userId, r.projectTypeId), last = all[all.length - 1];
            if (last.method === P.METHOD.SAME && last.effectiveFrom <= state.data.today) ended.push([r.userId, r.projectTypeId]);
            else list.append(ruleRow(card, r.userId, r.projectTypeId));
        });
        box.append(head, list);
        const foot = el('div', 'st-pay-block-foot');
        const more = P.button('st-btn is-small is-soft', 'افزودن استثنا', 'exception', { work: card.work });
        more.disabled = !state.data.settings || !versions(card, null, null).length;
        if (more.disabled && state.data.settings) more.title = 'اول نرخ عمومی را وارد کنید';
        more.setAttribute('data-help-target', 'spr-exception');
        foot.append(more);
        if (ended.length) {
            const key = 'ended' + card.work, b = P.button('st-btn is-small st-expander', 'استثناهای تمام‌شده (' + number(ended.length) + ')', 'history', { key: key });
            b.setAttribute('aria-expanded', state.open.has(key));
            foot.append(b);
            if (state.open.has(key)) ended.forEach(function (x) { list.append(ruleRow(card, x[0], x[1])); });
        }
        box.append(foot);
        return box;
    }

    /* ---------- dialogs ---------- */
    /* «from when»: the usual days as choices, any other day typed. */
    function fromField(first) {
        const d = state.data, start = d.settings.startDate, month = d.today.slice(0, 7) + '/01', next = monthAfter(d.today) + '/01';
        const options = [];
        if (d.today >= start) {
            options.push({ id: d.today, title: 'از امروز، ' + fa(d.today) });
            if (month >= start && month !== start) options.push({ id: month, title: 'از اول این ماه، ' + fa(month) });
        }
        // While the studio is still setting up, a new rate belongs to the whole trial.
        if (first) options[d.today.slice(0, 7) <= start.slice(0, 7) || first === 'only' ? 'unshift' : 'push']({ id: start, title: 'از شروع محاسبه، ' + fa(start) });
        options.push({ id: next, title: 'از اول ماه بعد، ' + fa(next) }, { id: '', title: 'تاریخ دیگر…' });
        const choice = P.select(options.filter(function (o, i) { return options.findIndex(function (x) { return x.id === o.id; }) === i; }));
        const other = el('input', 'form-control');
        other.type = 'text'; other.dir = 'ltr'; other.placeholder = '۱۴۰۵/۱۰/۰۱'; other.setAttribute('aria-label', 'تاریخ شروع نرخ');
        const box = P.field('از چه تاریخی؟', choice, first ? null : 'کارهای قبل از این تاریخ با نرخ قبلی حساب می‌شوند.');
        const otherBox = el('div', 'st-field');
        otherBox.append(other); otherBox.hidden = true;
        choice.addEventListener('change', function () { otherBox.hidden = choice.value !== ''; if (!otherBox.hidden) other.focus(); });
        return {
            nodes: [box, otherBox],
            value: function () {
                const v = choice.value || P.latin(other.value).trim();
                if (!/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(v)) throw 'تاریخ را مثل ۱۴۰۵/۱۰/۰۱ وارد کنید.';
                return v;
            }
        };
    }

    function ruleDialog(card, userId, typeId, exception) {
        const d = state.data, r = role(), list = versions(card, userId, typeId);
        const old = exception ? null : list[list.length - 1];
        const base = old && old.method !== P.METHOD.SAME ? old : (current(versions(card, null, null)) || { method: P.METHOD.UNIT, unit: card.units[0], rate: 0, percentBase: 1, earnWhen: 1, tiers: [], clipAmounts: [], projectStatusId: null });
        const special = exception || userId != null || typeId != null;
        const body = [];

        let who, type;
        if (exception) {
            who = P.select([{ id: '', title: 'همهٔ افراد نقش' }].concat(r.people.filter(function (p) { return p.active; }).map(function (p) { return { id: p.userId, title: p.name }; })));
            type = P.select([{ id: '', title: 'همهٔ نوع‌ها' }].concat(d.projectTypes));
            body.push(add(el('div', 'st-pay-two'), P.field('برای چه کسی؟', who), P.field('برای کدام نوع پروژه؟', type)));
        }
        const typeChosen = function () { return exception ? type.value !== '' : typeId != null; };

        const method = P.select([{ id: P.METHOD.UNIT, title: 'مبلغ برای هر کار' }, { id: P.METHOD.PERCENT, title: 'درصد از پرداخت مشتری' }, { id: P.METHOD.NONE, title: 'کارمزد ندارد' }]
            .concat(special && !exception ? [{ id: P.METHOD.SAME, title: 'مثل نرخ عمومی (پایان استثنا)' }] : []), base.method);
        body.push(P.field('روش کارمزد', method));

        /* per unit */
        const unit = P.select(card.units.map(function (u) { return { id: u, title: 'هر ' + P.unitName(card.work, u) }; }), card.units.includes(base.unit) ? base.unit : card.units[0]);
        const rate = P.numberInput(base.method === P.METHOD.UNIT ? base.rate : null);
        const unitBox = add(el('div', 'st-pay-two'), card.units.length > 1 ? P.field('واحد کار', unit) : null, P.field('مبلغ هر واحد (' + d.currency + ')', rate));
        const earns = [P.EARN.DONE, P.EARN.STATUS, P.EARN.PAID].concat(card.work === P.WORK.APPOINTMENT ? [P.EARN.DEPOSIT] : []);
        const earn = P.select(earns.map(function (e) { return { id: e, title: P.earnTitle(e, card.work) }; }), base.earnWhen);
        const status = P.select(d.statuses, base.projectStatusId);
        const statusBox = P.field('کدام وضعیت؟', status);
        const earnBox = add(el('div', 'st-pay-group'), P.field('چه زمانی قطعی شود؟', earn, 'تا آن زمان، مبلغ در «در راه» دیده می‌شود.'), statusBox);

        /* percent */
        const percent = P.numberInput(base.method === P.METHOD.PERCENT ? base.rate : null);
        const percentBase = P.select([1, 2, 3, 4].map(function (b) { return { id: b, title: P.BASE_TITLE[b] }; }), base.percentBase);
        const percentBox = add(el('div', 'st-pay-group'), add(el('div', 'st-pay-two'), P.field('درصد', percent), P.field('از چه مبلغی؟', percentBase)),
            el('p', 'st-pay-hint', 'درصد با هر پرداخت مشتری قطعی می‌شود، نه با صدور فاکتور. اگر چند نفر با همین نقش در پروژه باشند، درصد به تساوی بین آن‌ها تقسیم می‌شود.'));

        /* tiers */
        const tiers = el('details', 'st-pay-more'), tierRows = el('div', 'st-pay-group');
        const addTier = P.button('st-btn is-small is-soft', 'افزودن پله');
        function tierRow(t) {
            const row = el('div', 'st-pay-tier'), above = P.numberInput(t && t.above), tr = P.numberInput(t && t.rate);
            const remove = P.button('st-link', 'حذف پله');
            add(row, P.field('بیشتر از', above), P.field('نرخ', tr), remove);
            remove.addEventListener('click', function () { row.remove(); sync(); });
            row.read = function () { return { above: P.parse(above.value), rate: P.parse(tr.value) }; };
            tierRows.append(row);
        }
        const tierHint = el('p', 'st-pay-hint');
        add(tiers, el('summary', '', 'نرخ پله‌ای (اختیاری)'), tierHint, tierRows, addTier);
        if (old && old.tiers.length) { old.tiers.forEach(tierRow); tiers.open = true; }
        addTier.addEventListener('click', function () { tierRow(); sync(); });

        /* clip types */
        const clips = el('details', 'st-pay-more'), clipInputs = [];
        if (card.work === P.WORK.VIDEO && d.clipTypes.length) {
            const oldClips = old ? old.clipAmounts : [];
            add(clips, el('summary', '', 'مبلغ ثابت برای بعضی کلیپ‌ها (اختیاری)'), el('p', 'st-pay-hint', 'اگر برای نوعی از کلیپ مبلغ بنویسید، همان مبلغ برای کل فیلم حساب می‌شود و مدت آن لازم نیست.'));
            d.clipTypes.forEach(function (c) {
                const have = oldClips.find(function (x) { return x.clipTypeId === c.id; }), input = P.numberInput(have && have.amount);
                clipInputs.push({ id: c.id, title: c.title, input: input });
                clips.append(P.field(c.title, input));
            });
            clips.open = oldClips.length > 0;
        }

        const example = el('p', 'st-quick-note st-pay-example');
        example.setAttribute('role', 'status');
        const from = fromField(exception ? true : !list.length && 'only');
        body.push(unitBox, percentBox, earnBox, tiers, clips);
        from.nodes.forEach(function (n) { body.push(n); });
        body.push(example);

        const readTiers = function () { return typeChosen() ? [] : Array.from(tierRows.children).map(function (x) { return x.read(); }); };
        function sync() {
            const m = Number(method.value), byUnit = m === P.METHOD.UNIT, byPercent = m === P.METHOD.PERCENT;
            unitBox.hidden = earnBox.hidden = !byUnit;
            percentBox.hidden = !byPercent;
            statusBox.hidden = Number(earn.value) !== P.EARN.STATUS;
            tiers.hidden = !(byUnit || byPercent) || typeChosen();
            clips.hidden = !byUnit || !clipInputs.length;
            addTier.hidden = tierRows.children.length >= 3;
            tierHint.textContent = byPercent
                ? 'هر چه سهم یک نفر از فروش ماه بیشتر شود، درصد بخش اضافه تغییر می‌کند. مرزها به ' + d.currency + ' و نرخ به درصد است.'
                : 'هر چه تعداد کار یک نفر در ماه بیشتر شود، نرخ کارهای اضافه تغییر می‌کند. هر نرخ فقط برای بخش خودش است، نه همهٔ کارها.';
            preview(m);
        }
        function preview(m) {
            const main = P.parse((m === P.METHOD.PERCENT ? percent : rate).value), t = readTiers();
            const usable = (m === P.METHOD.UNIT || m === P.METHOD.PERCENT) && main > 0 && t.every(function (x, i) { return x.above > (i ? t[i - 1].above : 0) && x.rate > 0; });
            example.hidden = !usable;
            if (!usable) return;
            const top = t.length ? t[t.length - 1].above : 0, u = Number(unit.value);
            const quantity = m === P.METHOD.PERCENT ? (top ? top * 1.5 : 10000000 * (d.currency === 'ریال' ? 10 : 1)) : top ? Math.ceil(top * 1.5) : u === P.UNIT.JOB ? 5 : 40;
            const parts = P.split(main, t, quantity);
            const sum = parts.reduce(function (s, x) { return s + x.quantity * x.rate / (m === P.METHOD.PERCENT ? 100 : 1); }, 0);
            example.textContent = 'مثال: ' + (m === P.METHOD.PERCENT ? 'سهم یک نفر از فروش پرداخت‌شدهٔ ماه ' + number(quantity) + ' ' + d.currency : number(quantity) + ' ' + P.unitName(card.work, u) + ' در ماه') + ' می‌شود '
                + parts.map(function (x) { return number(x.quantity) + ' × ' + number(x.rate) + (m === P.METHOD.PERCENT ? '٪' : ''); }).join(' + ') + ' = ' + number(Math.floor(sum)) + ' ' + d.currency + '.';
        }

        const dialog = P.dialog(root, {
            title: (exception ? 'استثنای ' : 'نرخ ') + P.WORK_TITLE[card.work] + '، ' + r.title,
            intro: exception ? 'دست‌کم شخص یا نوع پروژه را انتخاب کنید. اگر برای یک کار چند استثنا باشد، «شخص + نوع پروژه» اول است، بعد «شخص» و بعد «نوع پروژه».'
                : special ? [userId != null ? personName(userId) : null, typeId != null ? titleOf(d.projectTypes, typeId) : null].filter(Boolean).join('، ') : null,
            help: 'spr-dialog', body: body, submitText: 'ذخیرهٔ نرخ', doneText: 'نرخ ذخیره شد', done: function () { load(true); },
            submit: function () {
                const m = Number(method.value), user = exception ? Number(who.value) || null : userId, project = exception ? Number(type.value) || null : typeId;
                if (exception && !user && !project) throw 'شخص یا نوع پروژه را انتخاب کنید.';
                if (exception) {
                    const same = versions(card, user, project), last = same[same.length - 1];
                    if (last && last.method !== P.METHOD.SAME) throw 'این استثنا از قبل هست؛ آن را در فهرست با «تغییر» ویرایش کنید.';
                }
                const data = { roleId: r.roleId, work: card.work, userId: user, projectTypeId: project, effectiveFrom: from.value(), method: m, tiers: [], clipAmounts: [] };
                if (m === P.METHOD.UNIT || m === P.METHOD.PERCENT) {
                    data.rate = P.parse((m === P.METHOD.UNIT ? rate : percent).value);
                    if (!(data.rate > 0)) throw m === P.METHOD.UNIT ? 'مبلغ هر واحد را وارد کنید.' : 'درصد را وارد کنید.';
                    data.tiers = readTiers();
                    if (data.tiers.some(function (t) { return !(t.above > 0) || !(t.rate > 0); })) throw 'مرز و نرخ همهٔ پله‌ها را وارد کنید یا پلهٔ اضافه را حذف کنید.';
                }
                if (m === P.METHOD.UNIT) {
                    data.unit = Number(unit.value);
                    data.earnWhen = Number(earn.value);
                    data.projectStatusId = data.earnWhen === P.EARN.STATUS ? Number(status.value) || null : null;
                    clipInputs.forEach(function (c) {
                        if (!c.input.value.trim()) return;
                        const amount = P.parse(c.input.value);
                        if (!(amount > 0)) throw 'مبلغ «' + c.title + '» درست نیست.';
                        data.clipAmounts.push({ clipTypeId: c.id, amount: amount });
                    });
                }
                if (m === P.METHOD.PERCENT) data.percentBase = Number(percentBase.value);
                return { url: '/StaffPay/SaveRule', data: data };
            }
        });
        dialog.addEventListener('input', sync);
        dialog.addEventListener('change', sync);
        sync();
    }

    function endDialog(card, userId, typeId) {
        const from = fromField(false);
        P.dialog(root, {
            title: 'پایان استثنا', intro: 'از تاریخ انتخابی، نرخ عمومی اعمال می‌شود. کارهای قبل از آن با نرخ استثنا می‌مانند.', body: from.nodes,
            submitText: 'پایان استثنا', doneText: 'استثنا تمام شد', done: function () { load(true); },
            submit: function () { return { url: '/StaffPay/SaveRule', data: { roleId: state.role, work: card.work, userId: userId, projectTypeId: typeId, effectiveFrom: from.value(), method: P.METHOD.SAME } }; }
        });
    }

    function salaryDialog(person) {
        const d = state.data, now = currentSalary(person), start = d.settings.startDate.slice(0, 7), months = [];
        for (let m = start, last = monthAfter(d.today > d.settings.startDate ? d.today : d.settings.startDate); m <= last; m = monthAfter(m)) months.push({ id: m, title: monthTitle(m) });
        const amount = P.numberInput(now && now.amount), month = P.select(months, now ? d.today.slice(0, 7) : start);
        P.dialog(root, {
            title: 'حقوق ثابت ' + person.name, help: 'spr-salary-dialog',
            body: [P.field('مبلغ ماهانه (' + d.currency + ')', amount, 'برای پایان حقوق ثابت، صفر بنویسید.'), P.field('از کدام ماه؟', month, 'ماه‌های قبل تغییر نمی‌کنند.')],
            submitText: 'ذخیرهٔ حقوق', doneText: 'حقوق ذخیره شد', done: function () { load(true); },
            submit: function () {
                const value = P.parse(amount.value);
                if (value == null) throw 'مبلغ را وارد کنید.';
                return { url: '/StaffPay/SaveSalary', data: { roleId: state.role, userId: person.userId, fromMonth: month.value, amount: value } };
            }
        });
    }

    function removeDialog(url, id, text) {
        P.dialog(root, {
            title: 'حذف از سوابق', intro: '«' + text + '» از محاسبه کنار می‌رود، انگار ثبت نشده بود. این کار برای اصلاح ثبت اشتباه است؛ برای تغییر نرخ از «تغییر» استفاده کنید.',
            body: [], submitText: 'حذف', doneText: 'حذف شد', done: function () { load(true); }, submit: function () { return { url: url, data: { id: Number(id) } }; }
        });
    }

    /* ---------- events ---------- */
    const idOf = function (v) { return v === '' || v == null ? null : Number(v); };
    root.addEventListener('click', function (event) {
        const b = event.target.closest('[data-action]');
        if (!b || b.disabled) return;
        const s = b.dataset;
        switch (s.action) {
            case 'role': state.role = Number(s.id); renderRoles(); break;
            case 'history': if (!state.open.delete(s.key)) state.open.add(s.key); renderRole(); { const again = root.querySelector('[data-action="history"][data-key="' + s.key + '"]'); if (again) again.focus(); } break;
            case 'rule': ruleDialog(cardOf(s.work), idOf(s.user), idOf(s.type), false); break;
            case 'exception': ruleDialog(cardOf(s.work), null, null, true); break;
            case 'end': endDialog(cardOf(s.work), idOf(s.user), idOf(s.type)); break;
            case 'salary': salaryDialog(role().people.find(function (p) { return p.userId === Number(s.user); })); break;
            case 'remove-rule': removeDialog('/StaffPay/RemoveRule', s.id, s.text); break;
            case 'remove-salary': removeDialog('/StaffPay/RemoveSalary', s.id, s.text); break;
        }
    });
    root.addEventListener('change', function (event) {
        if (event.target.id !== 'sprHasSalary') return;
        const box = event.target;
        box.disabled = true;
        P.post('/StaffPay/SetSalaryRole', { roleId: state.role, hasSalary: box.checked }, function () { load(true); },
            function (text) { box.disabled = false; box.checked = !box.checked; toastr.error(text); });
    });
    byId('sprSaveSettings').addEventListener('click', function () {
        const b = this, step = function (id) { return Number(byId(id).value) || null; };
        const start = P.latin(byId('sprStart').value).trim();
        if (!/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(start)) { toastr.warning('تاریخ شروع را انتخاب کنید.'); byId('sprStart').focus(); return; }
        b.disabled = true;
        P.post('/StaffPay/SaveSettings', { startDate: start, photoDoneStepId: step('sprPhotoStep'), albumDoneStepId: step('sprAlbumStep'), videoDoneStepId: step('sprVideoStep') },
            function () { b.disabled = false; toastr.success('ذخیره شد'); load(); }, function (text) { b.disabled = false; toastr.error(text); });
    });
    byId('sprRetry').addEventListener('click', function () { load(); });

    function start() {
        if (w.jQuery && w.jQuery.fn.persianDatepicker) w.jQuery('#sprStart').persianDatepicker({ format: 'YYYY/MM/DD', initialValue: false, autoClose: true, calendar: { persian: { locale: 'fa' } } });
        load();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window);
