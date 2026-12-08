/* Studio ManageProject V2 | Supplements original functions; no existing API URL or ID is renamed. */
(function () {
  'use strict';
  const root = document.querySelector('.studio-pm-v2');
  if (!root) return;
  const byId = id => document.getElementById(id);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeColor = value => /^#[a-f\d]{3,8}$/i.test(String(value || '')) ? value : '#4659d8';
  const validNumber = x => Number.isFinite(Number(x)) ? Number(x) : 0;
  const missing = value => value == null || value === '' || value === 0 || value === '0' || value === '---' || value === 'تعیین نشده';
  const first = (o, keys) => {for(const k of keys){if(o && o[k] != null && o[k] !== '') return o[k];} return null;};
  const val = (o,keys) => esc(first(o, keys) || '—');
  const typeText = p => {
    const source = first(p,['projectTypeTitles','types','projectTypes','projectTypeTitle','projectType']);
    if(Array.isArray(source)){
      const titles = source.map(item => {
        if(item == null) return '';
        if(typeof item === 'string') return item;
        if(typeof item === 'object') return item.title || item.name || item.label || item.text || '';
        return String(item);
      }).map(v => String(v || '').trim()).filter(Boolean);
      return titles.length ? titles.join(' - ') : '';
    }
    if(source && typeof source === 'object'){
      const single = source.title || source.name || source.label || source.text;
      return String(single || '').trim();
    }
    return String(source || '').trim();
  };
  // Lookup objects from the API contain { id, title }; render only text.
  const lookupTitle = value => {
    if (typeof value === 'string') return value.trim();
    if (value && typeof value === 'object') {
      for (const key of ['title','name','label','text']) {
        if (typeof value[key] === 'string' && value[key].trim()) return value[key].trim();
      }
    }
    return '';
  };
  const lookupFrom = (obj, keys) => {
    for (const key of keys) {
      const title = lookupTitle(obj && obj[key]);
      if (title) return title;
    }
    return '';
  };
  const appointmentText = p => {
    const appt = first(p,['lastTime','lastAppointment','lastSession','lastTurn']);
    if(!appt) return '';
    if(typeof appt === 'string') return appt;
    const locationTitle = lookupFrom(appt,['location','locationTitle','placeTitle']);
    const hallTitle = lookupFrom(appt,['hall','hallTitle','salonTitle']);
    const when = [appt.date, appt.time].filter(Boolean).join(' · ');
    const place = [locationTitle, hallTitle].filter(Boolean).join(' / ');
    return [place, when].filter(Boolean).join(' · ');
  };
  const filterNames = {photo:'دارای عکس، بدون روتوش‌کار',video:'دارای فیلم، بدون تدوینگر',album:'دارای آلبوم، بدون طراح آلبوم'};
  let unsupported = false;
  let appliedMissingFilter = 'all';
  function viewFilter() {return appliedMissingFilter;}
  function matchesMissing(p, mode) {
    const cfg={
      photo:{flags:['hasPhoto','hasPhotos','hasPhotography','hasPhotoService'],counts:['photoCount','photosCount'],people:['designerId','photoDesignerId','retoucherId','designer']},
      video:{flags:['hasVideo','hasFilm','hasVideoService'],counts:['videoCount','videosCount'],people:['editorId','videoEditorId','editor']},
      album:{flags:['hasAlbum','hasAlbumService'],counts:['albumCount','albumsCount'],people:['albumDesignerId','designerAlbumId','albumDesigner']}
    }[mode];
    if(!cfg)return true;
    let has = first(p,cfg.flags);
    if(has===null){const count=first(p,cfg.counts); if(count!==null)has=Number(count)>0;}
    if(has===null){unsupported=true;return true;} // unknown => never discard silently
    if(has===false || has===0 || has==='false')return false;
    const person=first(p,cfg.people);
    if(person===null){ // if API doesn't expose assignee, don't claim unassigned
      const keyExists=cfg.people.some(k=>Object.prototype.hasOwnProperty.call(p,k));
      if(!keyExists){unsupported=true;return true;}
    }
    return missing(person);
  }
  function notice() {
    const el=byId('pmv2FilterNotice'); if(!el)return;
    el.hidden = !unsupported || viewFilter()==='all';
    el.textContent='برای فیلتر دقیق، API باید وجود عکس/فیلم/آلبوم و شناسه مسئول آن را برگرداند؛ موارد با داده نامشخص پنهان نشده‌اند.';
  }
  // Use exact existing GET endpoint; post-filter only records already returned.
  if(typeof window.ajaxGet === 'function'){
    const get=window.ajaxGet;
    window.ajaxGet=function(url,success,error){
      if(!String(url).includes('/Project/GetAllProjectsWithDetail') || viewFilter()==='all')
        return get.apply(this,arguments);
      const wrapped=function(response){
        const projects=response && response.data && response.data.projects;
        if(Array.isArray(projects)){
          unsupported=false;
          const filtered=projects.filter(p=>matchesMissing(p,viewFilter()));
          response={...response,data:{...response.data,projects:filtered,count:filtered.length===projects.length?response.data.count:filtered.length}};
          notice();
        }
        return typeof success==='function' ? success(response) : undefined;
      };
      return get.call(this,url,wrapped,error);
    };
  }
  // Prevent customer creation on this read/search-only screen.
  if (typeof window.openNewFamilyPopup === 'function') {
    const create = window.openNewFamilyPopup;
    window.openNewFamilyPopup = function(selectorId,prefill){
      if(selectorId==='mProject_family')return;
      return create.apply(this,arguments);
    };
  }
  // Replace presentation, preserve original event handlers and backend actions.
  if(typeof window.createCard === 'function'){
    window.createCard=function(p){
      const id=validNumber(p.id), familyId=validNumber(p.familyId);
      const title=esc(p.family || 'مشتری نامشخص');
      const code=esc(p.code || p.id || '—');
      const debt=validNumber(p.debtAmount);
      const isDebt=!!p.debt || debt>0;
      const date=esc(p.creationDate || p.date || '—');
      const invoiceDate=esc(String(p.creationDate || '').replace(/[^0-9/]/g,''));
      const card=document.createElement('div');
      card.className='project-card'+(isDebt?' debtor':'');
      card.dataset.id=String(id);
      card.setAttribute('status-id',String(p.statusId || ''));
      card.draggable=true;
      const phoneFather=first(p,['fatherMobile','mobileFather','fatherPhone']);
      const phoneMother=first(p,['motherMobile','mobileMother','motherPhone']);
      const location=lookupFrom(p,['locationTitle','location','placeTitle']);
      const hall=lookupFrom(p,['hallTitle','hall','salonTitle']);
      const types=typeText(p);
      const appt=appointmentText(p);
      const selectedCount=first(p,['selectedPhotoCount','selectedPhotosCount']);
      const album=first(p,['albumDesigner','albumDesignerTitle']);
      const albumStage=first(p,['albumStep','albumStepTitle']);
      // Unassigned stages are not shown at all.
      const stage=(label,person,step)=> missing(person) ? '' : '<span class="pmv2-stage">'+esc(label)+': '+esc(person)+(step&&!missing(step)?' · '+esc(step):'')+'</span>';
      const moneyLabel=isDebt?`بدهی ${debt.toLocaleString('fa-IR',{maximumFractionDigits:0})} ${typeof getCurrency==='function'?esc(getCurrency()):''}`:'بدون بدهی ثبت‌شده';
      card.innerHTML=`
        <div class="pmv2-card-top"><span class="pmv2-project-code">#${code}</span><span class="badge pmv2-type-badge ${p.urgent || p.isForce?'bg-light-warning text-warning':'bg-light-primary text-primary'}">${esc(types || 'پروژه')}</span></div>
        <div class="pmv2-card-name">${title}</div>
        ${phoneFather?`<div class="pmv2-detail"><i class="bi bi-telephone"></i> آقا: <b dir="ltr">${esc(phoneFather)}</b></div>`:''}
        ${phoneMother?`<div class="pmv2-detail"><i class="bi bi-telephone"></i> خانم: <b dir="ltr">${esc(phoneMother)}</b></div>`:''}
        ${location||hall?`<div class="pmv2-detail"><i class="bi bi-geo-alt"></i> ${esc([location,hall].filter(Boolean).join(' / '))}</div>`:''}
        ${appt?`<div class="pmv2-detail"><i class="bi bi-calendar-event"></i> آخرین عکاسی: ${esc(appt)}</div>`:''}
        <div class="pmv2-stages">${stage('روتوش',p.designer,p.designerStep)}${stage('تدوین',p.editor,p.editorStep)}${stage('آلبوم',album,albumStage)}</div>
        ${selectedCount!=null?`<div class="pmv2-detail"><i class="bi bi-images"></i> ${esc(selectedCount)} عکس انتخابی</div>`:''}
        <div class="pmv2-finance ${isDebt?'debt':'paid'}"><span>${isDebt?'● بدهکار':'● وضعیت مالی'}</span><span>${moneyLabel}</span></div>
        <div class="pmv2-card-actions">
          <button type="button" onclick="btnEditProjectClicked(${id})"><i class="bi bi-pencil"></i>ویرایش</button>
          <button type="button" onclick="modalBeianeClicked(${familyId},${id},${debt},${esc(JSON.stringify(String(p.family || '')))})" class="money"><i class="bi bi-wallet2"></i>${isDebt?'پرداخت بدهی':'بیعانه'}</button>
          <button type="button" data-bs-toggle="modal" data-bs-target="#kt_modal_add_factor" onclick="onModalInvoiceClickedAsync(${id},${familyId},${esc(JSON.stringify(String(p.creationDate || '')))})"><i class="bi bi-receipt"></i>فاکتور</button>
          <button type="button" onclick="btnDeleteProjectClicked(${id})" class="danger"><i class="bi bi-trash3"></i>حذف</button>
        </div>
        <div class="pmv2-card-minor">ثبت: ${val(p,['creator'])} · ${date} ${val(p,['creationTime'])}</div>`;
      return card;
    };
  }
  function actions(p){
    const id=validNumber(p.id),familyId=validNumber(p.familyId),debt=validNumber(p.debtAmount);
    return `<div class="pmv2-card-actions"><button onclick="btnEditProjectClicked(${id})">ویرایش</button><button class="money" onclick="modalBeianeClicked(${familyId},${id},${debt},${esc(JSON.stringify(String(p.family || '')))})">${p.debt?'بدهی':'بیعانه'}</button><button data-bs-toggle="modal" data-bs-target="#kt_modal_add_factor" onclick="onModalInvoiceClickedAsync(${id},${familyId},${esc(JSON.stringify(String(p.creationDate||'')))})">فاکتور</button><button class="danger" onclick="btnDeleteProjectClicked(${id})">حذف</button></div>`;
  }
  // Custom list table; listFilteredProjects is the current server page, listTotal the server count.
  if(typeof window.renderListView==='function'){
    window.renderListView=function(){
      const target=byId('kanban-container');if(!target)return;
      const total=listTotal,pages=Math.max(1,Math.ceil(total/pageSize));
      // the rows of the last page were deleted meanwhile: step back and fetch again
      if(currentPage>pages){currentPage=pages;loadListPageAsync();return;}
      const start=(currentPage-1)*pageSize,rows=listFilteredProjects;
      const statusOptions=statuses.map(s=>`<option value="${esc(s.key)}" ${String(selectedListStatusFilter)===String(s.key)?'selected':''}>${esc(s.label)}</option>`).join('');
      target.innerHTML=`<section class="pmv2-listwrap" aria-label="نمای لیستی پروژه‌ها">
        <div class="pmv2-listbar"><strong>پروژه‌ها <small class="text-muted">(${total.toLocaleString('fa-IR')} پروژه)</small></strong>
        <div class="d-flex gap-2 flex-wrap"><select class="form-select form-select-sm" style="width:auto" onchange="onListStatusFilterChanged(this.value)"><option value="all">تمام وضعیت‌ها</option>${statusOptions}</select>
        <select class="form-select form-select-sm" style="width:auto" onchange="changePageSize(this.value)">${[10,15,25,50,100].map(n=>`<option value="${n}" ${n===pageSize?'selected':''}>${n} ردیف</option>`).join('')}</select></div></div>
        <div class="pmv2-list-scroll"><table class="pmv2-table"><thead><tr><th>پروژه</th><th>مشتری</th><th>خدمات / نوبت</th><th>وضعیت و عوامل</th><th>مالی</th><th>عملیات</th></tr></thead><tbody>
        ${rows.length?rows.map(p=>{
          const debt=validNumber(p.debtAmount);const types=typeText(p)||'—';const lastPhoto=appointmentText(p);
          return `<tr><td data-label="پروژه"><strong style="color:#4659d8">#${val(p,['code','id'])}</strong><br><small>${val(p,['creationDate','date'])}</small></td>
          <td data-label="مشتری"><strong>${val(p,['family'])}</strong><br><small>آقا: ${val(p,['fatherMobile','fatherPhone'])} · خانم: ${val(p,['motherMobile','motherPhone'])}</small></td>
          <td data-label="خدمات">${esc(types)}<br><small>${lastPhoto?('آخرین عکاسی: '+esc(lastPhoto)):(esc(lookupFrom(p,['locationTitle','location','placeTitle'])||'—')+' / '+esc(lookupFrom(p,['hallTitle','hall','salonTitle'])||'—')+' · '+val(p,['date']))}</small></td>
          <td data-label="وضعیت">${val(p,['statusTitle'])}<br><small>روتوش: ${val(p,['designer'])} · تدوین: ${val(p,['editor'])} · آلبوم: ${val(p,['albumDesigner'])}</small></td>
          <td data-label="مالی"><strong style="color:${debt>0?'#c03939':'#168056'}">${debt>0?debt.toLocaleString('fa-IR',{maximumFractionDigits:0})+' بدهی':'بدون بدهی ثبت‌شده'}</strong></td><td>${actions(p)}</td></tr>`;
        }).join(''):'<tr><td colspan="6" class="text-center">هیچ پروژه‌ای یافت نشد.</td></tr>'}</tbody></table></div>
        <div class="pmv2-pagination"><small>نمایش ${total?start+1:0} تا ${Math.min(start+pageSize,total)} از ${total}</small>
        <div class="d-flex gap-2"><button class="btn btn-sm btn-light" ${currentPage<=1?'disabled':''} onclick="changeListPage(${currentPage-1})">قبلی</button><span class="align-self-center">${currentPage} / ${pages}</span><button class="btn btn-sm btn-light" ${currentPage>=pages?'disabled':''} onclick="changeListPage(${currentPage+1})">بعدی</button></div></div></section>`;
    };
  }
  if(typeof window.loadPageAsync === 'function'){
    const original=window.loadPageAsync;
    window.loadPageAsync=async function(isReload){
      if(Array.isArray(statuses)&&statuses.length===0){
        const c=byId('kanban-container');if(c)c.innerHTML='<div class="pmv2-empty">هنوز وضعیت پروژه تعریف نشده است. از بخش «اطلاعات پایه» مراحل پروژه را تعریف کنید.</div>';
        return;
      }
      const result=await original.call(this,isReload);
      requestAnimationFrame(renderTabs);
      return result;
    };
  }
  function renderTabs(){
    const tabs=byId('pmv2StatusTabs');if(!tabs)return;
    if(typeof statuses==='undefined')return;
    tabs.innerHTML=statuses.map((s,i)=>`<button type="button" class="pmv2-tab" aria-selected="${i===0}" data-status="${esc(s.key)}">${esc(s.label)}</button>`).join('');
    tabs.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
      const col=Array.from(root.querySelectorAll('.kanban-column')).find(c=>c.dataset.status===b.dataset.status);
      if(col)col.scrollIntoView({inline:'start',block:'nearest',behavior:'smooth'});
      tabs.querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',String(x===b)));
    }));
    root.querySelectorAll('.kanban-column').forEach(c=>{
      const stage=statuses.find(s=>String(s.key)===String(c.dataset.status));
      if(stage)c.style.setProperty('--stage-color',safeColor(stage.color));
    });
  }
  function chips(){
    const target=byId('pmv2ActiveChips');if(!target)return;
    const labels={filterInput:'متن',filter_From_Date:'از تاریخ',filter_To_Date:'تا تاریخ',filter_ProjectType:'نوع پروژه',filter_Causer:'ثبت‌کننده',filter_StepDesignerPic:'روتوش‌کار',filter_StepEditorVideo:'تدوینگر',filter_StepDesignerAlbum:'طراح آلبوم',filter_Bedehkar:'بدهکار',filter_ProjectForce:'فوری',filter_RulesNotAgreed:'عدم تأیید',filter_RulesSmsNotSent:'عدم پیامک',filter_StepPic:'مرحله عکس',filter_StepVideo:'مرحله فیلم',filter_StepAlbum:'مرحله آلبوم'};
    const tags=[];
    Object.entries(labels).forEach(([id,label])=>{
      const el=byId(id);if(!el)return;
      const v=el.type==='checkbox'?(el.checked?'1':''):el.value;
      if(!v)return;
      const displayed=el.tagName==='SELECT'?el.options[el.selectedIndex]?.textContent:v;
      tags.push(`<button type="button" class="pmv2-chip" data-clear="${id}">${esc(label)}: ${esc(displayed)}</button>`);
    });
    if(viewFilter()!=='all')tags.push(`<button type="button" class="pmv2-chip" data-clear="pmv2MissingAssign">${filterNames[viewFilter()]}</button>`);
    target.innerHTML=tags.length?tags.join(''):'<span>فیلتری اعمال نشده است.</span>';
    target.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
      const el=byId(b.dataset.clear);if(!el)return;
      if(el.type==='checkbox')el.checked=false;else el.value='';
      if(b.dataset.clear==='mProject_family')el.removeAttribute('data-id');
      if(el.id==='pmv2MissingAssign'){el.value='all';appliedMissingFilter='all';}
      chips();
      if(typeof reloadPageAsync==='function')reloadPageAsync();
    }));
  }
  function setupSMS(){
    const text=byId('txtMessageText');if(!text)return;
    const original=byId('lbl_message_keyword');if(original)original.style.display='none';
    const chipBox=document.createElement('div');chipBox.className='pmv2-sms-tokens';
    const keys=['{{عنوان خانواده}}','{{مبلغ بدهی}}','{{لینک پرداخت}}'];
    keys.forEach(k=>{const b=document.createElement('button');b.className='pmv2-token';b.type='button';b.textContent=k;b.addEventListener('click',()=>{
      if(text.value.includes(k))text.value=text.value.split(k).join('');
      else{const at=text.selectionStart??text.value.length;text.setRangeText(k,at,text.selectionEnd??at,'end');}
      sync();text.focus();
    });chipBox.appendChild(b);});
    function sync(){chipBox.querySelectorAll('button').forEach(b=>b.classList.toggle('selected',text.value.includes(b.textContent)));}
    text.addEventListener('input',sync);
    text.insertAdjacentElement('afterend',chipBox);
    const hint=document.createElement('p');hint.className='pmv2-sms-note';hint.textContent='کلیک روی هر کلیدواژه: افزودن به متن یا حذف از متن. ارسال برای پروژه‌های فعلاً بارگذاری‌شده در این ستون است.';
    chipBox.insertAdjacentElement('afterend',hint);
    const father=byId('chkFather'),mother=byId('chkMother');
    if(father&&mother){const row=document.createElement('div');row.className='pmv2-sms-recipients';
      [father,mother].forEach(el=>{const label=el.closest('label');if(label)row.appendChild(label);});
      hint.insertAdjacentElement('afterend',row);
    }
    sync();
  }
  document.addEventListener('DOMContentLoaded',()=>{
    if(window.location.search.includes('pmv2Mode=')){} // reserved; no mutation of original URLs
    const apply=byId('filterBtn');if(apply){apply.addEventListener('click',()=>{appliedMissingFilter=byId('pmv2MissingAssign')?.value||'all';},true);apply.addEventListener('click',()=>setTimeout(chips,0));}
    byId('filterInput')?.addEventListener('keypress',e=>{if(e.key==='Enter')appliedMissingFilter=byId('pmv2MissingAssign')?.value||'all';},true);
    const customer=byId('mProject_familyDisplay');if(customer)customer.setAttribute('aria-label','فقط انتخاب مشتری موجود؛ ثبت مشتری جدید در این صفحه غیرفعال است');
    setupSMS();chips();
    // Preserve original Master Page and staff-specific toolbar permissions.
    const missingSelect=byId('pmv2MissingAssign');if(missingSelect)missingSelect.addEventListener('change',()=>{unsupported=false;notice();});
    if(typeof statuses!=='undefined'&&statuses.length)renderTabs();
    if(typeof setViewMode==='function')setTimeout(()=>{if(typeof updateToggleButtons==='function')updateToggleButtons();},0);
  });
})();
