/* The times (تایم) of a project on the preparation boards (photo / album / video): the summary on the card, and a panel
 * with one block per time and its own «انجام شد». The board pages call ProcessTimes.use(kind) once.
 * The API returns only what the user may see: the office gets every time, a designer or editor their own and the unassigned. */
(function (window, document) {
    'use strict';

    const KINDS = {
        photo: { times: 'GetDesignerTimes', done: 'SetDesignerWorkDone', worker: 'طراح', item: 'عکس' },
        album: { times: 'GetAlbumTimes', done: 'SetAlbumWorkDone', worker: 'طراح آلبوم', item: 'آلبوم' },
        video: { times: 'GetEditorTimes', done: 'SetEditorWorkDone', worker: 'تدوینگر', item: 'فیلم' }
    };
    let kind = null;
    let serial = 0;

    const fa = value => convertEnglishToPersianNumbers(value);
    const filled = value => value !== null && value !== undefined && String(value).trim() !== '';

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }
    function button(className, text, action, data) {
        const node = el('button', className, text);
        node.type = 'button';
        node.dataset.ptAction = action;
        Object.keys(data || {}).forEach(key => { node.dataset[key] = data[key]; });
        return node;
    }

    // ---- what a card says about its times ----
    function today() {
        const parts = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', { timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit' })
            .formatToParts(new Date()).reduce((o, x) => { o[x.type] = x.value; return o; }, {});
        return parts.year + '/' + parts.month + '/' + parts.day;
    }
    /* A project in the last step is finished, whether or not its times were marked. A board of one step has no end. */
    function isLastStep(stepId) {
        const steps = typeof statuses !== 'undefined' && Array.isArray(statuses) ? statuses : [];
        return steps.length > 1 && String(steps.reduce((a, b) => (Number(b.sort) > Number(a.sort) ? b : a)).key) === String(stepId);
    }
    const isPast = day => filled(day) && String(day).trim() < today();
    const isOverdue = item => isPast(item.deliveryDate) && !isLastStep(item.statusId);

    function summary(item) {
        const box = el('div', 'pt-summary');
        const total = Number(item.timeCount) || 0, done = Number(item.doneTimeCount) || 0;
        if (!total) { box.hidden = true; return box; }
        box.append(el('b', '', fa(total) + ' تایم'));
        const state = done === total ? (total === 1 ? 'انجام شد' : 'همه انجام شد') : done ? fa(done) + ' انجام شد' : 'انجام نشده';
        box.append(el('span', 'st-chip ' + (done === total ? 'is-success' : done ? '' : 'is-neutral'), state));
        return box;
    }

    /* Fills the parts of a card that follow its times; the board's createCard marks them with data-pt. */
    function paint(card, item) {
        const due = card.querySelector('[data-pt="due"]');
        const allDone = item.timeCount > 0 && item.doneTimeCount >= item.timeCount;
        if (due) due.textContent = filled(item.deliveryDate) ? fa(item.deliveryDate) : allDone ? 'انجام شده' : 'ثبت نشده';
        const tag = card.querySelector('[data-pt="tag"]');
        if (tag) {
            const late = isOverdue(item);
            tag.classList.toggle('overdue', late);
            tag.classList.toggle('urgent', !late && !!item.urgent);
            tag.textContent = late ? 'تحویل گذشته' : item.urgent ? 'فوری' : tag.dataset.label;
        }
        card.querySelector('.pt-summary')?.replaceWith(summary(item));
        return ProjectReturns.paint(card, item);
    }

    const itemOf = projectId => Object.values(kanbanData).flat().find(x => String(x.id) === String(projectId));

    /* The card's own numbers from the times just read, so a mark is seen on the card without loading the board again. */
    function refreshCard(card, projectId, data) {
        const item = itemOf(projectId);
        if (!item) return;
        const open = data.times.flatMap(x => x.works).filter(x => !x.done && filled(x.deliveryDate)).map(x => x.deliveryDate.trim()).sort();
        item.timeCount = data.times.length;
        item.doneTimeCount = data.times.filter(x => x.works.every(w => w.done)).length;
        item.deliveryDate = open[0] || null;
        paint(card, item);
    }

    // ---- the panel ----
    function field(list, label, value, unit) {
        if (!filled(value)) return;
        const row = el('div', 'pt-field');
        row.append(el('dt', '', label), el('dd', '', fa(value) + (unit ? ' ' + unit : '')));
        list.append(row);
    }

    function webLink(value) {
        try {
            const url = new URL(String(value).trim());
            return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
        } catch (_) { return null; }
    }

    function workBlock(work, stepIsLast, titled) {
        const box = el('div', 'pt-work' + (work.done ? ' is-done' : ''));
        if (titled) box.append(el('b', 'pt-work-title', titled));

        const list = el('dl', 'pt-fields');
        field(list, KINDS[kind].worker, filled(work.workerName) ? work.workerName : 'تعیین نشده');
        field(list, 'تاریخ تحویل', filled(work.deliveryDate) ? work.deliveryDate : 'ثبت نشده');
        if (work.overdue && !stepIsLast) list.lastChild.classList.add('is-late');
        field(list, 'عکس انتخابی', work.selectCount);
        field(list, 'تعداد تم', work.themeCount);
        field(list, 'تعداد شات', work.shotCount);
        field(list, 'نوع کلیپ', work.clipType);
        field(list, 'مدت فیلم‌برداری', work.videoDuration, 'دقیقه');
        field(list, 'مدت فیلم نهایی', work.videoLength, 'دقیقه');
        field(list, 'سایز آلبوم', work.albumSize);
        field(list, 'نوع آلبوم', work.albumType);
        field(list, 'تعداد برگ', work.pageCount);
        field(list, 'برگ اضافی', work.extraPageCount);
        box.append(list);

        if (filled(work.description)) box.append(el('p', 'pt-note', work.description));
        if (kind === 'photo') {
            const codes = (work.codes || []).filter(filled);
            if (codes.length) {
                box.append(el('span', 'pt-label', 'کد عکس‌ها (' + fa(codes.length) + ')'));
                const chips = el('div', 'pt-codes');
                codes.forEach(code => chips.append(el('span', 'pt-code', code)));
                box.append(chips);
            } else box.append(el('span', 'pt-label', 'کد عکسی ثبت نشده است.'));
        }
        const link = webLink(work.sheetUrl);
        if (link) {
            const a = el('a', 'pt-sheet', 'دیدن شیت عکس‌ها');
            a.href = link; a.target = '_blank'; a.rel = 'noopener noreferrer';
            box.append(a);
        }

        const foot = el('div', 'pt-foot');
        if (work.done) {
            foot.append(el('span', 'pt-done', 'انجام شد' + (filled(work.doneOn) ? ': ' + fa(work.doneOn) : '') + (filled(work.doneBy) ? '، ' + work.doneBy : '')),
                button('st-link', 'برگرداندن', 'undo', { ids: work.id }));
        } else foot.append(button('st-btn is-soft is-small pt-mark', 'انجام شد', 'done', { ids: work.id }));
        box.append(foot);
        return box;
    }

    function timeBlock(time, index, stepIsLast) {
        const done = time.works.every(x => x.done), late = !stepIsLast && time.works.some(x => x.overdue);
        const box = el('section', 'pt-time' + (done ? ' is-done' : ''));
        const head = el('div', 'pt-time-head');
        head.append(el('b', '', 'تایم ' + fa(index + 1)));
        head.append(el('span', 'st-chip ' + (done ? 'is-success' : late ? 'is-danger' : 'is-neutral'), done ? 'انجام شد' : late ? 'تحویل گذشته' : 'انجام نشده'));
        box.append(head);

        const when = [filled(time.date) ? time.date : 'بدون تاریخ', filled(time.time) ? 'ساعت ' + time.time : '', time.duration ? time.duration + ' دقیقه' : ''].filter(Boolean).join('، ');
        box.append(el('div', 'pt-when', fa(when)));
        const where = [time.location, time.hall].filter(filled).join('، ');
        if (where) box.append(el('div', 'pt-when', where));

        const many = time.works.length > 1;
        time.works.forEach((work, i) => box.append(workBlock(work, stepIsLast, filled(work.title) ? work.title : many ? KINDS[kind].item + ' ' + fa(i + 1) : '')));
        const open = time.works.filter(x => !x.done);
        if (many && open.length > 1) box.append(button('st-btn is-soft is-small pt-mark', 'همهٔ کارهای این تایم انجام شد', 'done', { ids: open.map(x => x.id).join(',') }));
        return box;
    }

    function show(panel, projectId, data) {
        const item = itemOf(projectId), last = !!item && isLastStep(item.statusId);
        panel.replaceChildren();
        const error = el('p', 'pt-error');
        error.hidden = true; error.setAttribute('role', 'alert');
        panel.append(error);
        if (!data.times.length) {
            panel.append(el('p', 'pt-hint', data.otherTimes ? 'کارهای این پروژه به همکار دیگری سپرده شده است.' : 'برای این پروژه ' + KINDS[kind].item + 'ی ثبت نشده است.'));
            return;
        }
        data.times.forEach((time, i) => panel.append(timeBlock(time, i, last)));
        if (data.otherTimes) panel.append(el('p', 'pt-hint', fa(data.otherTimes) + ' تایم دیگر این پروژه به همکار دیگری سپرده شده است.'));
        else if (!last && data.times.every(x => x.works.every(w => w.done)))
            panel.append(el('p', 'pt-hint is-success', 'کار همهٔ تایم‌ها انجام شد. حالا می‌توانید کارت را به مرحلهٔ بعد ببرید.'));
    }

    function fail(panel, message) {
        panel.replaceChildren(el('p', 'pt-error', message || 'دریافت اطلاعات تایم‌ها ناموفق بود.'), button('st-btn is-soft is-small', 'تلاش دوباره', 'retry'));
    }

    function read(card, panel, projectId) {
        const mine = String(++serial);
        panel.dataset.serial = mine;
        const current = () => panel.dataset.serial === mine && panel.isConnected;
        ajaxGet('/ProjectWorker/' + KINDS[kind].times + '?ProjectId=' + encodeURIComponent(projectId), res => {
            if (!current()) return;
            if (!res || !res.success || !res.data) { fail(panel, res && res.message); return; }
            show(panel, projectId, res.data);
            refreshCard(card, projectId, res.data);
        }, () => { if (current()) fail(panel); })?.catch?.(() => { /* reported by ajaxAuthCall and fail() */ });
    }

    function save(source, panel, projectId, done) {
        const buttons = [...panel.querySelectorAll('[data-pt-action]')];
        const error = panel.querySelector('.pt-error');
        const failed = message => {
            buttons.forEach(x => { x.disabled = false; });
            source.textContent = text;
            if (error) { error.textContent = message || 'ثبت ناموفق بود. دوباره تلاش کنید.'; error.hidden = false; error.scrollIntoView({ block: 'nearest' }); }
        };
        const text = source.textContent;
        buttons.forEach(x => { x.disabled = true; });
        source.textContent = 'در حال ثبت…';
        if (error) error.hidden = true;
        ajaxAuthCall('PATCH', '/ProjectWorker/' + KINDS[kind].done, { projectId: Number(projectId), workIds: source.dataset.ids.split(',').map(Number), done: done }, res => {
            if (!res || !res.success) { failed(res && res.message); return; }
            const card = panel.closest('.project-card');
            if (card) read(card, panel, projectId);
        }, () => failed())?.catch?.(() => { /* reported by ajaxAuthCall and failed() */ });
    }

    function undo(source, panel, projectId) {
        window.Swal.fire({
            text: 'علامت «انجام شد» برداشته شود؟ تاریخ انجام این کار پاک می‌شود و حقوق آن تا علامت بعدی حساب نمی‌شود.', type: 'warning',
            showCancelButton: true, focusCancel: true, confirmButtonText: 'بله، برداشته شود', cancelButtonText: 'انصراف'
        }).then(result => { if (result.value) save(source, panel, projectId, false); });
    }

    function toggle(opener) {
        const card = opener.closest('.project-card'), panel = card.querySelector('.pt-panel');
        panel.hidden = !panel.hidden;
        opener.setAttribute('aria-expanded', String(!panel.hidden));
        if (panel.hidden) return;
        panel.replaceChildren(el('p', 'pt-hint', 'در حال دریافت اطلاعات تایم‌ها…'));
        read(card, panel, card.dataset.id);
    }

    document.addEventListener('click', event => {
        const source = event.target.closest?.('[data-pt-action]');
        if (!source || !kind || source.disabled) return;
        const card = source.closest('.project-card'), panel = card?.querySelector('.pt-panel');
        if (!panel) return;
        event.stopPropagation();
        const id = card.dataset.id;
        switch (source.dataset.ptAction) {
            case 'toggle': toggle(source); break;
            case 'retry': panel.replaceChildren(el('p', 'pt-hint', 'در حال دریافت اطلاعات تایم‌ها…')); read(card, panel, id); break;
            case 'done': save(source, panel, id, true); break;
            case 'undo': undo(source, panel, id); break;
        }
    });

    window.ProcessTimes = { use: name => { kind = name; }, paint: paint, isOverdue: isOverdue };
})(window, document);
