/* Designer Process Photo V3 — presentation layer; does not alter existing API routes/IDs. */
(function () {
    'use strict';
    const E = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const D = id => document.getElementById(id);
    const first = (obj, keys) => {
        for (const k of keys) if (obj && obj[k] !== undefined && obj[k] !== null && obj[k] !== '') return obj[k];
        return null;
    };
    const digits = s => String(s == null ? '' : s).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    const normJalali = val => {
        if (val == null || val === '') return null;
        let s = digits(String(val)).trim();
        const m = s.match(/(1[34]\d{2})\D?([01]?\d)\D?([0-3]?\d)/);
        if (m) return m[1] + m[2].padStart(2,'0') + m[3].padStart(2,'0');
        const greg = /^20\d\d-\d\d-\d\d/.exec(s);
        if (greg) {
            const date = new Date(greg[0] + 'T12:00:00Z');
            if (!Number.isNaN(date.getTime())) return jalaliOf(date);
        }
        return null;
    };
    const jalaliOf = date => {
        try {
            const fmt = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'});
            const parts = Object.fromEntries(fmt.formatToParts(date).map(x => [x.type, x.value]));
            return parts.year.padStart(4,'0') + parts.month.padStart(2,'0') + parts.day.padStart(2,'0');
        } catch (_) { return ''; }
    };
    const todayJalali = () => jalaliOf(new Date());
    // Field names are candidates only; the uploaded page does not document a delivery-date field.
    const dueValue = item => first(item, ['photoDeliveryDate','photosDeliveryDate','photoDeliveryDateShamsi','deliveryPhotoDate','deliveryDatePhoto','designDeliveryDate','photoDeadline','deliveryDate']);
    const selectedCount = item => first(item, ['selectedPhotoCount','selectedPhotosCount','selectedCountOfPhotos','selectedImageCount','countSelectedPhotos']) ?? (Array.isArray(item.selectedPhotos) ? item.selectedPhotos.length : null);
    const overdue = item => {
        const date = normJalali(dueValue(item));
        return date != null && date < todayJalali();
    };
    const scoped = selector => D('dp3-page')?.querySelector(selector);
    const note = message => { const el = D('dp3-api-warning'); if (!el) return; el.hidden = !message; el.textContent = message || ''; };
    const objStore = new Map();
    let currentFieldWarning = false;
    function refreshColumnItems(col, statusKey, order, limit) {
        const list = col.querySelector('.project-list');
        if (!list) return;
        const all = Array.isArray(kanbanData[statusKey]) ? kanbanData[statusKey] : [];
        const onlyLate = D('dp3-only-overdue')?.checked === true;
        let data = onlyLate ? all.filter(overdue) : all.slice();
        if (order === 'oldest') data.sort((a,b) => String(a.creationDate || a.date || '').localeCompare(String(b.creationDate || b.date || '')));
        else if (order === 'newest') data.sort((a,b) => String(b.creationDate || b.date || '').localeCompare(String(a.creationDate || a.date || '')));
        else if (order === 'nearDeadline') data.sort((a,b) => (normJalali(dueValue(a)) || '99999999').localeCompare(normJalali(dueValue(b)) || '99999999'));
        else if (order === 'code') data.sort((a,b) => String(a.code || '').localeCompare(String(b.code || ''), 'fa', {numeric:true}));
        const max = limit === -1 ? data.length : Math.max(1,limit || 50);
        list.replaceChildren();
        if (!data.length) {
            list.classList.add('empty-dropzone');
            const msg = document.createElement('div'); msg.className='dp3-skeleton'; msg.textContent = onlyLate ? 'پروژه معوقِ قابل تشخیص در این مرحله وجود ندارد' : 'پروژه‌ای در این مرحله نیست';
            list.append(msg);
        } else {
            list.classList.remove('empty-dropzone');
            data.slice(0,max).forEach(item => list.appendChild(window.createCard(item)));
        }
        const count = col.querySelector('.dp3-count');
        const total = ProcessBoard.total(statusKey);
        if (count) count.textContent = onlyLate ? (data.length + ' / ' + total) : String(total);
        const hint = col.querySelector('.dp3-col-limit-hint');
        if (hint) hint.textContent = `نمایش ${Math.min(max,data.length)} از ${onlyLate ? data.length : total}`;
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
        const dueRaw = dueValue(item);
        const count = selectedCount(item);
        const isOverdue = overdue(item);
        const tag = isOverdue ? '<span class="dp3-card-tag overdue">تحویل گذشته</span>' : item.urgent ? '<span class="dp3-card-tag urgent">فوری</span>' : '<span class="dp3-card-tag">پروژه</span>';
        const regDate = [item.creationDate || '',item.creationTime || ''].filter(Boolean).join(' · ') || 'نامشخص';
        card.innerHTML = `
          <div class="dp3-card-top"><b class="dp3-project-code">${E(item.code || '—')}</b>${tag}</div>
          <div class="dp3-card-title">${E(item.title || item.family || 'بدون عنوان')}</div>
          <div class="dp3-keyvals">
            <div class="dp3-kv"><span>تاریخ تحویل عکس</span><b>${E(dueRaw || 'مشخص نیست')}</b></div>
            <div class="dp3-kv"><span>عکس‌های انتخابی</span><b>${count == null ? 'نامشخص' : E(count) + ' عکس'}</b></div>
            <div class="dp3-kv"><span>عنوان مشتری</span><b>${E(item.family || '—')}</b></div>
            <div class="dp3-kv"><span>ثبت‌کننده پروژه</span><b>${E(item.creator || '—')}</b></div>
          </div>
          <div class="dp3-card-foot">تاریخ و ساعت ثبت: ${E(regDate)}</div>
          <div class="dp3-card-actions">
            <button type="button" onclick="PhotoV3.codes(event,this,this.closest('.project-card').dataset.id)" aria-label="نمایش کد عکس‌های پروژه">کد عکس‌ها</button>
            <button type="button" onclick="PhotoV3.notes(event,this.closest('.project-card').dataset.id)" aria-label="مشاهده توضیحات طراح">توضیحات طراح</button>
            <button type="button" onclick="PhotoV3.newLog(event,this.closest('.project-card').dataset.id)" aria-label="ثبت لاگ پروژه">ثبت لاگ</button>
          </div>
          <div class="dp3-photo-codes" hidden aria-live="polite"></div>`;
        return card;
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
                note('');
                return;
            }
            D('dp3-no-steps').hidden = true;
            await originalLoadPageAsync(isReload);
            const all = Object.values(kanbanData).flat();
            const unknown = all.filter(x => normJalali(dueValue(x)) == null).length;
            const late = D('dp3-only-overdue')?.checked;
            if (late && all.length && unknown === all.length) {
                // Avoid implying there are zero late projects when required data was never returned.
                note('تاریخ تحویل عکس در پاسخ فعلی API پروژه‌ها موجود نیست یا قابل تشخیص نیست؛ فیلتر «تحویل‌گذشته» بدون این اطلاعات نمی‌تواند نتیجه قطعی بدهد.');
            } else if (late && unknown > 0) {
                note(`تاریخ تحویل ${unknown} پروژه در پاسخ API مشخص نیست؛ این پروژه‌ها از نتیجه فیلتر تحویل‌گذشته حذف شده‌اند.`);
            } else note('');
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
    const photoCache = new Map();
    window.PhotoV3 = {
        codes(event, btn, projectId) {
            event?.stopPropagation();
            const box = btn.closest('.project-card')?.querySelector('.dp3-photo-codes');
            if (!box) return;
            if (!box.hidden) {box.hidden=true;return;}
            box.hidden = false;
            box.textContent='در حال دریافت کد عکس‌ها…';
            const show = data => {
                box.replaceChildren();
                if (!data?.length) {box.textContent='برای این پروژه کد عکسی ثبت نشده است.';return;}
                const head=document.createElement('b');head.textContent = `کد عکس‌ها (${data.length})`;
                const list=document.createElement('div');list.className='dp3-codes-list';
                data.forEach(photo => {const chip=document.createElement('span');chip.className='dp3-code';chip.textContent=String(photo.title || photo.code || 'بدون کد');list.appendChild(chip);});
                box.append(head,list);
            };
            if (photoCache.has(projectId)) {show(photoCache.get(projectId));return;}
            ajaxGet('/Project/GetPhotos?ProjectId=' + encodeURIComponent(projectId), res => {
                if (!res || !res.success) { box.textContent = res?.message || 'دریافت کد عکس‌ها ناموفق بود.'; return; }
                const photos=Array.isArray(res.data)?res.data:[];
                photoCache.set(projectId, photos);show(photos);
            }, () => {box.textContent='ارتباط برای دریافت کد عکس‌ها برقرار نشد.';});
        },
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
        D('dp3-only-overdue')?.addEventListener('change',()=>{ /* Applied only on Apply Filter */ });
        D('dp3-mobile-more')?.addEventListener('click',window.PhotoV3.toggleAdvanced);
    });
})();
