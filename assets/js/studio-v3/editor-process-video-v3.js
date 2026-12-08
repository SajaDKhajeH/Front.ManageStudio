/* Editor Video V3. Presentation only; original WebForms IDs and API routes remain intact. */
(function () {
  'use strict';
  const byId = id => document.getElementById(id);
  const escapeHtml = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const first = (obj, names) => { for (const n of names) if(obj && obj[n] !== undefined && obj[n] !== null && obj[n] !== '') return obj[n]; return null; };
  const digitize = value => String(value == null ? '' : value).replace(/[۰-۹]/g, c => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g, c => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
  const jalaliOf = date => { try {
    const parts = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
    const o=Object.fromEntries(parts.map(p=>[p.type,p.value]));
    return o.year.padStart(4,'0')+o.month.padStart(2,'0')+o.day.padStart(2,'0');
  } catch(_) {return null;} };
  function normDate(value) {
    if (value == null || value === '') return null;
    const s=digitize(value).trim();
    const jal=s.match(/\b(1[34]\d{2})\D{0,2}([01]?\d)\D{0,2}([0-3]?\d)\b/);
    if (jal) return jal[1]+jal[2].padStart(2,'0')+jal[3].padStart(2,'0');
    const iso=s.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
    if (iso) {const d=new Date(`${iso[1]}-${iso[2]}-${iso[3]}T12:00:00Z`);return Number.isNaN(d.valueOf())?null:jalaliOf(d);}
    return null;
  }
  const today = () => jalaliOf(new Date());
  // These are potential fields only, not a verified API schema.
  const filmTitleCandidates = ['filmTitle','videoTitle','videoTitles','filmTitles','videosTitle','filmsTitle'];
  const dateFields = ['videoDeliveryDate','filmDeliveryDate','videoDeliveryDateShamsi','filmDeliveryDateShamsi','deliveryVideoDate','deliveryFilmDate','filmDeadline','videoDeadline','deliveryDate','projectVideoDeliveryDate'];
  const filmArray = item => first(item,['videos','films','projectVideos','projectFilms']);
  function filmItems(item) {const v=filmArray(item);return Array.isArray(v)?v:[];}
  function dueRaw(item) {
    const direct=first(item,dateFields);
    if(direct!==null) return direct;
    const dates=filmItems(item).map(v=>first(v,dateFields)).filter(v=>normDate(v));
    return dates.length ? dates.sort((a,b)=>normDate(a).localeCompare(normDate(b)))[0] : null;
  }
  function dueInfo(item) {
    const all=filmItems(item).map(v=>first(v,dateFields)).filter(v=>normDate(v));
    const direct=first(item,dateFields);
    const d=normDate(direct);
    const dates=all.map(normDate);
    if(d) dates.push(d);
    const nearest=dates.length?dates.sort()[0]:null;
    return {raw:dates.length>1?nearest:(direct||all[0]||null),normal:nearest,overdue:!!nearest&&nearest<today()};
  }
  function filmTitles(item) {
    const embedded=filmItems(item).map(v=>v.title||v.name||v.videoTitle||v.filmTitle).filter(Boolean);
    if(embedded.length)return embedded;
    const raw=first(item,filmTitleCandidates);
    if(Array.isArray(raw))return raw;
    if(typeof raw==='string'&&raw.trim())return [raw];
    return [];
  }
  const preferences=new Map();
  const videoCache=new Map();
  let appliedOverdue=false;
  const note = text => {const el=byId('ev3-api-warning');if(el){el.hidden=!text;el.textContent=text||'';}};
  function updateColumn(col,key) {
    const pref=preferences.get(key)||{sort:'newest',limit:50};
    const all=Array.isArray(kanbanData[key])?kanbanData[key]:[];
    let list=appliedOverdue ? all.filter(x=>dueInfo(x).overdue):all.slice();
    if (pref.sort==='oldest')list.sort((a,b)=>String(a.creationDate||a.date||'').localeCompare(String(b.creationDate||b.date||'')));
    else if(pref.sort==='nearDeadline')list.sort((a,b)=>(dueInfo(a).normal||'99999999').localeCompare(dueInfo(b).normal||'99999999'));
    else if(pref.sort==='code')list.sort((a,b)=>String(a.code??'').localeCompare(String(b.code??''),'fa',{numeric:true}));
    else list.sort((a,b)=>String(b.creationDate||b.date||'').localeCompare(String(a.creationDate||a.date||'')));
    const container=col.querySelector('.project-list');if(!container)return;
    container.replaceChildren();
    if(!list.length){
      container.classList.add('empty-dropzone');
      const empty=document.createElement('span');empty.textContent=appliedOverdue?'پروژه‌ای با تاریخ تحویل گذشته در این مرحله یافت نشد.':'پروژه‌ای در این مرحله وجود ندارد.';container.append(empty);
    }else{
      container.classList.remove('empty-dropzone');
      list.slice(0,pref.limit===-1?list.length:pref.limit).forEach(item=>container.appendChild(window.createCard(item)));
    }
    const total=ProcessBoard.total(key);
    const count=col.querySelector('.ev3-count');if(count)count.textContent=appliedOverdue?`${list.length} / ${total}`:String(total);
    const hint=col.querySelector('.ev3-col-limit-hint');if(hint)hint.textContent=`نمایش ${Math.min(list.length,pref.limit===-1?list.length:pref.limit)} از ${appliedOverdue?list.length:total}`;
    const loading=ProcessBoard.sync(key,pref.sort,pref.limit,()=>updateColumn(col,key),()=>{if(hint)hint.textContent='دریافت پروژه‌ها ناموفق بود.';});
    if(loading&&hint)hint.textContent='در حال دریافت پروژه‌ها…';
  }
  window.createCard=function (item) {
    const card=document.createElement('article');card.className='project-card'+(item.debt?' debtor':'');card.draggable=true;
    card.setAttribute('data-id',String(item.id??''));card.setAttribute('status-id',String(item.statusId??''));
    const due=dueInfo(item);const titles=filmTitles(item);
    const label=due.overdue?'<span class="ev3-card-tag overdue">تحویل گذشته</span>':item.urgent?'<span class="ev3-card-tag urgent">فوری</span>':'<span class="ev3-card-tag">پروژه فیلم</span>';
    const reg=[item.creationDate,item.creationTime].filter(Boolean).join(' · ')||'نامشخص';
    const titlesHtml=titles.length?`<span class="ev3-inline-list">${titles.map(escapeHtml).join('، ')}</span>`:'<span class="ev3-inline-placeholder">برای دیدن فهرست فیلم‌ها، کلید «فیلم‌ها» را بزنید</span>';
    card.innerHTML=`<div class="ev3-card-top"><b class="ev3-project-code">${escapeHtml(item.code||'—')}</b>${label}</div>
      <div class="ev3-card-title">${escapeHtml(item.family||item.title||'عنوان مشتری نامشخص')}</div>
      <div class="ev3-keyvals">
       <div class="ev3-kv"><span>تاریخ تحویل فیلم</span><b class="ev3-card-due">${escapeHtml(due.raw||'مشخص نیست')}</b></div>
       <div class="ev3-kv"><span>ثبت‌کننده پروژه</span><b>${escapeHtml(item.creator||'—')}</b></div>
       <div class="ev3-kv" style="grid-column:1/-1"><span>عناوین فیلم‌های پروژه</span><b class="ev3-card-films">${titlesHtml}</b></div>
      </div><div class="ev3-card-foot">ثبت پروژه: ${escapeHtml(reg)}</div>
      <div class="ev3-card-actions"><button type="button" onclick="VideoV3.films(event,this,this.closest('.project-card').dataset.id)">▤ فیلم‌ها</button>
      <button type="button" onclick="VideoV3.log(event,this.closest('.project-card').dataset.id)">✎ ثبت لاگ</button></div>
      <section class="ev3-video-details" hidden aria-live="polite"></section>`;
    return card;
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
    if(reload)videoCache.clear();
    const board=byId('kanban-container');
    if(!Array.isArray(statuses)||!statuses.length){
      board?.replaceChildren();byId('ev3-no-steps').hidden=false;note('');
      const lab=byId('ev3-stage-summary');if(lab)lab.textContent='۰ مرحله';
      return;
    }
    byId('ev3-no-steps').hidden=true;
    // Determine which original API result actually contains a delivery date. Rebuild after backend fetch.
    appliedOverdue=false;
    await baseLoad(reload);
    const all=Object.values(kanbanData).filter(Array.isArray).flat();
    const checked=byId('ev3-only-overdue')?.checked===true;
    const known=all.filter(x=>!!dueInfo(x).normal).length;
    appliedOverdue=checked&&known>0;
    if(checked&&all.length&&known===0)note('تاریخ تحویل فیلم در پاسخ فعلی API لیست پروژه‌ها وجود ندارد یا قابل تشخیص نیست. فیلتر تحویل‌گذشته اجرا نشد و تمام پروژه‌ها نمایش داده شدند. تاریخ تحویل داخل جزئیات فیلم ممکن است موجود باشد.');
    else if(checked&&known<all.length)note(`تاریخ تحویل ${all.length-known} پروژه در لیست API مشخص نیست؛ فیلتر فقط روی ${known} پروژه دارای تاریخ قابل تشخیص اعمال شده است.`);
    else note('');
    if(checked&&known>0){[...board.querySelectorAll('.kanban-column')].forEach(col=>updateColumn(col,col.dataset.status));}
    const lab=byId('ev3-stage-summary');if(lab)lab.textContent=`${statuses.length} مرحله · ${ProcessBoard.sum()} پروژه`;
  };
  // Legacy loadPageAsync calls this on every filter refresh. Avoid duplicate submit listeners.
  const baseChecklist=window.setupChecklistModal;let checklistBound=false;
  if(typeof baseChecklist==='function')window.setupChecklistModal=function(){if(checklistBound)return;checklistBound=true;return baseChecklist();};
  function renderVideos(container,videos,card){
    container.replaceChildren();
    if(!videos.length){container.textContent='هنوز فیلمی برای این پروژه ثبت نشده است.';return;}
    const head=document.createElement('strong');head.textContent=`فیلم‌های پروژه (${videos.length})`;container.append(head);
    videos.forEach((v,i)=>{
      const row=document.createElement('div');row.className='ev3-film-row';
      const title=document.createElement('b');title.className='ev3-film-title';title.textContent=String(v.title||v.name||`فیلم ${i+1}`);row.append(title);
      if(v.desc||v.description){const desc=document.createElement('div');desc.className='ev3-film-desc';desc.textContent=String(v.desc||v.description);row.append(desc);}
      const fields=[
        ['تدوینگر', first(v,['editorName','editorTitle','editor','editorFullName'])],
        ['تاریخ تحویل', first(v,dateFields)],
        ['مدت فیلم‌برداری (دقیقه)', first(v,['shootingMinutes','filmingDuration','filmRecordDuration'])],
        ['مدت فیلم نهایی (دقیقه)', first(v,['finalFilmMinutes','finalDuration','filmFinalDuration'])],
        ['تعداد کلیپ', first(v,['clipsCount','clipCount','numberOfClips'])]
      ];
      fields.forEach(([title,value])=>{if(value!==null){const sub=document.createElement('div');sub.className='ev3-film-date';sub.textContent=title+': '+String(value);row.append(sub);}});
      container.append(row);
    });
    // Also populate card's title preview with the existing GetVideos API response.
    const summary=card?.querySelector('.ev3-card-films');if(summary){summary.replaceChildren();const t=document.createElement('span');t.className='ev3-inline-list';t.textContent=videos.map(v=>v.title||v.name||'فیلم بدون عنوان').join('، ');summary.append(t);}
    const dates=videos.map(v=>first(v,dateFields)).filter(v=>normDate(v));
    if(dates.length && card){const due=card.querySelector('.ev3-card-due');if(due)due.textContent=String(dates.sort((a,b)=>normDate(a).localeCompare(normDate(b)))[0]);}
  }
  window.VideoV3={
    films(event,button,projectId){
      event?.stopPropagation();const card=button.closest('.project-card');const target=card?.querySelector('.ev3-video-details');if(!target)return;
      if(!target.hidden){target.hidden=true;button.setAttribute('aria-expanded','false');return;}
      target.hidden=false;button.setAttribute('aria-expanded','true');target.textContent='در حال دریافت اطلاعات فیلم‌ها…';
      if(videoCache.has(projectId)){renderVideos(target,videoCache.get(projectId),card);return;}
      ajaxGet('/Project/GetVideos?ProjectId='+encodeURIComponent(projectId),res=>{
        if(!res||!res.success){target.textContent=res?.message||'امکان دریافت فیلم‌های پروژه وجود ندارد.';return;}
        const rows=Array.isArray(res.data)?res.data:[];videoCache.set(projectId,rows);renderVideos(target,rows,card);
      },()=>{target.textContent='خطا در ارتباط با سرویس فیلم‌های پروژه.';});
    },
    log(event,projectId){event?.stopPropagation();window.openLogsModal(projectId);},
    toggleMore(){const root=byId('ev3-page');if(!root)return;const expanded=root.classList.toggle('ev3-filters-expanded');const btn=byId('ev3-mobile-more');if(btn){btn.textContent=expanded?'بستن فیلترهای بیشتر':'فیلترهای بیشتر';btn.setAttribute('aria-expanded',String(expanded));}}
  };
  document.addEventListener('DOMContentLoaded',()=>{
    try{if(typeof isLoginedUserStaffTeam==='function'&&!isLoginedUserStaffTeam())byId('ev3-page')?.querySelector('.ev3-editor-wrapper')?.classList.add('ev3-editor-filter-hidden');}catch(_){}
    const select=byId('videoProcess_familyButton');if(select)select.type='button';
    byId('ev3-mobile-more')?.addEventListener('click',window.VideoV3.toggleMore);
  });
})();
