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
    window.createCard = ProcessTimes.card;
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
