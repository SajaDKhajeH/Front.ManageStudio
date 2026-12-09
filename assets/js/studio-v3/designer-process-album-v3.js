/* Designer Album V3. UI only: existing ASPX globals, IDs and backend API contracts stay unchanged. */
(function () {
  'use strict';
  const el = id => document.getElementById(id);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const first = (obj, keys) => {
    for (const k of keys) if (obj && obj[k] !== undefined && obj[k] !== null && String(obj[k]) !== '') return obj[k];
    return null;
  };
  const digits = value => String(value == null ? '' : value).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
  const jalaliDate = date => {
    try {
      const p = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {timeZone:'Asia/Tehran', year:'numeric', month:'2-digit',day:'2-digit'}).formatToParts(date);
      const o = Object.fromEntries(p.map(x => [x.type, x.value]));
      return o.year.padStart(4,'0')+o.month.padStart(2,'0')+o.day.padStart(2,'0');
    } catch (_) { return null; }
  };
  const today = () => jalaliDate(new Date());
  function dateKey(value) {
    if (value === null || value === undefined || value === '') return null;
    const s = digits(value).trim();
    const shamsi = s.match(/(?:^|\D)(1[34]\d{2})[\/-]([01]?\d)[\/-]([0-3]?\d)(?=\D|$)/);
    if (shamsi) {
      const month=Number(shamsi[2]), day=Number(shamsi[3]);
      if (month < 1 || month > 12 || day < 1 || day > (month <= 6 ? 31 : (month <= 11 ? 30 : 30))) return null;
      return shamsi[1]+shamsi[2].padStart(2,'0')+shamsi[3].padStart(2,'0');
    }
    const iso = s.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
    if (iso) {
      const date = new Date(`${iso[1]}-${iso[2]}-${iso[3]}T12:00:00Z`);
      return Number.isNaN(date.getTime()) ? null : jalaliDate(date);
    }
    return null;
  }
  // Candidate names; these are NOT verified fields in GetAllProjectsWithDetailForAlbumDesigner.
  const dueKeys = ['albumDeliveryDate','albumDeliveryDateShamsi','albumDeliveryDatePersian','albumDeadline','deliveryAlbumDate','projectAlbumDeliveryDate','albumDueDate'];
  const albumRows = item => {
    const rows = first(item, ['albums','projectAlbums','albumDetails']);
    return Array.isArray(rows) ? rows : [];
  };
  const albumDueKeys = [...dueKeys, 'deliveryDate','dueDate'];
  const albumValues = (album, keys) => first(album, keys);
  function dueInfo(item) {
    const candidates = [];
    const main = first(item,dueKeys);
    if (main !== null) candidates.push(main);
    albumRows(item).forEach(a => {const d=first(a,albumDueKeys);if(d !== null)candidates.push(d);});
    const valid = candidates.map(v => ({raw:v, key:dateKey(v)})).filter(v=>v.key);
    valid.sort((a,b)=>a.key.localeCompare(b.key));
    return {raw:valid[0]?.raw??null, key:valid[0]?.key??null, overdue:!!valid[0]?.key && valid[0].key < today()};
  }
  // Only use fields that exist. Never synthesize a price, deadline or number of sheets.
  const sizeKeys = ['albumSizeTitle','sizeTitle','albumSize','sizeName','size'];
  const typeKeys = ['albumTypeTitle','typeTitle','albumType','typeName','albumKind'];
  const pageKeys = ['sheetCount','sheetsCount','leafCount','albumPages','pageCount','pagesCount','sheetNumber','pages'];
  const extraKeys = ['extraSheets','extraSheetCount','extraPages','extraPageCount','additionalSheets','additionalPages'];
  const designerKeys = ['designerDescription','albumDesignerDesc','designerDesc','designerNotes','albumDescription'];
  const albumDisplay = item => {
    const a = albumRows(item)[0] || item;
    return {
      size: first(a,sizeKeys), type: first(a,typeKeys), count: first(a,pageKeys), extra: first(a,extraKeys),
      due: dueInfo(item).raw,
      designer: first(a,designerKeys)
    };
  };
  const preferences = new Map(), albumCache = new Map();
  let activeOverdue = false;
  const notify = text => {const n=el('ev3-api-warning'); if(n){n.hidden=!text;n.textContent=text||'';}};
  const safeColor = value => /^(#[\da-fA-F]{3,8}|rgba?\([\d., %]+\))$/.test(String(value||'').trim()) ? String(value).trim() : '#475be0';
  function projectDate(item) {return String(item.creationDate||item.date||'');}
  function columnUpdate(col,key) {
    const pref=preferences.get(key)||{sort:'newest',limit:50};
    const all=Array.isArray(kanbanData[key])?kanbanData[key]:[];
    const list=activeOverdue?all.filter(x=>dueInfo(x).overdue):all.slice();
    const compareDate = (a,b)=>projectDate(a).localeCompare(projectDate(b));
    if(pref.sort==='oldest')list.sort(compareDate);
    else if(pref.sort==='nearDeadline')list.sort((a,b)=>(dueInfo(a).key||'99999999').localeCompare(dueInfo(b).key||'99999999'));
    else if(pref.sort==='code')list.sort((a,b)=>String(a.code||'').localeCompare(String(b.code||''),'fa',{numeric:true}));
    else list.sort((a,b)=>compareDate(b,a));
    const wrap=col.querySelector('.project-list');if(!wrap)return;
    wrap.replaceChildren();
    if(!list.length) {
      wrap.classList.add('empty-dropzone');
      const span=document.createElement('span');span.textContent=activeOverdue?'پروژه‌ای با تحویل گذشته در این مرحله پیدا نشد.':'پروژه‌ای در این مرحله وجود ندارد.';wrap.append(span);
    } else {
      wrap.classList.remove('empty-dropzone');
      list.slice(0,pref.limit===-1?list.length:pref.limit).forEach(item=>wrap.appendChild(window.createCard(item)));
    }
    const total=ProcessBoard.total(key);
    const count=col.querySelector('.ev3-count');if(count)count.textContent=activeOverdue?`${list.length} / ${total}`:String(total);
    const hint=col.querySelector('.ev3-col-limit-hint');if(hint)hint.textContent=`نمایش ${Math.min(list.length,pref.limit===-1?list.length:pref.limit)} از ${activeOverdue?list.length:total}`;
    const loading=ProcessBoard.sync(key,pref.sort,pref.limit,()=>columnUpdate(col,key),()=>{if(hint)hint.textContent='دریافت پروژه‌ها ناموفق بود.';});
    if(loading&&hint)hint.textContent='در حال دریافت پروژه‌ها…';
  }
  // Global function overrides keep the original loadPageAsync / Sortable transition API intact.
  window.createCard = function(item) {
    const card=document.createElement('article');card.className='project-card'+(item.debt?' debtor':'');
    card.setAttribute('data-id',String(item.id??''));card.setAttribute('status-id',String(item.statusId??''));
    card.draggable=true;
    const due=dueInfo(item), album=albumDisplay(item);
    const tag=due.overdue?'<span class="ev3-card-tag overdue">تحویل گذشته</span>':item.urgent?'<span class="ev3-card-tag urgent">فوری</span>':'<span class="ev3-card-tag">طراحی آلبوم</span>';
    const reg=[item.creationDate,item.creationTime].filter(Boolean).join(' · ')||'نامشخص';
    const val = v => esc(v === null || v === undefined || v === '' ? '—' : v);
    card.innerHTML=`<div class="ev3-card-top"><b class="ev3-project-code">${val(item.code)}</b>${tag}</div>
      <div class="ev3-card-title">${val(item.family||item.title||'عنوان مشتری نامشخص')}</div>
      <div class="ev3-card-keyvals-wide">
        <div class="ev3-kv"><span>تاریخ تحویل آلبوم</span><b class="ev3-card-due">${val(due.raw)}</b></div>
        <div class="ev3-kv"><span>سایز آلبوم</span><b class="ev3-card-size">${val(album.size)}</b></div>
        <div class="ev3-kv"><span>نوع آلبوم</span><b class="ev3-card-type">${val(album.type)}</b></div>
        <div class="ev3-kv"><span>تعداد برگ</span><b class="ev3-card-pages">${val(album.count)}</b></div>
        <div class="ev3-kv"><span>برگ اضافی</span><b class="ev3-card-extra">${val(album.extra)}</b></div>
        <div class="ev3-kv"><span>ثبت‌کننده پروژه</span><b>${val(item.creator)}</b></div>
      </div>
      <div class="ev3-card-foot">تاریخ و ساعت ثبت: ${val(reg)}</div>
      <div class="ev3-card-actions">
        <button type="button" onclick="AlbumV3.details(event,this,this.closest('.project-card').dataset.id)" aria-expanded="false">▤ اطلاعات آلبوم</button>
        <button type="button" id="btn-desc-${esc(item.id)}" onclick="AlbumV3.log(event,this.closest('.project-card').dataset.id)">✎ ثبت لاگ</button>
      </div><section class="ev3-album-details" hidden aria-live="polite"></section>`;
    return card;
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
    if(reload)albumCache.clear();
    const board=el('kanban-container');
    if(!Array.isArray(statuses)||statuses.length===0) {
      board?.replaceChildren();const n=el('ev3-no-steps');if(n)n.hidden=false;
      const count=el('ev3-stage-summary');if(count)count.textContent='۰ مرحله';
      notify('');return;
    }
    const n=el('ev3-no-steps');if(n)n.hidden=true;
    activeOverdue=false;
    await legacyLoad(reload);
    const all=Object.values(kanbanData).filter(Array.isArray).flat();
    const checked=el('ev3-only-overdue')?.checked===true;
    const known=all.filter(p=>!!dueInfo(p).key).length;
    activeOverdue=checked && known>0;
    if(checked&&all.length&&known===0)notify('فیلد تاریخ تحویل آلبوم در پاسخ لیست پروژه‌ها قابل تشخیص نیست؛ فیلتر تحویل‌گذشته اعمال نشد و پروژه‌ها پنهان نشده‌اند. برای فیلتر دقیق باید این داده در API لیست وجود داشته باشد.');
    else if(checked&&known<all.length)notify(`از ${all.length} پروژه، تاریخ تحویل آلبوم ${all.length-known} پروژه مشخص نیست؛ فیلتر فقط روی پروژه‌های دارای تاریخ معتبر اعمال شده است.`);
    else notify('');
    if(activeOverdue)board?.querySelectorAll('.kanban-column').forEach(col=>columnUpdate(col,col.dataset.status));
    const count=el('ev3-stage-summary');if(count)count.textContent=`${statuses.length} مرحله · ${ProcessBoard.sum()} پروژه`;
  };
  // Old loadPageAsync calls setupChecklistModal for each filter; avoid duplicate event handlers.
  const legacyChecklist=window.setupChecklistModal;
  let bound=false;
  if(typeof legacyChecklist==='function')window.setupChecklistModal=function(){if(bound)return;bound=true;return legacyChecklist();};
  function addText(parent,tag,className,value){const node=document.createElement(tag);node.className=className;node.textContent=String(value);parent.appendChild(node);return node;}
  function safeUrl(value){try{const url=new URL(String(value),location.href);return ['http:','https:'].includes(url.protocol)?url.href:null;}catch(_){return null;}}
  function albumItemCard(parent,item,index) {
    const row=document.createElement('div');row.className='ev3-album-row';
    addText(row,'b','ev3-album-title',first(item,['title','albumTitle','name'])||`آلبوم ${index+1}`);
    const data=[
      ['سایز آلبوم',albumValues(item,sizeKeys)],['نوع آلبوم',albumValues(item,typeKeys)],
      ['تعداد برگ',albumValues(item,pageKeys)],['برگ اضافی',albumValues(item,extraKeys)],
      ['تاریخ تحویل',albumValues(item,albumDueKeys)],['توضیحات طراح',albumValues(item,designerKeys)]
    ];
    data.forEach(([label,value])=>{if(value!==null) addText(row,'div','ev3-album-extra',label+': '+String(value));});
    const desc=first(item,['desc','description']);if(desc!==null)addText(row,'p','ev3-album-desc',desc);
    const imageURL=safeUrl(first(item,['url','designerFile','previewUrl','imageUrl']));
    if(imageURL){const a=document.createElement('a');a.href=imageURL;a.target='_blank';a.rel='noopener noreferrer';
      const img=document.createElement('img');img.loading='lazy';img.alt='پیش‌نمایش آلبوم';img.src=imageURL;a.appendChild(img);row.appendChild(a);}
    parent.appendChild(row);
  }
  function showAlbumInfo(target,rows,card){
    target.replaceChildren();
    if(!rows.length){target.textContent='هنوز آلبومی برای این پروژه ثبت نشده است.';return;}
    addText(target,'strong','',`آلبوم‌های پروژه (${rows.length})`);
    rows.forEach((item,index)=>albumItemCard(target,item,index));
    // On-demand API details may provide album fields absent from the project list.
    const firstAlbum=rows[0];
    const matching=[['.ev3-card-size',first(firstAlbum,sizeKeys)],['.ev3-card-type',first(firstAlbum,typeKeys)],
      ['.ev3-card-pages',first(firstAlbum,pageKeys)],['.ev3-card-extra',first(firstAlbum,extraKeys)],
      ['.ev3-card-due',first(firstAlbum,albumDueKeys)]];
    matching.forEach(([sel,value])=>{const field=card?.querySelector(sel);if(field && value!==null)field.textContent=String(value);});
  }
  window.AlbumV3={
    details(event,button,projectId){
      event?.stopPropagation();const card=button.closest('.project-card'),target=card?.querySelector('.ev3-album-details');if(!target)return;
      if(!target.hidden){target.hidden=true;button.setAttribute('aria-expanded','false');return;}
      target.hidden=false;button.setAttribute('aria-expanded','true');target.textContent='در حال دریافت اطلاعات آلبوم…';
      if(albumCache.has(projectId)){showAlbumInfo(target,albumCache.get(projectId),card);return;}
      ajaxGet('/Project/GetAlbums?ProjectId='+encodeURIComponent(projectId),res=>{
        if(!res || !res.success){target.textContent=res?.message||'دریافت اطلاعات آلبوم ممکن نیست.';return;}
        const rows=Array.isArray(res.data)?res.data:[];albumCache.set(projectId,rows);showAlbumInfo(target,rows,card);
      },()=>{target.textContent='ارتباط با سرویس اطلاعات آلبوم برقرار نشد.';});
    },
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
