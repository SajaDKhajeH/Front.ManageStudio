/* A project that goes back to an earlier stage (API: /ProjectReturn/*): the question for the reason, the mark on the cards, the
 * history of a project, and the notice in the page header about corrections (اصلاحیه) that still wait. Loaded by the master page.
 * The API decides what each role sees: the office everything, a designer or editor their own boards. */
(function (window, document) {
    'use strict';

    const WORKS = { 1: 'عکس', 2: 'فیلم', 3: 'آلبوم' };
    const BOARDS = { photo: { work: 1, page: 'DesignerProcessPhoto.aspx' }, video: { work: 2, page: 'EditorProcessVideo.aspx' }, album: { work: 3, page: 'DesignerProcessAlbum.aspx' } };
    const REASON_MAX = 500;
    const ROLES = ['Admin', 'Secretary', 'Designer', 'Editor'];

    const fa = value => convertEnglishToPersianNumbers(value);
    const when = value => fa(String(value || '').replace('-', '، ')); // the API writes 1405/10/08-17:28
    const filled = value => value !== null && value !== undefined && String(value).trim() !== '';
    const board = () => document.querySelector('[data-mahya-kanban]')?.dataset.mahyaKanban || null;
    const boardWork = () => BOARDS[board()]?.work || null;
    const workTitles = works => works.map(x => WORKS[x]).filter(Boolean).join(' و ');

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }
    function button(className, text, action, data) {
        const node = el('button', className, text);
        node.type = 'button';
        node.dataset.prAction = action;
        Object.keys(data || {}).forEach(key => { node.dataset[key] = data[key]; });
        return node;
    }
    const errorText = err => (typeof getApiErrorMessage === 'function' && getApiErrorMessage(err)) || 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.';

    /* Resolves with the data of a Result, rejects with a text for the person. */
    function call(method, url, body) {
        return new Promise((resolve, reject) => {
            ajaxAuthCall(method, url, body || null,
                res => { if (res && res.success) resolve(res.data); else reject((res && res.message) || 'انجام نشد. دوباره تلاش کنید.'); },
                err => reject(errorText(err)))?.catch?.(() => { /* reported through reject */ });
        });
    }

    // ---- dialogs ----
    let ids = 0;
    function openDialog(title, className) {
        const box = el('dialog', 'st-quick pr-dialog' + (className ? ' ' + className : '')), form = el('form'), head = el('h2', '', title);
        head.id = 'prTitle' + (++ids);
        box.dir = 'rtl';
        box.setAttribute('aria-labelledby', head.id);
        form.noValidate = true;
        form.addEventListener('submit', event => event.preventDefault());
        form.append(head);
        box.append(form);
        box.addEventListener('close', () => box.remove());
        document.body.append(box);
        return { box, form };
    }

    /* Asks why the project goes back. Resolves with { reason, isCorrection, works } for the API, or null when it was cancelled.
     * options: from, to, project (texts for the person), projectId with askWorks for a change of the project's status. */
    function ask(options) {
        return new Promise(resolve => {
            const { box, form } = openDialog('برگشت پروژه به مرحله قبل');
            let answer = null;
            box.addEventListener('close', () => resolve(answer));

            const intro = el('p', 'pr-intro');
            if (filled(options.project)) intro.append(el('b', '', options.project), el('br'));
            intro.append('از «' + options.from + '» به «' + options.to + '»');
            form.append(intro);

            const reasonField = el('div', 'st-quick-field'), reasonLabel = el('label', '', 'علت برگشت'), reason = el('textarea', 'pr-reason');
            reason.id = reasonLabel.htmlFor = 'prReason' + ids;
            reason.rows = 3; reason.maxLength = REASON_MAX; reason.required = true;
            reason.placeholder = 'مثلاً: نور عکس ۱۲ و ۱۵ اصلاح شود';
            reasonField.append(reasonLabel, reason);

            const kindField = el('fieldset', 'pr-choice');
            kindField.append(el('legend', '', 'این برگشت اصلاحیه است؟'));
            const radios = [['yes', 'بله، اصلاحیه است', 'بالاتر از بقیه کارها نمایش داده می‌شود و به مسئول کار خبر می‌دهد.'], ['no', 'نه، فقط برگشت است', 'فقط در سابقه پروژه می‌ماند.']].map(([value, label, hint]) => {
                const line = el('label', 'pr-option'), input = el('input'), text = el('span');
                input.type = 'radio'; input.name = 'prCorrection' + ids; input.value = value;
                text.append(el('b', '', label), el('small', '', hint));
                line.append(input, text);
                kindField.append(line);
                return input;
            });

            const worksField = el('fieldset', 'pr-choice');
            worksField.hidden = true;
            worksField.append(el('legend', '', 'کدام کار باید اصلاح شود؟'));
            let works = options.askWorks ? null : []; // null = still loading
            const correction = () => radios.find(x => x.checked)?.value;

            const error = el('p', 'st-quick-error');
            error.hidden = true; error.setAttribute('role', 'alert');
            const fail = (text, field) => { error.textContent = text; error.hidden = false; error.scrollIntoView({ block: 'nearest' }); field?.focus(); };
            const foot = el('div', 'st-quick-foot'), ok = el('button', 'st-quick-btn is-primary', 'ثبت و برگرداندن'), cancel = el('button', 'st-quick-btn', 'انصراف');
            ok.type = 'submit'; cancel.type = 'button';
            foot.append(ok, cancel);
            form.append(reasonField, kindField, worksField, error, foot);

            function loadWorks() {
                worksField.querySelectorAll('p,label,button').forEach(x => x.remove());
                worksField.append(el('p', 'pr-hint', 'در حال دریافت کارهای پروژه…'));
                call('GET', '/ProjectReturn/Works?projectId=' + encodeURIComponent(options.projectId)).then(rows => {
                    works = rows || [];
                    worksField.querySelectorAll('p').forEach(x => x.remove());
                    if (!works.length) worksField.append(el('p', 'pr-hint', 'برای این پروژه هنوز عکس، فیلم یا آلبومی ثبت نشده است.'));
                    works.forEach(row => {
                        const line = el('label', 'pr-option'), input = el('input'), text = el('span');
                        input.type = 'checkbox'; input.value = row.work; input.checked = works.length === 1;
                        text.append(el('b', '', WORKS[row.work]), el('small', '', filled(row.workers) ? row.workers : 'مسئول تعیین نشده'));
                        line.append(input, text);
                        worksField.append(line);
                    });
                }, message => {
                    worksField.querySelectorAll('p').forEach(x => x.remove());
                    worksField.append(el('p', 'pr-hint', message));
                    const again = el('button', 'st-quick-btn', 'تلاش دوباره');
                    again.type = 'button';
                    again.addEventListener('click', loadWorks);
                    worksField.append(again);
                });
            }
            kindField.addEventListener('change', () => {
                worksField.hidden = !options.askWorks || correction() !== 'yes';
                if (!worksField.hidden && works === null && !worksField.querySelector('p')) loadWorks();
            });

            form.addEventListener('input', () => { error.hidden = true; });
            form.addEventListener('submit', () => {
                const text = reason.value.trim(), kind = correction();
                if (!text) { fail('علت برگشت را بنویسید.', reason); return; }
                if (!kind) { fail('مشخص کنید این برگشت اصلاحیه است یا نه.', radios[0]); return; }
                const chosen = [...worksField.querySelectorAll('input:checked')].map(x => Number(x.value));
                if (kind === 'yes' && works === null) { fail('کارهای پروژه هنوز دریافت نشده است.'); return; }
                if (kind === 'yes' && works.length && !chosen.length) { fail('مشخص کنید کدام کار باید اصلاح شود.', worksField.querySelector('input')); return; }
                answer = { reason: text, isCorrection: kind === 'yes', works: kind === 'yes' ? chosen : [] };
                box.close();
            });
            cancel.addEventListener('click', () => box.close());
            box.showModal();
            reason.focus();
        });
    }

    /* The question, only when the move is a step back. list: [{ key, label, sort, isFailed }]. Resolves with
     * undefined (no step back), null (cancelled) or the answer. */
    function askIfBack(list, fromKey, toKey, options) {
        const from = list.find(x => String(x.key) === String(fromKey)), to = list.find(x => String(x.key) === String(toKey));
        if (!from || !to || from.isFailed || !(Number(to.sort) < Number(from.sort))) return Promise.resolve(undefined);
        return ask({ ...options, from: from.label, to: to.label });
    }

    const codeText = code => 'کد \u2066' + code + '\u2069'; // isolated: 1405-0132 must not turn around in Persian text

    /* The name and code on a card of any of the boards. */
    function cardName(card) {
        const text = selector => card?.querySelector(selector)?.textContent?.trim() || '';
        const code = text('.pmv2-project-code,.dp3-project-code,.ev3-project-code');
        return [text('.pmv2-card-name,.dp3-card-title,.ev3-card-title'), code && codeText(code)].filter(Boolean).join('، ');
    }

    // ---- the card ----
    const isOpenCorrection = item => !!item.returns?.openWorks?.length;

    /* Corrections first; the rest keeps its order. */
    const first = list => list.sort((a, b) => isOpenCorrection(b) - isOpenCorrection(a));

    const countText = mark => fa(mark.returnCount) + ' بار برگشت' + (mark.correctionCount ? '، ' + fa(mark.correctionCount) + ' اصلاحیه' : '');

    function markBox(mark) {
        const correction = !!mark.openWorks?.length;
        const box = el('div', 'pr-mark' + (correction ? ' is-correction' : mark.open ? ' is-back' : ''));
        if (mark.open) {
            const head = el('div', 'pr-head');
            head.append(el('span', 'st-chip ' + (correction ? 'is-danger' : 'is-warning'), !correction ? 'برگشتی' : boardWork() ? 'اصلاحیه' : 'اصلاحیه ' + workTitles(mark.openWorks)),
                el('span', 'pr-route', 'از «' + mark.open.from + '» به «' + mark.open.to + '»'));
            box.append(head, el('p', 'pr-text', mark.open.reason),
                el('div', 'pr-meta', [mark.open.by, when(mark.open.on)].filter(filled).join('، ')));
        }
        const foot = el('div', 'pr-foot');
        foot.append(button('st-link pr-history', countText(mark), 'history'));
        if (correction && boardWork()) foot.append(button('st-btn is-soft is-small', 'اصلاح انجام شد', 'corrected', { work: boardWork() }));
        box.append(foot);
        return box;
    }

    function paint(card, item) {
        card.querySelector('.pr-mark')?.remove();
        card.classList.toggle('is-correction', isOpenCorrection(item));
        if (!item.returns?.returnCount) return card;
        const box = markBox(item.returns), top = card.querySelector('.dp3-card-title,.ev3-card-title,.pmv2-card-name');
        if (top) top.after(box); else card.prepend(box);
        return card;
    }

    /* For a table row built as text: fixed words and numbers only. */
    function badge(item) {
        const mark = item.returns;
        if (!mark?.returnCount) return '';
        const tone = mark.openWorks?.length ? 'is-danger' : mark.open ? 'is-warning' : 'is-neutral';
        return ' <span data-project-id="' + Number(item.id) + '"><button type="button" class="st-chip pr-badge ' + tone + '" data-pr-action="history">' +
            (mark.openWorks?.length ? 'اصلاحیه، ' : mark.open ? 'برگشتی، ' : '') + countText(mark) + '</button></span>';
    }

    /* Reads the mark again after a move of this card; done() draws it. */
    function refresh(item, done) {
        const work = boardWork();
        return call('GET', '/ProjectReturn/Mark?projectId=' + encodeURIComponent(item.id) + (work ? '&work=' + work : ''))
            .then(mark => { item.returns = mark || null; done?.(); })
            .catch(() => { /* the card keeps its old mark until the board is loaded again */ })
            .then(() => loadNotice());
    }

    /* The same mark on the page of one project; the holder stays hidden while the project never went back. */
    function show(holder, projectId, title) {
        const draw = () => call('GET', '/ProjectReturn/Mark?projectId=' + encodeURIComponent(projectId)).then(mark => {
            holder.hidden = !mark?.returnCount;
            holder.replaceChildren(...(mark?.returnCount ? [markBox(mark)] : []));
            const opener = holder.querySelector('.pr-history');
            if (opener) opener.dataset.title = title || '';
        }).catch(() => { holder.hidden = true; });
        holder.dataset.projectId = projectId;
        if (!holder.dataset.bound) {
            holder.dataset.bound = '1';
            document.addEventListener('studio:project-returns', event => { if (event.detail.projectId === holder.dataset.projectId) draw(); });
        }
        return draw();
    }

    // ---- «اصلاح انجام شد» ----
    function corrected(source, projectId, work, done) {
        window.Swal.fire({
            text: 'اصلاحیه ' + WORKS[work] + ' انجام شد؟ نشان اصلاحیه از روی پروژه برداشته می‌شود. مرحله کارت تغییر نمی‌کند.', type: 'question',
            target: source.closest('dialog') || 'body', showCancelButton: true, confirmButtonText: 'بله، انجام شد', cancelButtonText: 'انصراف'
        }).then(result => {
            if (!result.value) return;
            source.disabled = true;
            const row = source.closest('dialog') && source.parentElement;
            row?.querySelector('.st-quick-error')?.remove();
            call('PATCH', '/ProjectReturn/Corrected', { projectId: Number(projectId), work: Number(work) }).then(() => {
                toastr.success('انجام اصلاحیه ثبت شد');
                done?.();
                markDone(projectId);
            }, message => {
                source.disabled = false;
                if (row) row.append(el('p', 'st-quick-error', message)); else toastr.error(message); // a toast stays behind an open dialog
            });
        });
    }

    /* Brings the card of the project on the open board up to date, wherever the correction was closed. */
    function markDone(projectId) {
        const item = board() && board() !== 'project' && typeof kanbanData !== 'undefined'
            ? Object.values(kanbanData).flat().find(x => String(x.id) === String(projectId)) : null;
        if (item) { refresh(item, () => window.reloadColumnHeader?.(String(item.statusId))); return; }
        loadNotice();
        document.dispatchEvent(new CustomEvent('studio:project-returns', { detail: { projectId: String(projectId) } }));
    }

    // ---- history of a project ----
    function historyRow(row) {
        const item = el('li', 'pr-row' + (row.isCorrection ? ' is-correction' : ''));
        const head = el('div', 'pr-head');
        head.append(el('span', 'st-chip ' + (row.isCorrection ? 'is-danger' : 'is-neutral'), row.isCorrection ? 'اصلاحیه' : 'برگشت'),
            el('b', '', { 1: 'وضعیت پروژه', 2: 'مراحل عکس', 3: 'مراحل فیلم', 4: 'مراحل آلبوم' }[row.kind] || ''));
        item.append(head, el('div', 'pr-route', 'از «' + row.from + '» به «' + row.to + '»'), el('p', 'pr-text', row.reason), el('div', 'pr-meta', [row.by, when(row.on)].filter(filled).join('، ')));
        (row.works || []).forEach(work => {
            const line = el('div', 'pr-work');
            if (filled(work.doneOn)) line.append(el('span', 'pr-done', 'اصلاح ' + WORKS[work.work] + ' انجام شد: ' + [when(work.doneOn), work.doneBy].filter(filled).join('، ')));
            else line.append(el('span', '', 'اصلاح ' + WORKS[work.work] + ' هنوز انجام نشده'), button('st-quick-btn is-small', 'اصلاح انجام شد', 'corrected', { work: work.work }));
            item.append(line);
        });
        return item;
    }

    function history(projectId, title) {
        const { box, form } = openDialog('سابقه برگشت‌ها', 'is-wide');
        if (filled(title)) form.append(el('p', 'pr-intro', title));
        const body = el('div', 'pr-body');
        body.setAttribute('aria-live', 'polite');
        const foot = el('div', 'st-quick-foot'), close = el('button', 'st-quick-btn', 'بستن');
        close.type = 'button';
        close.addEventListener('click', () => box.close());
        foot.append(close);
        form.append(body, foot);
        box.dataset.projectId = projectId;

        function load() {
            body.replaceChildren(el('p', 'pr-hint', 'در حال دریافت…'));
            call('GET', '/ProjectReturn/History?projectId=' + encodeURIComponent(projectId)).then(rows => {
                if (!rows.length) { body.replaceChildren(el('p', 'pr-hint', 'این پروژه تا حالا به مرحله قبل برنگشته است.')); return; }
                const list = el('ul', 'pr-list');
                rows.forEach(row => list.append(historyRow(row)));
                body.replaceChildren(el('p', 'pr-count', countText({ returnCount: rows.length, correctionCount: rows.filter(x => x.isCorrection).length })), list);
            }, message => {
                const again = el('button', 'st-quick-btn', 'تلاش دوباره');
                again.type = 'button';
                again.addEventListener('click', load);
                body.replaceChildren(el('p', 'st-quick-error', message), again);
            });
        }
        box.addEventListener('pr:reload', load);
        load();
        box.showModal();
    }

    // ---- the header: corrections that still wait ----
    let waiting = [];
    let serial = 0;
    function role() {
        try { return JSON.parse(getLocalStorage('login') || '{}')?.role || ''; } catch (_) { return ''; }
    }
    const isOffice = () => ['Admin', 'Secretary'].includes(role());

    function loadNotice(onPageLoad) {
        const opener = document.getElementById('projectReturnsBtn');
        if (!opener || !ROLES.includes(role())) return Promise.resolve();
        const mine = ++serial;
        return call('GET', '/ProjectReturn/OpenCorrections').then(rows => {
            if (mine !== serial) return;
            waiting = rows || [];
            opener.hidden = !waiting.length;
            document.getElementById('projectReturnsBadge').textContent = fa(waiting.length > 99 ? '99+' : waiting.length);
            const text = isOffice() ? fa(waiting.length) + ' اصلاحیه باز' : fa(waiting.length) + ' اصلاحیه برای شما';
            opener.title = text; opener.setAttribute('aria-label', text);
            document.querySelectorAll('.pr-dialog.is-notice').forEach(box => box.dispatchEvent(new Event('pr:draw')));
            tell(onPageLoad === true);
        }).catch(() => { /* the notice stays as it was */ });
    }

    /* A designer or editor is told once about each new correction, not on every page and not about their own click. */
    function tell(aloud) {
        if (isOffice()) return;
        const KEY = 'studio-corrections-told';
        const keys = waiting.map(x => x.projectId + ':' + x.work + ':' + x.on);
        let told = [];
        try { told = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (_) { /* told again */ }
        const news = keys.filter(x => !told.includes(x)).length;
        try { localStorage.setItem(KEY, JSON.stringify(keys)); } catch (_) { /* told again on the next page */ }
        if (aloud && news) toastr.warning(news === 1 ? 'یک اصلاحیه جدید دارید. برای دیدن آن اینجا را بزنید.' : fa(news) + ' اصلاحیه جدید دارید. برای دیدن آن‌ها اینجا را بزنید.', 'اصلاحیه', { onclick: showWaiting, timeOut: 12000 });
    }

    function waitingRow(row) {
        const item = el('li', 'pr-row is-correction'), head = el('div', 'pr-head');
        head.append(el('span', 'st-chip is-danger', 'اصلاحیه ' + WORKS[row.work]), el('b', '', [row.family, filled(row.code) ? codeText(row.code) : ''].filter(filled).join('، ')));
        item.append(head, el('p', 'pr-text', row.reason),
            el('div', 'pr-meta', ['از «' + row.from + '» به «' + row.to + '»', row.by, when(row.on)].filter(filled).join('، ')));
        if (isOffice()) item.append(el('div', 'pr-meta', 'مسئول کار: ' + (filled(row.workers) ? row.workers : 'تعیین نشده')));
        const foot = el('div', 'pr-foot'), link = el('a', 'st-quick-btn is-small', isOffice() ? 'باز کردن پروژه' : 'رفتن به صفحه کار');
        link.href = document.getElementById('projectReturnsBtn').dataset.root + (isOffice() ? 'AddEditProject.aspx?id=' + encodeURIComponent(row.projectId) : Object.values(BOARDS).find(x => x.work === row.work).page);
        const done = button('st-quick-btn is-small', 'اصلاح انجام شد', 'corrected', { work: row.work });
        item.dataset.projectId = row.projectId;
        foot.append(done, link);
        item.append(foot);
        return item;
    }

    function showWaiting() {
        if (document.querySelector('.pr-dialog.is-notice')) return;
        const { box, form } = openDialog(isOffice() ? 'اصلاحیه‌های باز' : 'اصلاحیه‌های شما', 'is-wide is-notice');
        const body = el('div', 'pr-body'), foot = el('div', 'st-quick-foot'), close = el('button', 'st-quick-btn', 'بستن');
        body.setAttribute('aria-live', 'polite');
        close.type = 'button';
        close.addEventListener('click', () => box.close());
        foot.append(close);
        form.append(body, foot);
        const draw = () => {
            if (!waiting.length) { body.replaceChildren(el('p', 'pr-hint', 'اصلاحیه بازی نمانده است.')); return; }
            const list = el('ul', 'pr-list');
            waiting.forEach(row => list.append(waitingRow(row)));
            body.replaceChildren(list);
        };
        box.addEventListener('pr:draw', draw);
        draw();
        box.showModal();
    }

    document.addEventListener('click', event => {
        const source = event.target.closest?.('[data-pr-action]');
        if (!source || source.disabled) return;
        event.stopPropagation();
        if (source.dataset.prAction === 'waiting') { showWaiting(); return; }
        const card = source.closest('.project-card'), dialog = source.closest('dialog');
        const projectId = card?.dataset.id || source.closest('[data-project-id]')?.dataset.projectId;
        if (!projectId) return;
        if (source.dataset.prAction === 'history') history(projectId, source.dataset.title || cardName(card));
        else if (source.dataset.prAction === 'corrected') corrected(source, projectId, source.dataset.work, () => dialog?.dispatchEvent(new Event('pr:reload')));
    });
    document.addEventListener('DOMContentLoaded', () => loadNotice(true));

    window.ProjectReturns = { ask, askIfBack, cardName, paint, show, badge, first, refresh, history, isOpenCorrection, reloadNotice: loadNotice };
})(window, document);
