/* Editor Video V3. Presentation only; original WebForms IDs and API routes remain intact. */
(function () {
  'use strict';
  const byId = id => document.getElementById(id);
  const escapeHtml = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  ProcessTimes.use('video');
  const preferences=new Map();
  function updateColumn(col,key) {
    const pref=preferences.get(key)||{sort:'newest',limit:50};
    const all=Array.isArray(kanbanData[key])?kanbanData[key]:[];
    const onlyLate=byId('ev3-only-overdue')?.checked===true;
    const list=all.slice();
    if (pref.sort==='oldest')list.sort((a,b)=>String(a.creationDate||a.date||'').localeCompare(String(b.creationDate||b.date||'')));
    else if(pref.sort==='nearDeadline')list.sort((a,b)=>(a.deliveryDate||'9999').localeCompare(b.deliveryDate||'9999'));
    else if(pref.sort==='code')list.sort((a,b)=>String(a.code??'').localeCompare(String(b.code??''),'fa',{numeric:true}));
    else list.sort((a,b)=>String(b.creationDate||b.date||'').localeCompare(String(a.creationDate||a.date||'')));
    ProjectReturns.first(list);
    const container=col.querySelector('.project-list');if(!container)return;
    container.replaceChildren();
    if(!list.length){
      container.classList.add('empty-dropzone');
      const empty=document.createElement('span');empty.textContent=onlyLate?'پروژه‌ای با تاریخ تحویل گذشته در این مرحله یافت نشد.':'پروژه‌ای در این مرحله وجود ندارد.';container.append(empty);
    }else{
      container.classList.remove('empty-dropzone');
      list.slice(0,pref.limit===-1?list.length:pref.limit).forEach(item=>container.appendChild(window.createCard(item)));
    }
    const total=ProcessBoard.total(key);
    const count=col.querySelector('.ev3-count');if(count)count.textContent=String(total);
    const hint=col.querySelector('.ev3-col-limit-hint');if(hint)hint.textContent=`نمایش ${Math.min(list.length,pref.limit===-1?list.length:pref.limit)} از ${total}`;
    const loading=ProcessBoard.sync(key,pref.sort,pref.limit,()=>updateColumn(col,key),()=>{if(hint)hint.textContent='دریافت پروژه‌ها ناموفق بود.';});
    if(loading&&hint)hint.textContent='در حال دریافت پروژه‌ها…';
  }
  window.createCard=function (item) {
    const card=document.createElement('article');card.className='project-card'+(item.debt?' debtor':'');card.draggable=true;
    card.setAttribute('data-id',String(item.id??''));card.setAttribute('status-id',String(item.statusId??''));
    const reg=[item.creationDate,item.creationTime].filter(Boolean).join(' · ')||'نامشخص';
    card.innerHTML=`<div class="ev3-card-top"><b class="ev3-project-code">${escapeHtml(item.code||'—')}</b><span class="ev3-card-tag" data-pt="tag" data-label="پروژه فیلم"></span></div>
      <div class="ev3-card-title">${escapeHtml(item.family||item.title||'عنوان مشتری نامشخص')}</div>
      <div class="ev3-keyvals">
       <div class="ev3-kv"><span>تاریخ تحویل فیلم</span><b data-pt="due"></b></div>
       <div class="ev3-kv"><span>ثبت‌کننده پروژه</span><b>${escapeHtml(item.creator||'—')}</b></div>
      </div><div class="pt-summary"></div><div class="ev3-card-foot">ثبت پروژه: ${escapeHtml(convertEnglishToPersianNumbers(reg))}</div>
      <div class="ev3-card-actions"><button type="button" data-pt-action="toggle" data-help-target="ev-times" aria-expanded="false">تایم‌ها و فیلم‌ها</button>
      <button type="button" onclick="VideoV3.log(event,this.closest('.project-card').dataset.id)">ثبت لاگ</button></div>
      <div class="pt-panel" hidden aria-live="polite"></div>`;
    return ProcessTimes.paint(card,item);
  };
  window.createColumn=function (statusKey,label,items) {
    const key=String(statusKey);const col=document.createElement('section');col.className='kanban-column';col.dataset.status=key;
    const status=(typeof statuses !== 'undefined'?statuses:[]).find(s=>String(s.key)===key)||{};
    const raw=String(status.color||'').trim();const color=/^(#[0-9a-fA-F]{3,8}|rgba?\([\d,. %]+\))$/.test(raw)?raw:'#4557de';
    const allowSms=typeof isLoginedUserStaffTeam==='function'&&isLoginedUserStaffTeam();
    const pref=preferences.get(key)||{sort:'newest',limit:50};preferences.set(key,pref);
    col.innerHTML=`<div class="kanban-header"><div class="ev3-status-heading"><h5>${escapeHtml(label)}</h5><span class="ev3-count">${items.length}</span></div>
    ${allowSms?'<button class="ev3-sms" type="button">ارسال پیامک به این مرحله</button>':''}
    <div class="ev3-col-tools"><select class="sort-select" aria-label="مرتب‌سازی همین مرحله">
      <option value="newest">جدیدترین پروژه</option><option value="oldest">قدیمی‌ترین پروژه</option><option value="nearDeadline">نزدیک‌ترین تحویل</option><option value="code">کد پروژه</option></select>
      <select class="limit-select" aria-label="تعداد نمایش همین مرحله"><option value="50">نمایش ۵۰ پروژه</option><option value="100">نمایش ۱۰۰ پروژه</option><option value="500">نمایش ۵۰۰ پروژه</option><option value="-1">نمایش همه</option></select></div></div>
    <div class="kanban-content"><div class="project-list" data-status="${escapeHtml(key)}"></div><p class="ev3-smaller ev3-col-limit-hint"></p></div>`;
    col.querySelector('.kanban-header').style.backgroundColor=color;
    col.querySelector('.ev3-sms')?.addEventListener('click',()=>window.openSMSModal(key));
    col.querySelector('.sort-select').value=pref.sort;col.querySelector('.limit-select').value=String(pref.limit);
    col.querySelector('.sort-select').addEventListener('change', e=>{pref.sort=e.target.value;updateColumn(col,key)});
    col.querySelector('.limit-select').addEventListener('change', e=>{pref.limit=Number(e.target.value);updateColumn(col,key)});
    updateColumn(col,key);return col;
  };
  window.reloadColumnHeader=function(key){
    const col=[...document.querySelectorAll('.kanban-column')].find(x=>x.dataset.status===String(key));
    if(col)updateColumn(col,String(key));
  };
  const baseLoad=window.loadPageAsync;
  if(typeof baseLoad==='function')window.loadPageAsync=async function(reload){
    const board=byId('kanban-container');
    if(!Array.isArray(statuses)||!statuses.length){
      board?.replaceChildren();byId('ev3-no-steps').hidden=false;
      const lab=byId('ev3-stage-summary');if(lab)lab.textContent='۰ مرحله';
      return;
    }
    byId('ev3-no-steps').hidden=true;
    await baseLoad(reload);
    const lab=byId('ev3-stage-summary');if(lab)lab.textContent=`${statuses.length} مرحله · ${ProcessBoard.sum()} پروژه`;
  };
  // Legacy loadPageAsync calls this on every filter refresh. Avoid duplicate submit listeners.
  const baseChecklist=window.setupChecklistModal;let checklistBound=false;
  if(typeof baseChecklist==='function')window.setupChecklistModal=function(){if(checklistBound)return;checklistBound=true;return baseChecklist();};
  window.VideoV3={
    log(event,projectId){event?.stopPropagation();window.openLogsModal(projectId);},
    toggleMore(){const root=byId('ev3-page');if(!root)return;const expanded=root.classList.toggle('ev3-filters-expanded');const btn=byId('ev3-mobile-more');if(btn){btn.textContent=expanded?'بستن فیلترهای بیشتر':'فیلترهای بیشتر';btn.setAttribute('aria-expanded',String(expanded));}}
  };
  document.addEventListener('DOMContentLoaded',()=>{
    try{if(typeof isLoginedUserStaffTeam==='function'&&!isLoginedUserStaffTeam())byId('ev3-page')?.querySelector('.ev3-editor-wrapper')?.classList.add('ev3-editor-filter-hidden');}catch(_){}
    const select=byId('videoProcess_familyButton');if(select)select.type='button';
    byId('ev3-mobile-more')?.addEventListener('click',window.VideoV3.toggleMore);
  });
})();
