/* Mahya mobile Kanban: existing transition APIs; desktop Sortable behavior retained. */
(function () {
  'use strict';
  const board = document.getElementById('kanban-container');
  const root = board?.closest('.studio-pm-v2,.dp3-page,.ev3-page');
  if (!root || !board) return;
  const config = {
    project: { change: '/Project/ChangeStatus' },
    photo: { change: '/ProjectWorker/ChangeDesignerStep', checklist: '/ProjectWorker/DesignerSetCheckListDone' },
    video: { change: '/ProjectWorker/ChangeEditorStep', checklist: '/ProjectWorker/EditorSetCheckListDone' },
    album: { change: '/ProjectWorker/ChangeAlbumStep', checklist: '/ProjectWorker/AlbumDesignerSetCheckListDone' }
  }[root.dataset.mahyaKanban];
  if (!config) return;
  const manage = root.dataset.mahyaKanban === 'project';
  const mobile = matchMedia('(max-width: 767.98px), (max-width: 1024px) and (pointer: coarse)');
  const outer = board.closest('.kanban-board');
  const el = (tag, cls, text) => {const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
  const button = (text, cls) => {const b=el('button',cls,text);b.type='button';return b;};
  const fa = x => String(x).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[+d]);
  const allColumns = () => Array.from(board.children).filter(c=>c.matches('.kanban-column[data-status]'));
  const stages = () => typeof statuses !== 'undefined' && Array.isArray(statuses) ? statuses : [];
  const info = key => stages().find(s=>String(s.key)===String(key));
  const label = col => String(info(col.dataset.status)?.label || col.querySelector('.kanban-header h5')?.textContent || col.dataset.status);
  const byKey = key => allColumns().find(c=>c.dataset.status===String(key));
  const validId = id => /^\d+$/.test(String(id)) && Number(id)>0;
  const truth = x => x===true || x===1 || x==='true' || x==='1';
  let activeKey = null, pending = null, phase = '', busy = false, queued = false;
  const savedSortables = new WeakMap(), savedDraggable = new WeakMap();
  const nav = el('div','mkb-nav'); nav.hidden=true; nav.setAttribute('aria-label','انتخاب مرحله پروژه');
  const navTop=el('div','mkb-nav-top'); navTop.append(el('strong','','مرحله پروژه'));
  const position=el('span','mkb-position');navTop.append(position);
  const controls=el('div','mkb-nav-controls');
  const previous=button('مرحله قبل','mkb-nav-btn'), next=button('مرحله بعد','mkb-nav-btn');
  const select=el('select','mkb-stage-select');select.setAttribute('aria-label','انتخاب مرحله برای نمایش');
  controls.append(previous,select,next);nav.append(navTop,controls);outer.before(nav);
  const notice=el('div','mkb-notice');notice.hidden=true;notice.setAttribute('role','status');nav.after(notice);
  const dialog=el('dialog','mkb-dialog');dialog.setAttribute('aria-labelledby','mkb-title');dialog.dir='rtl';
  const head=el('div','mkb-dialog-head');const title=el('h2','','انتقال پروژه');title.id='mkb-title';
  const close=button('×','mkb-close');close.setAttribute('aria-label','بستن');head.append(title,close);
  const content=el('div','mkb-dialog-content'), summary=el('div','mkb-summary'), choices=el('div','mkb-choices');
  const error=el('div','mkb-error');error.hidden=true;error.setAttribute('role','alert');
  content.append(summary,choices,error);
  const foot=el('div','mkb-dialog-foot');const cancel=button('انصراف','mkb-secondary'), confirm=button('تأیید انتقال','mkb-primary');foot.append(cancel,confirm);dialog.append(head,content,foot);document.body.append(dialog);
  function stageAllowed(source,target){
    if(!source || !target || source===target || !source.querySelector('.project-list') || !target.querySelector('.project-list')) return false;
    if(manage) return true; // ManageProject uses server authorization for status changes.
    const a=info(source.dataset.status), b=info(target.dataset.status);
    if(!a || !b || !Number.isFinite(Number(a.sort)) || !Number.isFinite(Number(b.sort))) return false;
    return Number(b.sort)>Number(a.sort)?truth(a.canGoNext):truth(a.canGoPre);
  }
  function announce(message, bad=false){notice.textContent=message;notice.classList.toggle('mkb-bad',bad);notice.hidden=!message;}
  function setError(message){error.textContent=message||'';error.hidden=!message;}
  function syncDrag(){
    const isMobile=mobile.matches;
    for(const list of board.querySelectorAll('.project-list')){
      const sortable=window.Sortable?.get?.(list);
      if(sortable){if(isMobile){if(!savedSortables.has(sortable))savedSortables.set(sortable,sortable.option('disabled'));sortable.option('disabled',true);}else if(savedSortables.has(sortable)){sortable.option('disabled',savedSortables.get(sortable));savedSortables.delete(sortable);}}
    }
    for(const card of board.querySelectorAll('.project-card')){
      if(isMobile){if(!savedDraggable.has(card))savedDraggable.set(card,card.draggable);card.draggable=false;}
      else if(savedDraggable.has(card)){card.draggable=savedDraggable.get(card);savedDraggable.delete(card);}
    }
  }
  function refresh(){
    queued=false;
    const cols=allColumns(); const isMobile=mobile.matches;const isBoard=cols.length>0;
    root.classList.toggle('mkb-active',isMobile&&isBoard);document.body.classList.toggle('mkb-mobile-page',isMobile);
    nav.hidden=!isMobile||!isBoard; if(!isMobile||!isBoard)notice.hidden=true;
    if(isBoard && !cols.some(c=>c.dataset.status===activeKey))activeKey=cols[0].dataset.status;
    const index=cols.findIndex(c=>c.dataset.status===activeKey);
    if(isBoard){
      const options=cols.map(c=>[c.dataset.status,label(c)]);const signature=JSON.stringify(options);
      if(select.dataset.signature!==signature){select.replaceChildren(...options.map(([id,text])=>new Option(text,id)));select.dataset.signature=signature;}
      select.value=activeKey;position.textContent=fa(index+1)+' از '+fa(cols.length);previous.disabled=index<=0;next.disabled=index>=cols.length-1;
    }
    for(const col of cols){
      col.classList.toggle('mkb-stage-hidden',isMobile&&col.dataset.status!==activeKey);
      for(const card of col.querySelectorAll('.project-card')){
        let btn=card.querySelector('.mkb-move');
        if(!btn && isMobile && validId(card.dataset.id)){
          btn=button('انتقال به مرحله دیگر  ⇄','mkb-move');card.append(btn);
        }
        if(btn){const possible=cols.some(c=>stageAllowed(col,c));btn.disabled=!possible;btn.title=possible?'انتخاب مرحله مقصد':'مرحله مجاز دیگری برای انتقال وجود ندارد';}
      }
    }
    syncDrag();
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(refresh);}}
  function selectStage(key){if(!byKey(key))return;activeKey=String(key);refresh();}
  previous.addEventListener('click',()=>{const cols=allColumns(),i=cols.findIndex(c=>c.dataset.status===activeKey);if(i>0)selectStage(cols[i-1].dataset.status);});
  next.addEventListener('click',()=>{const cols=allColumns(),i=cols.findIndex(c=>c.dataset.status===activeKey);if(i>=0&&i<cols.length-1)selectStage(cols[i+1].dataset.status);});
  select.addEventListener('change',()=>selectStage(select.value));
  const observer=new MutationObserver(schedule);observer.observe(board,{childList:true,subtree:true});
  mobile.addEventListener ? mobile.addEventListener('change',schedule) : mobile.addListener(schedule);
  // Prevent native drag from intercepting a finger scroll on mobile (Sortable is disabled too).
  board.addEventListener('dragstart',e=>{if(mobile.matches)e.preventDefault();},true);
  board.addEventListener('click',e=>{const b=e.target.closest('.mkb-move');if(!b||!mobile.matches)return;e.preventDefault();e.stopPropagation();openMove(b.closest('.project-card'));});
  function lock(value){busy=value;close.disabled=value;cancel.disabled=value;dialog.setAttribute('aria-busy',String(value));choices.querySelectorAll('input,select,textarea,button').forEach(x=>x.disabled=value||x.dataset.locked==='1');updateConfirm();}
  function updateConfirm(){
    let allowed=false;
    if(pending){if(phase==='destination')allowed=!!pending.target;
      if(phase==='reason')allowed=!!choices.querySelector('select')?.value;
      if(phase==='checklist'){const boxes=[...choices.querySelectorAll('input[type=checkbox]')];allowed=boxes.length>0&&boxes.every(x=>x.checked);}}
    confirm.disabled=busy||!allowed;confirm.textContent=busy?'در حال بررسی…':phase==='destination'?'تأیید انتقال':phase==='reason'?'ثبت علت و انتقال':'ثبت چک‌لیست و انتقال';
  }
  function setPhase(value){phase=value;title.textContent=value==='reason'?'علت عدم موفقیت پروژه':value==='checklist'?'تکمیل چک‌لیست مرحله':'انتقال پروژه';setError('');choices.replaceChildren();updateConfirm();}
  function openMove(card){
    if(busy||dialog.open||!card)return;
    const source=card.closest('.kanban-column');const id=card.dataset.id;if(!source||!validId(id))return;
    pending={id,source:source.dataset.status,target:null,card, name:card.querySelector('.pmv2-card-name,.dp3-card-title,.ev3-card-title')?.textContent?.trim()||'پروژه',code:card.querySelector('.pmv2-project-code,.dp3-project-code,.ev3-project-code')?.textContent?.trim()||id};
    summary.replaceChildren(el('strong','',pending.name+' · '+pending.code),el('span','','مرحله فعلی: '+label(source)));
    setPhase('destination');choices.append(el('p','mkb-help','مرحله مقصد را انتخاب کنید. پروژه تا تأیید و ثبت موفق در مرحله فعلی می‌ماند.'));
    for(const col of allColumns()){
      if(col===source)continue;
      const b=button(label(col),'mkb-choice');b.dataset.target=col.dataset.status;b.setAttribute('aria-pressed','false');
      if(!stageAllowed(source,col)){b.disabled=true;b.dataset.locked='1';b.append(el('small','',' — بدون مجوز انتقال'));}
      b.addEventListener('click',()=>{pending.target=col.dataset.status;choices.querySelectorAll('.mkb-choice').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));updateConfirm();});choices.append(b);
    }
    dialog.showModal();updateConfirm();
  }
  function dismiss(){if(!busy&&dialog.open)dialog.close();}
  close.addEventListener('click',dismiss);cancel.addEventListener('click',dismiss);
  dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
  dialog.addEventListener('close',()=>{const card=pending?.card;pending=null;phase='';if(card?.isConnected&&mobile.matches)card.querySelector('.mkb-move')?.focus({preventScroll:true});});
  function request(method,route,data){return new Promise((resolve,reject)=>{
    try{const p=ajaxAuthCall(method,route,data,resolve,reject);if(p&&typeof p.catch==='function')p.catch(reject);}catch(e){reject(e);}
  });}
  function failText(e){return String(e?.responseJSON?.message||e?.message||'ارتباط با سرور برقرار نشد. وضعیت پروژه را قبل از تلاش دوباره بررسی کنید.');}
  function ensureSuccess(res){if(!res||res.success!==true)throw new Error(res?.message||'انتقال توسط سرور تأیید نشد.');return res;}
  // A step back needs its reason first; undefined = not a step back, null = the person changed their mind.
  function askBack(tx){return window.ProjectReturns.askIfBack(stages(),tx.source,tx.target,{project:window.ProjectReturns.cardName(tx.card),projectId:tx.id,askWorks:manage});}
  async function reason(){
    const data=await request('GET','/BasicData/FailedProjectReasons',null);
    if(!Array.isArray(data))throw new Error('فهرست علت‌های عدم موفقیت قابل دریافت نیست.');
    setPhase('reason');choices.append(el('p','mkb-help','مرحله مقصد: '+label(byKey(pending.target))));const s=el('select','mkb-stage-select');s.setAttribute('aria-label','علت عدم موفقیت');s.dataset.quickAdd='failedReason';s.append(new Option('علت عدم موفقیت را انتخاب کنید',''));
    data.forEach(item=>{if(item?.id!=null)s.append(new Option(String(item.title||item.id),String(item.id)));});
    const field=el('label','mkb-field','علت عدم موفقیت');field.append(s);const note=el('label','mkb-field','توضیحات تکمیلی');const text=el('textarea','mkb-textarea');text.rows=3;note.append(text);choices.append(field,note);window.StudioQuickAdd?.decorate(choices);s.addEventListener('change',updateConfirm);
    if(!data.length)setError('هیچ علت عدم موفقیتی تعریف نشده است.');
  }
  function checklist(rows){
    if(!Array.isArray(rows)||!rows.length||rows.some(x=>x?.itemId==null))throw new Error('اطلاعات چک‌لیست ناقص است؛ انتقال تأیید نشد.');
    setPhase('checklist');choices.append(el('p','mkb-help','مرحله مقصد: '+label(byKey(pending.target))+' — تمام موارد چک‌لیست را تأیید کنید.'));
    rows.forEach(item=>{const line=el('label','mkb-check');const box=el('input');box.type='checkbox';box.dataset.itemId=String(item.itemId);box.checked=truth(item.isDone);line.append(box,el('span','',String(item.title||'مورد چک‌لیست')));choices.append(line);});
  }
  choices.addEventListener('change',updateConfirm);
  async function refreshAfterCommit(tx){
    // Refresh from server; do not copy, clone or mutate the project in browser storage.
    activeKey=tx.target;window.ProjectReturns.reloadNotice();
    try{
      if(manage){for(const key of [tx.source,tx.target]){const col=byKey(key);if(!col)continue;await reloadSingleColumn(key,col,parseInt(col.querySelector('.project-count')?.value||'50',10),col.querySelector('.sort-select')?.value||'des');}}
      else {await loadPageAsync(true);}
      selectStage(tx.target);announce('انتقال پروژه ثبت شد. در صورت وجود فیلتر، ممکن است پروژه در مقصد نمایش داده نشود.');
    }catch(e){refresh();announce('انتقال در سرور ثبت شد، اما دریافت مجدد برد ناموفق بود. صفحه را تازه‌سازی کنید.',true);}
  }
  confirm.addEventListener('click',async()=>{
    if(busy||!pending||!pending.target)return;
    const tx=pending, source=byKey(tx.source), target=byKey(tx.target);
    if(!source||!target||!tx.card.isConnected||tx.card.closest('.kanban-column')!==source||!stageAllowed(source,target)){setError('پروژه یا مجوز انتقال تغییر کرده است. انصراف بزنید و دوباره انتخاب کنید.');return;}
    const step=phase;const reasonId=choices.querySelector('select')?.value;const desc=choices.querySelector('textarea')?.value||'';
    const checks=[...choices.querySelectorAll('input[type=checkbox]')].map(b=>({id:b.dataset.itemId,isDone:b.checked}));
    if(step==='reason'&&!reasonId||step==='checklist'&&(!checks.length||checks.some(x=>!x.isDone)))return;
    lock(true);setError('');
    try{
      if(step==='destination'&&manage&&truth(target.dataset.failed)){await reason();return;}
      if(step==='reason')ensureSuccess(await request('PATCH','/Project/Failed',{id:tx.id,isFailed:true,desc,failedReasonId:reasonId}));
      else if(step==='checklist')ensureSuccess(await request('PUT',config.checklist,{items:checks,projectId:tx.id,currentStep:tx.source,targetStep:tx.target}));
      else if(manage){
        const why=await askBack(tx);if(why===null)return;
        ensureSuccess(await request('PATCH',config.change,{id:tx.id,statusId:tx.target,return:why}));
      }
      else {
        const why=await askBack(tx);if(why===null)return;
        const res=ensureSuccess(await request('PATCH',config.change,{id:tx.id,targetStepId:tx.target,return:why}));
        if(!res.data||typeof res.data.hasUnDoneCheckList==='undefined'){
          await refreshAfterCommit(tx);announce('پاسخ تغییر مرحله کامل نبود؛ برد را بررسی کنید و در صورت نیاز صفحه را تازه‌سازی کنید.',true);lock(false);dialog.close();return;
        }
        if(truth(res.data.hasUnDoneCheckList)&&Number(info(tx.target).sort)>Number(info(tx.source).sort)){checklist(res.data.checkList);return;}
      }
      // A confirmed commit is never submitted again, even if refresh fails.
      await refreshAfterCommit(tx);lock(false);dialog.close();nav.scrollIntoView({block:'start',behavior:'auto'});
    }catch(e){setError(failText(e));}
    finally{lock(false);}
  });
  refresh();
})();
