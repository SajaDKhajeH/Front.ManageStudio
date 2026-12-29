/* Designer Process Photo V3 — presentation layer; does not alter existing API routes/IDs. */
(function () {
    'use strict';
    const E = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const D = id => document.getElementById(id);
    const scoped = selector => D('dp3-page')?.querySelector(selector);
    ProcessTimes.use('photo');
    function refreshColumnItems(col, statusKey, order, limit) {
        const list = col.querySelector('.project-list');
        if (!list) return;
        const all = Array.isArray(kanbanData[statusKey]) ? kanbanData[statusKey] : [];
        const onlyLate = D('dp3-only-overdue')?.checked === true;
        const data = all.slice();
        if (order === 'oldest') data.sort((a,b) => String(a.creationDate || a.date || '').localeCompare(String(b.creationDate || b.date || '')));
        else if (order === 'newest') data.sort((a,b) => String(b.creationDate || b.date || '').localeCompare(String(a.creationDate || a.date || '')));
        else if (order === 'nearDeadline') data.sort((a,b) => (a.deliveryDate || '9999').localeCompare(b.deliveryDate || '9999'));
        else if (order === 'code') data.sort((a,b) => String(a.code || '').localeCompare(String(b.code || ''), 'fa', {numeric:true}));
        ProjectReturns.first(data);
        const max = limit === -1 ? data.length : Math.max(1,limit || 50);
        list.replaceChildren();
        if (!data.length) {
            list.classList.add('empty-dropzone');
            const msg = document.createElement('div'); msg.className='dp3-skeleton'; msg.textContent = onlyLate ? 'پروژه‌ای با تحویل گذشته در این مرحله نیست' : 'پروژه‌ای در این مرحله نیست';
            list.append(msg);
        } else {
            list.classList.remove('empty-dropzone');
            data.slice(0,max).forEach(item => list.appendChild(window.createCard(item)));
        }
        const count = col.querySelector('.dp3-count');
        const total = ProcessBoard.total(statusKey);
        if (count) count.textContent = String(total);
        const hint = col.querySelector('.dp3-col-limit-hint');
        if (hint) hint.textContent = `نمایش ${Math.min(max,data.length)} از ${total}`;
        const loading = ProcessBoard.sync(statusKey, order, limit,
            () => refreshColumnItems(col, statusKey, order, limit),
            () => { if (hint) hint.textContent = 'دریافت پروژه‌ها ناموفق بود.'; });
        if (loading && hint) hint.textContent = 'در حال دریافت پروژه‌ها…';
    }
    window.createCard = function (item) {
        const card = document.createElement('article');
        card.className = 'project-card' + (item.debt ? ' debtor' : '');
        card.draggable = true;
        card.setAttribute('data-id', String(item.id ?? ''));
        card.setAttribute('status-id', String(item.statusId ?? ''));
        const regDate = [item.creationDate || '',item.creationTime || ''].filter(Boolean).join(' · ') || 'نامشخص';
        card.innerHTML = `
          <div class="dp3-card-top"><b class="dp3-project-code">${E(item.code || '—')}</b><span class="dp3-card-tag" data-pt="tag" data-label="پروژه"></span></div>
          <div class="dp3-card-title">${E(item.title || item.family || 'بدون عنوان')}</div>
          <div class="dp3-keyvals">
            <div class="dp3-kv"><span>تاریخ تحویل عکس</span><b data-pt="due"></b></div>
            <div class="dp3-kv"><span>عکس‌های انتخابی</span><b>${item.selectedPhotoCount == null ? 'ثبت نشده' : E(convertEnglishToPersianNumbers(item.selectedPhotoCount)) + ' عکس'}</b></div>
            <div class="dp3-kv"><span>عنوان مشتری</span><b>${E(item.family || '—')}</b></div>
            <div class="dp3-kv"><span>ثبت‌کننده پروژه</span><b>${E(item.creator || '—')}</b></div>
          </div>
          <div class="pt-summary"></div>
          <div class="dp3-card-foot">تاریخ و ساعت ثبت: ${E(convertEnglishToPersianNumbers(regDate))}</div>
          <div class="dp3-card-actions">
            <button type="button" data-pt-action="toggle" data-help-target="dp-times" aria-expanded="false">تایم‌ها و کدها</button>
            <button type="button" onclick="PhotoV3.notes(event,this.closest('.project-card').dataset.id)" aria-label="مشاهده توضیحات طراح">توضیحات طراح</button>
            <button type="button" onclick="PhotoV3.newLog(event,this.closest('.project-card').dataset.id)" aria-label="ثبت لاگ پروژه">ثبت لاگ</button>
          </div>
          <div class="pt-panel" hidden aria-live="polite"></div>`;
        return ProcessTimes.paint(card, item);
    };
    window.createColumn = function (statusKey, label, items) {
        const col = document.createElement('section');
        col.className='kanban-column';
        col.dataset.status=statusKey;
        const status = (typeof statuses !== 'undefined' ? statuses : []).find(s => s.key === statusKey) || {};
        const rawColor = String(status.color || '').trim();
        const headerColor = /^(#[0-9a-fA-F]{3,8}|rgb\([\d,. %]+\)|rgba\([\d,. %]+\))$/.test(rawColor) ? rawColor : '#495cde';
        const canSms = typeof isLoginedUserStaffTeam === 'function' && isLoginedUserStaffTeam();
        col.innerHTML = `<div class="kanban-header">
           <div class="dp3-status-heading"><h5>${E(label)}</h5><span class="dp3-count">${items.length}</span></div>
           ${canSms ? '<button type="button" class="dp3-sms">ارسال پیامک به این مرحله</button>' : ''}
           <div class="dp3-col-tools">
             <select aria-label="مرتب‌سازی مستقل مرحله" class="sort-select"><option value="newest">جدیدترین پروژه</option><option value="oldest">قدیمی‌ترین پروژه</option><option value="nearDeadline">نزدیک‌ترین تحویل</option><option value="code">کد پروژه</option></select>
             <select aria-label="تعداد نمایش در این مرحله" class="limit-select"><option value="50">نمایش ۵۰ پروژه</option><option value="100">نمایش ۱۰۰ پروژه</option><option value="500">نمایش ۵۰۰ پروژه</option><option value="-1">نمایش همه</option></select>
           </div></div>
           <div class="kanban-content"><div class="project-list" data-status="${E(statusKey)}"></div><p class="dp3-smaller dp3-col-limit-hint"></p></div>`;
        col.querySelector('.kanban-header').style.backgroundColor = headerColor;
        col.querySelector('.dp3-sms')?.addEventListener('click', () => window.openSMSModal(statusKey));
        const update = () => refreshColumnItems(col,statusKey,col.querySelector('.sort-select').value, Number(col.querySelector('.limit-select').value));
        col.querySelector('.sort-select').addEventListener('change',update);
        col.querySelector('.limit-select').addEventListener('change',update);
        update();
        return col;
    };
    window.reloadColumnHeader = function (statusKey) {
        const col = [...document.querySelectorAll('.kanban-column')].find(c => c.dataset.status === String(statusKey));
        if (!col) return;
        refreshColumnItems(col, statusKey, col.querySelector('.sort-select').value, Number(col.querySelector('.limit-select').value));
    };
    const originalLoadPageAsync = window.loadPageAsync;
    if (typeof originalLoadPageAsync === 'function') {
        window.loadPageAsync = async function (isReload) {
            const board = D('kanban-container');
            if (!Array.isArray(statuses) || !statuses.length) {
                if (board) board.replaceChildren();
                D('dp3-no-steps').hidden = false;
                return;
            }
            D('dp3-no-steps').hidden = true;
            await originalLoadPageAsync(isReload);
            const cols = D('kanban-container')?.querySelectorAll('.kanban-column') || [];
            const label = D('dp3-stage-summary');
            if (label) label.textContent = `${cols.length} مرحله · ${ProcessBoard.sum()} پروژه`;
        };
    }
    const originalChecklistSetup = window.setupChecklistModal;
    let checklistWasSetup = false;
    if (typeof originalChecklistSetup === 'function') {
        window.setupChecklistModal = function () {
            if (checklistWasSetup) return;
            checklistWasSetup = true;
            originalChecklistSetup();
        };
    }
    window.PhotoV3 = {
        notes(event, projectId) {
            event?.stopPropagation();
            const root = D('photoV3NotesModal'); const content=D('photoV3NotesBody');
            if (!root || !content) return;
            content.textContent='در حال دریافت توضیحات طراح…';
            bootstrap.Modal.getOrCreateInstance(root).show();
            ajaxGet('/ProjectWorker/GetAllWorkerDesc?ProjectId=' + encodeURIComponent(projectId), res => {
                content.replaceChildren();
                if (!res || !res.success) {content.textContent=res?.message || 'خطا در دریافت توضیحات';return;}
                const logs = Array.isArray(res.data) ? res.data : [];
                if (!logs.length) {content.textContent='توضیحی برای این پروژه ثبت نشده است.';return;}
                logs.forEach(log => {
                    const article=document.createElement('article');article.className='dp3-note-item';
                    const meta=document.createElement('div');meta.className='meta';meta.textContent=`${log.creator || 'ثبت‌کننده نامشخص'} · ${log.createTime || ''}`;
                    const p=document.createElement('p');p.textContent=log.desc || '—';
                    article.append(meta,p);content.appendChild(article);
                });
            }, () => {content.textContent='خطا در ارتباط با سرویس توضیحات.';});
        },
        newLog(event, projectId) {
            event?.stopPropagation();
            window.openLogsModal(projectId); // Existing logs UI and /ProjectWorker/CreateWorkerDesc API.
            setTimeout(() => D('newLogText')?.focus(),200);
        },
        toggleAdvanced() {
            const root=D('dp3-page');if (!root)return;
            const state=root.classList.toggle('dp3-filters-expanded');
            const btn=D('dp3-mobile-more');if(btn){btn.textContent=state?'بستن فیلترهای بیشتر':'فیلترهای بیشتر';btn.setAttribute('aria-expanded',String(state));}
        }
    };
    document.addEventListener('DOMContentLoaded', () => {
        try {
            if (typeof isLoginedUserStaffTeam === 'function' && !isLoginedUserStaffTeam()) {
                scoped('.dp3-designer-wrapper')?.classList.add('dp3-designer-filter-hidden');
            }
        } catch (_) { /* Keep current backend permission checks. */ }
        const btn = D('photoProcess_familyButton');if(btn) btn.type='button';
        D('dp3-mobile-more')?.addEventListener('click',window.PhotoV3.toggleAdvanced);
    });
})();
