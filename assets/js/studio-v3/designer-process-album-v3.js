/* Designer Album V3. UI only: existing ASPX globals, IDs and backend API contracts stay unchanged. */
(function () {
  'use strict';
  const el = id => document.getElementById(id);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  ProcessTimes.use('album');
  const preferences = new Map();
  const safeColor = value => /^(#[\da-fA-F]{3,8}|rgba?\([\d., %]+\))$/.test(String(value||'').trim()) ? String(value).trim() : '#475be0';
  function projectDate(item) {return String(item.creationDate||item.date||'');}
  function columnUpdate(col,key) {
    const pref=preferences.get(key)||{sort:'newest',limit:50};
    const all=Array.isArray(kanbanData[key])?kanbanData[key]:[];
    const onlyLate=el('ev3-only-overdue')?.checked===true;
    const list=all.slice();
    const compareDate = (a,b)=>projectDate(a).localeCompare(projectDate(b));
    if(pref.sort==='oldest')list.sort(compareDate);
    else if(pref.sort==='nearDeadline')list.sort((a,b)=>(a.deliveryDate||'9999').localeCompare(b.deliveryDate||'9999'));
    else if(pref.sort==='code')list.sort((a,b)=>String(a.code||'').localeCompare(String(b.code||''),'fa',{numeric:true}));
    else list.sort((a,b)=>compareDate(b,a));
    ProjectReturns.first(list);
    const wrap=col.querySelector('.project-list');if(!wrap)return;
    wrap.replaceChildren();
    if(!list.length) {
      wrap.classList.add('empty-dropzone');
      const span=document.createElement('span');span.textContent=onlyLate?'پروژه‌ای با تحویل گذشته در این مرحله پیدا نشد.':'پروژه‌ای در این مرحله وجود ندارد.';wrap.append(span);
    } else {
      wrap.classList.remove('empty-dropzone');
      list.slice(0,pref.limit===-1?list.length:pref.limit).forEach(item=>wrap.appendChild(window.createCard(item)));
    }
    const total=ProcessBoard.total(key);
    const count=col.querySelector('.ev3-count');if(count)count.textContent=String(total);
    const hint=col.querySelector('.ev3-col-limit-hint');if(hint)hint.textContent=`نمایش ${Math.min(list.length,pref.limit===-1?list.length:pref.limit)} از ${total}`;
    const loading=ProcessBoard.sync(key,pref.sort,pref.limit,()=>columnUpdate(col,key),()=>{if(hint)hint.textContent='دریافت پروژه‌ها ناموفق بود.';});
    if(loading&&hint)hint.textContent='در حال دریافت پروژه‌ها…';
  }
  /* What was entered about the album of each time. An API older than 2026-12-29 sends no `albums`; then nothing is drawn. */
  function albumDetails(item) {
    const box=document.createElement('div');box.className='al-list';
    const albums=Array.isArray(item.albums)?item.albums:null;
    if(!albums){box.hidden=true;return box;}
    const add=(parent,tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;parent.append(node);return node;};
    const shown=value=>value===null||value===undefined||String(value).trim()===''?'—':convertEnglishToPersianNumbers(value);
    if(!albums.length){add(box,'p','al-empty','اطلاعات آلبوم ثبت نشده است.');return box;}
    const times=[...new Set(albums.map(x=>x.timeId))];
    albums.forEach(album=>{
      const block=add(box,'section','al-album'),head=add(block,'div','al-head');
      add(head,'b','',times.length>1?'آلبوم تایم '+convertEnglishToPersianNumbers(times.indexOf(album.timeId)+1):'اطلاعات آلبوم');
      if(times.length>1&&album.date)add(head,'span','',convertEnglishToPersianNumbers(album.date));
      const list=add(block,'dl','al-fields');
      [['نوع آلبوم',album.type],['سایز',album.size],['تعداد برگ',album.pageCount],['برگ اضافی',album.extraPageCount]].forEach(([label,value])=>{
        const field=add(list,'div','');add(field,'dt','',label);add(field,'dd','',shown(value));
      });
      if(album.designer)add(block,'p','al-line','طراح: '+album.designer);
      if(album.description&&album.description.trim())add(block,'p','al-line al-note',album.description.trim());
    });
    return box;
  }
  // Global function overrides keep the original loadPageAsync / Sortable transition API intact.
  window.createCard = function(item) {
    const card=document.createElement('article');card.className='project-card'+(item.debt?' debtor':'');
    card.setAttribute('data-id',String(item.id??''));card.setAttribute('status-id',String(item.statusId??''));
    card.draggable=true;
    const reg=[item.creationDate,item.creationTime].filter(Boolean).join(' · ')||'نامشخص';
    const val = v => esc(v === null || v === undefined || v === '' ? '—' : v);
    card.innerHTML=`<div class="ev3-card-top"><b class="ev3-project-code">${val(item.code)}</b><span class="ev3-card-tag" data-pt="tag" data-label="طراحی آلبوم"></span></div>
      <div class="ev3-card-title">${val(item.family||item.title||'عنوان مشتری نامشخص')}</div>
      <div class="ev3-card-keyvals-wide">
        <div class="ev3-kv"><span>تاریخ تحویل آلبوم</span><b data-pt="due"></b></div>
        <div class="ev3-kv"><span>ثبت‌کننده پروژه</span><b>${val(item.creator)}</b></div>
      </div>
      <div class="al-list"></div>
      <div class="pt-summary"></div>
      <div class="ev3-card-foot">تاریخ و ساعت ثبت: ${val(convertEnglishToPersianNumbers(reg))}</div>
      <div class="ev3-card-actions">
        <button type="button" data-pt-action="toggle" data-help-target="da-times" aria-expanded="false">تایم‌ها و آلبوم‌ها</button>
        <button type="button" id="btn-desc-${esc(item.id)}" onclick="AlbumV3.log(event,this.closest('.project-card').dataset.id)">ثبت لاگ</button>
      </div><div class="pt-panel" hidden aria-live="polite"></div>`;
    card.querySelector('.al-list').replaceWith(albumDetails(item));
    return ProcessTimes.paint(card,item);
  };
  window.createColumn = function(statusKey,label,items) {
    const key=String(statusKey), col=document.createElement('section');col.className='kanban-column';col.dataset.status=key;
    const step=Array.isArray(statuses)?statuses.find(x=>String(x.key)===key):null;
    const pref=preferences.get(key)||{sort:'newest',limit:50};preferences.set(key,pref);
    const allowSMS=typeof isLoginedUserStaffTeam==='function' && isLoginedUserStaffTeam();
    col.innerHTML=`<div class="kanban-header"><div class="ev3-status-heading"><h5>${esc(label)}</h5><span class="ev3-count">${items.length}</span></div>
      ${allowSMS?'<button class="ev3-sms" type="button">ارسال پیامک به این مرحله</button>':''}
      <div class="ev3-col-tools"><select class="sort-select" aria-label="مرتب‌سازی همین مرحله">
        <option value="newest">جدیدترین پروژه</option><option value="oldest">قدیمی‌ترین پروژه</option><option value="nearDeadline">نزدیک‌ترین تحویل</option><option value="code">کد پروژه</option></select>
        <select class="limit-select" aria-label="تعداد نمایش همین مرحله">
        <option value="50">نمایش ۵۰ پروژه</option><option value="100">نمایش ۱۰۰ پروژه</option><option value="500">نمایش ۵۰۰ پروژه</option><option value="-1">نمایش همه</option></select></div></div>
      <div class="kanban-content"><div class="project-list" data-status="${esc(key)}"></div><p class="ev3-smaller ev3-col-limit-hint"></p></div>`;
    col.querySelector('.kanban-header').style.backgroundColor=safeColor(step?.color);
    col.querySelector('.ev3-sms')?.addEventListener('click',()=>window.openSMSModal(key));
    col.querySelector('.sort-select').value=pref.sort;col.querySelector('.limit-select').value=String(pref.limit);
    col.querySelector('.sort-select').addEventListener('change',e=>{pref.sort=e.target.value;columnUpdate(col,key);});
    col.querySelector('.limit-select').addEventListener('change',e=>{pref.limit=Number(e.target.value);columnUpdate(col,key);});
    columnUpdate(col,key);return col;
  };
  window.reloadColumnHeader=function(key){
    const col=Array.from(document.querySelectorAll('.kanban-column')).find(x=>x.dataset.status===String(key));
    if(col)columnUpdate(col,String(key));
  };
  const legacyLoad=window.loadPageAsync;
  if(typeof legacyLoad==='function')window.loadPageAsync=async function(reload) {
    const board=el('kanban-container');
    if(!Array.isArray(statuses)||statuses.length===0) {
      board?.replaceChildren();const n=el('ev3-no-steps');if(n)n.hidden=false;
      const count=el('ev3-stage-summary');if(count)count.textContent='۰ مرحله';
      return;
    }
    const n=el('ev3-no-steps');if(n)n.hidden=true;
    await legacyLoad(reload);
    const count=el('ev3-stage-summary');if(count)count.textContent=`${statuses.length} مرحله · ${ProcessBoard.sum()} پروژه`;
  };
  // Old loadPageAsync calls setupChecklistModal for each filter; avoid duplicate event handlers.
  const legacyChecklist=window.setupChecklistModal;
  let bound=false;
  if(typeof legacyChecklist==='function')window.setupChecklistModal=function(){if(bound)return;bound=true;return legacyChecklist();};
  window.AlbumV3={
    log(event,projectId){event?.stopPropagation();window.openLogsModal(projectId);},
    more(){const page=el('ev3-page');if(!page)return;const open=page.classList.toggle('ev3-filters-expanded');
      const b=el('ev3-mobile-more');if(b){b.textContent=open?'بستن فیلترهای بیشتر':'فیلترهای بیشتر';b.setAttribute('aria-expanded',String(open));}}
  };
  document.addEventListener('DOMContentLoaded',()=>{
    // Preserve the pre-existing permission check; this only hides UI, not server privileges.
    try{if(typeof isLoginedUserStaffTeam==='function'&&!isLoginedUserStaffTeam())
      el('ev3-page')?.querySelector('.ev3-album-designer-wrapper')?.classList.add('ev3-album-designer-filter-hidden');}catch(_){}
    const select=el('photoProcess_familyButton');if(select)select.type='button';
    el('ev3-mobile-more')?.addEventListener('click',window.AlbumV3.more);
  });
})();
