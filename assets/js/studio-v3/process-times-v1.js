/* The project cards of the preparation boards (photo / album / video): the customer on top, below it the times (تایم) of the project that have
 * this kind of work, and on the photo board the designer's notes of the whole project. A time is closed at first and shows only its place, date and hour; it opens to its details and its own «انجام شد». The board pages call ProcessTimes.use(kind) once and ProcessTimes.card(item).
 * The API returns only what the user may see: the office gets every time, a designer or editor their own and the unassigned. */
(function (window, document) {
    'use strict';

    const KINDS = {
        photo: { times: 'GetDesignerTimes', done: 'SetDesignerWorkDone', worker: 'طراح', item: 'عکس', note: 'توضیحات طراح', none: 'برای این پروژه عکسی ثبت نشده است.', blank: 'اطلاعات عکس این تایم وارد نشده است.' },
        album: { times: 'GetAlbumTimes', done: 'SetAlbumWorkDone', worker: 'طراح', item: 'آلبوم', note: 'توضیحات آلبوم', none: 'برای این پروژه آلبومی ثبت نشده است.', blank: 'اطلاعات آلبوم این تایم وارد نشده است.' },
        video: { times: 'GetEditorTimes', done: 'SetEditorWorkDone', worker: 'تدوینگر', item: 'فیلم', note: 'توضیحات فیلم', none: 'برای این پروژه فیلمی ثبت نشده است.', blank: 'فیلمی برای این تایم وارد نشده است.' }
    };
    /* help-targets: dp-times da-times ev-times */
    const HELP = { photo: 'dp-times', album: 'da-times', video: 'ev-times' };
    const NOT_SET = 'ثبت نشده';
    let kind = null;
    const serials = new Map();      // project -> serial of its last read
    const opened = new Set();       // what the person opened (a time, or a part of a work); it stays open when the card is drawn again

    const isOffice = () => isLoginedUserStaffTeam(); // how the card reads; the API decides what it may contain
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

    // ---- late or finished ----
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
    const isOverdue = item => filled(item.deliveryDate) && String(item.deliveryDate).trim() < today() && !isLastStep(item.statusId);
    const isDone = time => time.works.length > 0 && time.works.every(x => x.done);

    // ---- one work: the photos or the album of a time, or one of its films ----
    function field(list, label, value, unit) {
        const row = el('div', 'pt-field');
        const cell = el('dd', filled(value) ? '' : 'is-empty');
        cell.append(el('bdi', '', filled(value) ? fa(value) + (unit ? ' ' + unit : '') : NOT_SET)); // bdi: 20×30 must not read 30×20
        row.append(el('dt', '', label), cell);
        list.append(row);
        return row;
    }
    /* The office reads whose work it is; a designer or editor sees their own work, so only «nobody yet» is worth a line. */
    function workerField(list, name) {
        if (isOffice() || !filled(name)) field(list, KINDS[kind].worker, filled(name) ? name : 'تعیین نشده').lastChild.classList.toggle('is-empty', !filled(name));
    }

    function webLink(value) {
        try {
            const url = new URL(String(value).trim());
            return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
        } catch (_) { return null; }
    }

    /* The long parts, each behind its own button: [key, label, button text, content]. */
    function longParts(work, codes) {
        const parts = [];
        if (codes.length) {
            const chips = el('div', 'pt-codes');
            codes.forEach(code => chips.append(el('span', 'pt-code', code)));
            parts.push(['codes', 'کدهای انتخاب‌شده', fa(codes.length) + ' کد', chips]);
        }
        if (filled(work.description)) parts.push(['note', KINDS[kind].note, 'مشاهده', el('p', 'pt-note', work.description.trim())]);

        const more = el('dl', 'pt-fields');
        const add = (label, value, unit) => { if (filled(value) && Number(value) !== 0) field(more, label, value, unit); };
        add('تعداد عکس انتخابی', work.selectCount);
        add('تعداد تم', work.themeCount);
        add('تعداد شات', work.shotCount);
        add('نوع کلیپ', work.clipType);
        add('مدت فیلم‌برداری', work.videoDuration, 'دقیقه');
        const box = el('div'), link = webLink(work.sheetUrl);
        if (more.childElementCount) box.append(more);
        if (link) {
            const a = el('a', 'pt-sheet', 'دیدن شیت عکس‌ها');
            a.href = link; a.target = '_blank'; a.rel = 'noopener noreferrer';
            box.append(a);
        }
        if (box.childElementCount) parts.push(['more', 'جزئیات بیشتر', 'مشاهده', box]);
        return parts;
    }

    function workBlock(work, options) {
        const box = el('div', 'pt-work');
        if (options.title) box.append(el('b', 'pt-work-title', options.title));

        const list = el('dl', 'pt-fields');
        if (!options.sameWorker) workerField(list, work.workerName);
        const codes = kind === 'photo' ? (work.codes || []).filter(filled) : [];
        if (kind === 'photo' && !codes.length) field(list, 'کدهای انتخاب‌شده', null);
        if (kind === 'video') field(list, 'مدت فیلم', work.videoLength || null, 'دقیقه');
        if (kind === 'album') {
            field(list, 'سایز آلبوم', work.albumSize);
            field(list, 'نوع آلبوم', work.albumType);
            field(list, 'تعداد برگ', work.pageCount);
            field(list, 'برگ اضافی', work.extraPageCount);
        }
        field(list, 'تاریخ تحویل', work.deliveryDate).classList.toggle('is-late', !!work.overdue && !options.last);
        box.append(list);

        longParts(work, codes).forEach(([key, label, text, content]) => {
            const id = kind + ':' + work.id + ':' + key, opener = button('st-expander pt-part', '', 'part', { part: id });
            content.classList.add('pt-part-body');
            opener.append(el('span', '', label), el('b', '', text));
            opens(opener, content, id);
            box.append(opener, content);
        });

        const foot = el('div', 'pt-foot');
        if (work.done) {
            foot.append(el('span', 'pt-done', ['انجام شد', filled(work.doneOn) ? fa(work.doneOn) : '', isOffice() && filled(work.doneBy) ? work.doneBy : ''].filter(Boolean).join('، ')),
                button('st-link', 'برگرداندن', 'undo', { ids: work.id }));
        } else foot.append(button('st-btn is-soft is-small pt-mark', 'انجام شد', 'done', { ids: work.id }));
        box.append(foot);
        return box;
    }

    /* Ties a button to the content it opens; closed until the person opens it. */
    function opens(opener, content, id) {
        content.id = 'pt-' + id.replace(/:/g, '-');
        content.hidden = !opened.has(id);
        opener.setAttribute('aria-expanded', String(!content.hidden));
        opener.setAttribute('aria-controls', content.id);
    }

    // ---- one time ----
    function line(icon, label, text) {
        const row = el('span', 'pt-line'), mark = el('span', 'st-i st-i-' + icon);
        mark.setAttribute('aria-hidden', 'true');
        row.append(mark, el('span', 'visually-hidden', label + ': '), el('span', '', text));
        return row;
    }

    function timeBlock(time, title, last) {
        const done = isDone(time), late = !last && time.works.some(x => x.overdue), many = time.works.length > 1;
        const section = el('section', 'pt-time' + (done ? ' is-done' : late ? ' is-late' : ''));
        const id = kind + ':time:' + time.id, head = button('st-expander pt-time-head', '', 'part', { part: id }), box = el('div', 'pt-time-body');
        const lines = el('span', 'pt-lines');
        lines.append(el('span', 'visually-hidden', title + (done ? '، انجام شد' : late ? '، تحویل گذشته' : '')));
        if (filled(time.location)) lines.append(line('pin', 'لوکیشن', time.location));
        lines.append(line('calendar', 'تاریخ و ساعت', fa([filled(time.date) ? time.date : 'بدون تاریخ', filled(time.time) ? 'ساعت ' + time.time : ''].filter(Boolean).join('، '))));
        head.append(lines);
        if (done || late) {
            const mark = el('span', 'pt-state st-i st-i-' + (done ? 'check' : 'alert')); // the colour alone is not enough for everyone
            mark.setAttribute('aria-hidden', 'true');
            mark.title = done ? 'انجام شد' : 'تحویل گذشته';
            head.append(mark);
        }
        opens(head, box, id);
        section.append(head, box);

        // The hall and whose work it is belong to the whole time; films with different editors each name their own.
        const sameWorker = time.works.length > 0 && time.works.every(x => x.workerName === time.works[0].workerName);
        const list = el('dl', 'pt-fields');
        if (filled(time.hall)) field(list, 'سالن', time.hall);
        if (sameWorker) workerField(list, time.works[0].workerName);
        if (list.childElementCount) box.append(list);
        if (!time.works.length) { box.append(el('p', 'pt-hint', KINDS[kind].blank)); return section; }
        time.works.forEach((work, i) => box.append(workBlock(work, { last, sameWorker, title: filled(work.title) ? work.title : many ? KINDS[kind].item + ' ' + fa(i + 1) : '' })));
        const open = time.works.filter(x => !x.done);
        if (many && open.length > 1) box.append(button('st-btn is-soft is-small pt-mark', 'همهٔ کارهای این تایم انجام شد', 'done', { ids: open.map(x => x.id).join(',') }));
        return section;
    }

    // ---- the card ----
    function drawTimes(box, item) {
        box.replaceChildren();
        box.hidden = !Array.isArray(item.times); // an API older than 2026-12-29 sends no times with the list
        if (box.hidden) return;
        const error = el('p', 'pt-error'), last = isLastStep(item.statusId);
        error.hidden = true; error.setAttribute('role', 'alert');
        box.append(error);
        item.times.forEach((time, i) => box.append(timeBlock(time, item.times.length > 1 ? 'تایم ' + fa(i + 1) : 'تایم', last)));
        if (item.otherTimes) box.append(el('p', 'pt-hint', fa(item.otherTimes) + (item.times.length ? ' تایم دیگر' : ' تایم') + ' این پروژه به همکار دیگری سپرده شده است.'));
        else if (!item.times.length) box.append(el('p', 'pt-hint', KINDS[kind].none));
    }

    // ---- «توضیحات طراح» of the whole card (photo board): what the project form says for each time, then the notes written on the boards ----
    function noteEntry(from, text) {
        const box = el('div', 'pt-entry');
        if (from) box.append(el('span', 'pt-from', from));
        box.append(el('p', 'pt-note', text));
        return box;
    }

    function drawNotes(box, item) {
        box.replaceChildren();
        const written = (item.times || []).flatMap(time => time.works.filter(x => filled(x.description))
            .map(x => [item.times.length > 1 ? 'تایم ' + fa(filled(time.date) ? time.date : 'بدون تاریخ') : '', x.description.trim()]));
        const saved = item.notes ? item.notes.length : item.noteCount; // undefined: an API older than 2026-12-30 does not count them
        const none = !written.length && saved === 0;
        const id = kind + ':notes:' + item.id, body = el('div', 'pt-part-body'), opener = button('st-expander pt-part', '', 'part', { part: id });
        opener.append(el('span', '', 'توضیحات طراح'), el('b', '', none ? NOT_SET : 'مشاهده' + (written.length + (saved || 0) > 1 ? ' (' + fa(written.length + (saved || 0)) + ')' : '')));
        opener.classList.toggle('is-empty', none);
        opener.disabled = none;
        opens(opener, body, id);
        body.hidden = body.hidden || none;
        opener.setAttribute('aria-expanded', String(!body.hidden));
        written.forEach(x => body.append(noteEntry(...x)));
        if (item.notes) item.notes.forEach(x => body.append(noteEntry([x.creator, filled(x.createTime) ? fa(x.createTime) : ''].filter(filled).join('، '), x.desc || '')));
        else if (item.notesError) body.append(el('p', 'pt-error', item.notesError), button('st-btn is-soft is-small', 'تلاش دوباره', 'reload-notes'));
        else if (saved !== 0) body.append(el('p', 'pt-hint', 'در حال دریافت…'));
        if (item.notes && !body.childElementCount) body.append(el('p', 'pt-hint', 'توضیحی ثبت نشده است.'));
        box.append(opener, body);
        if (!body.hidden && !item.notes && !item.notesError && saved !== 0) readNotes(item.id);
    }

    const noteReads = new Map();
    function readNotes(projectId) {
        const mine = (noteReads.get(String(projectId)) || 0) + 1;
        noteReads.set(String(projectId), mine);
        const finish = change => {
            const item = itemOf(projectId), box = cardOf(projectId)?.querySelector('.pt-notes');
            if (noteReads.get(String(projectId)) !== mine || !item) return;
            change(item);
            if (box) drawNotes(box, item);
        };
        const failed = message => finish(item => { item.notes = null; item.notesError = message || 'دریافت توضیحات ناموفق بود.'; });
        ajaxGet('/ProjectWorker/GetAllWorkerDesc?ProjectId=' + encodeURIComponent(projectId), res => {
            if (!res || !res.success) failed(res && res.message);
            else finish(item => { item.notesError = null; item.notes = Array.isArray(res.data) ? res.data : []; });
        }, () => failed())?.catch?.(() => { /* reported by ajaxAuthCall and failed() */ });
    }

    /* Fills the parts of a card that change after it was drawn: late or urgent, the return, the times. */
    function paint(card, item) {
        const tags = card.querySelector('.pt-tags');
        tags.replaceChildren();
        if (isOverdue(item)) tags.append(el('span', 'st-chip is-danger', 'تحویل گذشته'));
        if (item.urgent) tags.append(el('span', 'st-chip is-warning', 'فوری'));
        drawTimes(card.querySelector('.pt-times'), item);
        const notes = card.querySelector('.pt-notes');
        if (notes) drawNotes(notes, item);
        return ProjectReturns.paint(card, item);
    }

    function createCard(item) {
        const card = el('article', 'project-card' + (item.debt ? ' debtor' : ''));
        card.draggable = true;
        card.setAttribute('data-id', String(item.id ?? ''));
        card.setAttribute('status-id', String(item.statusId ?? ''));

        const top = el('div', 'pt-top'), code = el('span', 'pt-project-code', filled(item.code) ? item.code : 'بدون کد');
        top.append(code, el('span', 'pt-tags'));
        const types = (item.types || []).map(x => x.title).filter(filled).join('، ');
        const times = el('div', 'pt-times');
        times.dataset.helpTarget = HELP[kind];
        times.setAttribute('aria-live', 'polite');
        const foot = el('div', 'pt-card-foot');
        foot.append(el('span', 'pt-registered', ['ثبت: ' + (filled(item.creationDate) ? fa(item.creationDate) : 'نامشخص'), item.creator].filter(filled).join('، ')),
            button('st-link', kind === 'photo' ? 'ثبت لاگ' : 'یادداشت و لاگ', 'notes'));
        card.append(top, el('div', 'pt-customer', filled(item.family) ? item.family : item.title || 'عنوان مشتری نامشخص'));
        if (types) card.append(el('div', 'pt-types', types));
        card.append(times);
        if (kind === 'photo') card.append(el('div', 'pt-notes'));
        card.append(foot);
        return paint(card, item);
    }

    // ---- «انجام شد» ----
    const itemOf = projectId => Object.values(kanbanData).flat().find(x => String(x.id) === String(projectId));
    const cardOf = projectId => [...document.querySelectorAll('.project-card')].find(x => x.dataset.id === String(projectId));

    /* Reads the times of one project again, so a mark is seen on the card without loading the board again. */
    function read(projectId, marked) {
        const mine = (serials.get(projectId) || 0) + 1;
        serials.set(projectId, mine);
        const failed = message => {
            const box = cardOf(projectId)?.querySelector('.pt-times');
            if (box && serials.get(projectId) === mine)
                box.replaceChildren(el('p', 'pt-error', message || 'دریافت اطلاعات تایم‌ها ناموفق بود.'), button('st-btn is-soft is-small', 'تلاش دوباره', 'retry'));
        };
        ajaxGet('/ProjectWorker/' + KINDS[kind].times + '?ProjectId=' + encodeURIComponent(projectId), res => {
            if (serials.get(projectId) !== mine) return;
            if (!res || !res.success || !res.data) { failed(res && res.message); return; }
            const item = itemOf(projectId), card = cardOf(projectId);
            if (!item) return;
            const works = res.data.times.flatMap(x => x.works);
            item.times = res.data.times;
            item.otherTimes = res.data.otherTimes;
            item.deliveryDate = works.filter(x => !x.done && filled(x.deliveryDate)).map(x => x.deliveryDate.trim()).sort()[0] || null;
            if (card) paint(card, item);
            if (marked && !item.otherTimes && !isLastStep(item.statusId) && works.every(x => x.done))
                toastr.success('کار همهٔ تایم‌های این پروژه انجام شد. حالا می‌توانید کارت را به مرحلهٔ بعد ببرید.');
        }, () => failed())?.catch?.(() => { /* reported by ajaxAuthCall and failed() */ });
    }

    function save(source, projectId, done) {
        const box = source.closest('.pt-times'), buttons = [...box.querySelectorAll('[data-pt-action=done],[data-pt-action=undo]')];
        const error = box.querySelector('.pt-error'), text = source.textContent;
        const failed = message => {
            buttons.forEach(x => { x.disabled = false; });
            source.textContent = text;
            error.textContent = message || 'ثبت ناموفق بود. دوباره تلاش کنید.';
            error.hidden = false;
            error.scrollIntoView({ block: 'nearest' });
        };
        buttons.forEach(x => { x.disabled = true; });
        source.textContent = 'در حال ثبت…';
        error.hidden = true;
        ajaxAuthCall('PATCH', '/ProjectWorker/' + KINDS[kind].done, { projectId: Number(projectId), workIds: source.dataset.ids.split(',').map(Number), done: done }, res => {
            if (!res || !res.success) { failed(res && res.message); return; }
            read(projectId, done);
        }, () => failed())?.catch?.(() => { /* reported by ajaxAuthCall and failed() */ });
    }

    function undo(source, projectId) {
        window.Swal.fire({
            text: 'علامت «انجام شد» برداشته شود؟ تاریخ انجام این کار پاک می‌شود و حقوق آن تا علامت بعدی حساب نمی‌شود.', type: 'warning',
            showCancelButton: true, focusCancel: true, confirmButtonText: 'بله، برداشته شود', cancelButtonText: 'انصراف'
        }).then(result => { if (result.value) save(source, projectId, false); });
    }

    function togglePart(opener) {
        const body = document.getElementById(opener.getAttribute('aria-controls'));
        body.hidden = !body.hidden;
        opener.setAttribute('aria-expanded', String(!body.hidden));
        if (body.hidden) opened.delete(opener.dataset.part); else opened.add(opener.dataset.part);
        const card = opener.closest('.project-card'), item = itemOf(card.dataset.id);
        if (!body.hidden && opener.closest('.pt-notes') && item && !item.notes) { item.notesError = null; readNotes(item.id); }
    }

    // A note may have been written in the page's own dialog.
    document.addEventListener('hidden.bs.modal', event => {
        const id = event.target.id === 'logsModal' && event.target.getAttribute('projectid');
        if (id && kind === 'photo') readNotes(id);
    });

    document.addEventListener('click', event => {
        const source = event.target.closest?.('[data-pt-action]');
        if (!source || !kind || source.disabled) return;
        const id = source.closest('.project-card')?.dataset.id;
        if (!id) return;
        event.stopPropagation();
        switch (source.dataset.ptAction) {
            case 'part': togglePart(source); break;
            case 'retry': source.disabled = true; read(id, false); break;
            case 'done': save(source, id, true); break;
            case 'reload-notes': source.disabled = true; readNotes(id); break;
            case 'undo': undo(source, id); break;
            case 'notes': window.openLogsModal(id); break; // the page's own dialog: notes of the project, and a new one
        }
    });

    window.ProcessTimes = {
        use: name => { kind = name; },
        card: createCard
    };
})(window, document);
