/* Dashboard-only appointment actions. Existing shared booking modal and Schedule APIs. */
(function () {
  'use strict';
  function boot() {
  if(window.st2BookingActionsReady)return;
  const by=id=>document.getElementById(id), root=by('st2Root');
  if(!root || !by('st2BookingMode')) return;
  // The shared modal is declared AFTER the content placeholder in MasPage.Master.
  // Initialize only after the full document and Master scripts are available.
  if(!by('appointmentModal')||!by('btn_AddEditRequeest')||typeof openModalTurn!=='function'){console.error('Mahya booking actions: shared booking modal unavailable');return;}
  window.st2BookingActionsReady=true;
  const $modal=()=>window.jQuery && window.jQuery('#appointmentModal');
  const modalController=()=>window.bootstrap?.Modal?.getOrCreateInstance(by('appointmentModal'));
  function showBooking(){const m=modalController();if(m)m.show();else by('btnEditRequestModal').click();}
  function hideBooking(){const m=modalController();if(m)m.hide();else $modal().modal('hide');}
  const notify=(msg,kind='warning')=>window.toastr?.[kind] ? window.toastr[kind](msg) : window.alert(msg);
  const latin=x=>String(x??'').replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632);
  const fmt=x=>String(x??'').replace(/\d/g,c=>'۰۱۲۳۴۵۶۷۸۹'[+c]);
  const min=x=>{const m=latin(x).match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);return m&&+m[1]<=24&&+m[2]<60?+m[1]*60+ +m[2]:NaN;};
  const eq=(a,b)=>String(a)===String(b);
  let freeOnly=false, canceledOnly=false, operation=null, confirming=false, modalSession=null, saving=false, navBusy=0;
  let canceledKey=null, canceledRequest=0, canceledRows=[], restoring=false;
  const canceledPanel=by('st2CanceledPanel'), canceledList=by('st2CanceledList'), canceledButton=by('st2ShowCanceled');
  const wrap=by('st2BookingMode'), status=by('st2SlotFilterStatus');
  // Match the fixed desktop/mobile header of the supplied MasPage.Master.
  function syncModeOffset(){
    const header=by('kt_header');
    const bottom=header?Math.max(0,header.getBoundingClientRect().bottom):0;
    root.style.setProperty('--st2-mode-top', Math.ceil(bottom+8)+'px');
  }
  syncModeOffset();
  window.addEventListener('resize',syncModeOffset,{passive:true});
  if(window.ResizeObserver&&by('kt_header'))new ResizeObserver(syncModeOffset).observe(by('kt_header'));

  function currentDate(){return latin(weekDates[state.selectedDayIndex]||getWeekDates(state.currentWeekOffset)[state.selectedDayIndex]);}
  function fallbackShift(){return {workStart:state.workStart,workEnd:state.workEnd,slotDuration:state.slotDuration};}
  function serverShifts(info){if(info&&(info.isOff||info.IsOff))return [];const first=info?.shift1??info?.Shift1, second=info?.shift2??info?.Shift2;return first?[first,Number(info.shiftCount??info.ShiftCount??1)===2?second:null].filter(Boolean):[fallbackShift()];}
  function loaded(){return !!(state.selectedHall&&st2LoadedSchedule&&!st2LoadedSchedule.off&&eq(st2LoadedSchedule.hallId,state.selectedHallId)&&st2LoadedSchedule.date===currentDate()&&!navBusy&&!checkIsHoliday(state.selectedDayIndex));}
  function available(time,duration,shifts,appointments,excludeId){
    const start=min(time), end=start+Number(duration);
    if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start) return false;
    const inside=shifts.some(s=>{if(!s)return false;const a=min(s.workStart??s.startTime),b=min(s.workEnd??s.endTime),step=Number(s.slotDuration);return Number.isFinite(a)&&Number.isFinite(b)&&step>0&&start>=a&&end<=b&&(start-a)%step===0;});
    if(!inside)return false;
    return !appointments.some(a=>{if(excludeId!=null&&eq(a.id,excludeId))return false;const t=min(a.time),d=Number(a.duration);return !Number.isFinite(t)||!Number.isFinite(d)||d<=0||(t<end&&t+d>start);});
  }
  function slotAvailable(cell){
    if(!loaded())return false;
    const shift=Number(cell.dataset.st2Shift)===1?state.shift1:Number(cell.dataset.st2Shift)===2?state.shift2:(!state.shift1&&!state.shift2?fallbackShift():null);
    if(!shift)return false;
    const dur=operation?operation.source.duration:Number(shift.slotDuration);
    if(operation&&eq(operation.source.hallId,state.selectedHallId)&&operation.source.date===currentDate()&&min(operation.source.time)===min(cell.dataset.st2Time))return false;
    return available(cell.dataset.st2Time,dur,[shift],daySchedules,operation?.kind==='move'?operation.source.id:null);
  }
  function renderMode(){
    wrap.hidden=!operation;
    root.classList.toggle('st2-picking',!!operation);
    root.classList.toggle('st2-copying',operation?.kind==='copy');
    if(operation){
      const a=operation.source;
      const move=operation.kind==='move';
      by('st2ModeTitle').textContent=move?'در حال انتقال نوبت':'در حال ثبت نوبت مشابه';
      by('st2ModeIcon').className=move?'fas fa-exchange-alt':'fas fa-clone';
      by('st2CancelModeText').textContent=move?'انصراف از انتقال':'انصراف از ثبت مشابه';
      by('st2ModeSource').textContent='مبدأ: '+a.client+' | '+(a.locationTitle?a.locationTitle+' / ':'')+a.hallTitle+' | '+fmt(a.date)+'، ساعت '+fmt(a.time)+' | '+fmt(a.duration)+' دقیقه';
      const targetLocation=locationsData.find(l=>eq(l.id,state.selectedLocationId))?.title||'';
      by('st2ModeTarget').textContent='تقویم مقصد: '+[targetLocation,state.selectedHall?.title||'سالن انتخاب نشده',fmt(currentDate())].filter(Boolean).join(' | ');
      by('st2ModeHint').textContent='روی یک ساعت خالی کلیک کنید. '+(move?'نوبت قبلی تا تأیید نهایی محفوظ است.':'نوبت قبلی بدون تغییر باقی می‌ماند.');
    }
    by('st2CancelMode').disabled=!!modalSession||saving;
    for(const e of root.querySelectorAll('.header-actions button, #btnSetProjectForAllTurn, .hall-print-btn')){
      if(operation){if(!e.disabled){e.dataset.st2ModeDisabled='1';e.disabled=true;}}
      else if(e.dataset.st2ModeDisabled){delete e.dataset.st2ModeDisabled;e.disabled=false;}
    }
  }
  function canceledContext(){
    if(!state.selectedHallId||navBusy||!st2LoadedSchedule||!eq(st2LoadedSchedule.hallId,state.selectedHallId)||st2LoadedSchedule.date!==currentDate())return null;
    return {hallId:state.selectedHallId,date:currentDate(),key:[state.selectedHallId,currentDate(),st2ScheduleSequence].join('|')};
  }
  function canceledMessage(message,kind){
    const p=document.createElement('p');p.className='st2-canceled-message'+(kind==='error'?' is-error':'');p.textContent=message;canceledList.replaceChildren(p);
  }
  function canceledRecord(x,ctx){
    const hallId=x.hall?.id??x.hallId;
    if(!eq(hallId,ctx.hallId)||x.id==null||!x.time)return null;
    return {id:x.id,familyId:x.family?.id,client:x.family?.title??x.client??'مشتری',type:x.projectType?.title??x.typeLabel??'',time:x.time,duration:Number(x.duration),reason:x.cancelReason?.title??x.cancelReasonTitle??'',description:x.cancelDescription??x.cancelDesc??'',hallId};
  }
  function canceledData(data,ctx){
    if(!data||!Array.isArray(data.days))throw new Error('اطلاعات نوبت‌های روز دریافت نشد.');
    const separate=Array.isArray(data.canceledSchedules);
    const flagged=data.days.filter(x=>x.isCanceled===true);
    if(!separate&&data.includesCanceled!==true&&!flagged.length)throw new Error('API هنوز دریافت نوبت‌های کنسل‌شده را تأیید نکرده است.');
    if(!separate&&data.includesCanceled===true&&data.days.some(x=>typeof x.isCanceled!=='boolean'))throw new Error('وضعیت کنسلی برخی نوبت‌ها از سرور دریافت نشده است.');
    const found=new Map();
    (separate?data.canceledSchedules:flagged).forEach(x=>{const a=canceledRecord(x,ctx);if(a)found.set(String(a.id),a);});
    return [...found.values()].sort((a,b)=>min(a.time)-min(b.time));
  }
  function renderCanceled(ctx){
    canceledList.replaceChildren();
    status.textContent=fmt(canceledRows.length)+' نوبت کنسل‌شده در روز انتخابی';
    if(!canceledRows.length){canceledMessage('در این روز و سالن نوبت کنسل‌شده‌ای وجود ندارد.');return;}
    for(const a of canceledRows){
      const card=document.createElement('article');card.className='st2-canceled-card';
      const details=document.createElement('div');details.className='st2-canceled-details';
      const title=document.createElement('strong');title.append(window.MahyaCustomerProfileLink.node(a.familyId,a.client));
      const meta=document.createElement('span');meta.textContent=[fmt(a.time),Number.isFinite(a.duration)?fmt(a.duration)+' دقیقه':'',a.type].filter(Boolean).join(' · ');
      const badge=document.createElement('span');badge.className='st2-canceled-tag';badge.textContent='کنسل‌شده';
      details.append(title,meta,badge);
      if(a.reason||a.description){const desc=document.createElement('small');desc.textContent=[a.reason,a.description].filter(Boolean).join(' — ');details.append(desc);}
      const btn=document.createElement('button');btn.type='button';btn.className='st2-restore-btn';btn.textContent='بازگردانی نوبت';btn.disabled=restoring||!!window.StudioAppointmentV2?.readOnly;btn.addEventListener('click',()=>restoreCanceled(a,ctx));
      card.append(details,btn);canceledList.append(card);
    }
  }
  async function loadCanceled(ctx){
    const seq=++canceledRequest;canceledKey=ctx.key;canceledRows=[];status.textContent='در حال دریافت نوبت‌های کنسل‌شده…';canceledMessage('در حال دریافت اطلاعات…');
    const current=()=>seq===canceledRequest&&canceledOnly&&!operation&&canceledContext()?.key===ctx.key;
    try{
      const res=await ajaxAuthCall('GET','/Dashboard/DaySchedules?hallId='+encodeURIComponent(ctx.hallId)+'&date='+encodeURIComponent(ctx.date)+'&includeCanceled=true',null);
      if(!res?.success)throw new Error(res?.message||'دریافت نوبت‌ها ناموفق بود.');
      const rows=canceledData(res.data,ctx);if(!current())return;canceledRows=rows;renderCanceled(ctx);
    }catch(e){if(!current())return;status.textContent='دریافت ناموفق';canceledMessage(errorMessage(e,'دریافت نوبت‌های کنسل‌شده ناموفق بود.'),'error');}
  }
  async function restoreCanceled(a,ctx){
    if(restoring||window.StudioAppointmentV2?.readOnly||canceledContext()?.key!==ctx.key)return;
    if(!window.confirm('نوبت '+a.client+' در ساعت '+fmt(a.time)+' از حالت کنسلی خارج شود؟'))return;
    restoring=true;renderCanceled(ctx);
    try{
      const res=await ajaxAuthCall('GET','/Dashboard/DaySchedules?hallId='+encodeURIComponent(ctx.hallId)+'&date='+encodeURIComponent(ctx.date)+'&includeCanceled=true',null);
      if(!res?.success)throw new Error(res?.message||'بررسی ظرفیت ممکن نشد.');
      const rows=canceledData(res.data,ctx), latest=rows.find(x=>eq(x.id,a.id));
      if(!latest)throw new Error('نوبت دیگر در فهرست کنسلی نیست؛ فهرست را به‌روز کنید.');
      if(!canceledOnly||canceledContext()?.key!==ctx.key)throw new Error('روز یا سالن تغییر کرده است؛ دوباره انتخاب کنید.');
      const start=min(latest.time),end=start+latest.duration;
      if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)throw new Error('اطلاعات زمان نوبت معتبر نیست.');
      const canceledIds=new Set(rows.map(x=>String(x.id)));
      const conflicts=res.data.days.filter(x=>eq(x.hall?.id??x.hallId,ctx.hallId)&&x.isCanceled!==true&&!canceledIds.has(String(x.id))).some(x=>{const t=min(x.time),d=Number(x.duration);return !Number.isFinite(t)||!Number.isFinite(d)||d<=0||(t<end&&t+d>start);});
      if(conflicts)throw new Error('این ساعت با یک نوبت فعال تداخل دارد؛ بازگردانی ممکن نیست.');
      const result=await ajaxAuthCall('PATCH','/Schedule/Cancel',{id:latest.id,isCanceled:false});
      if(!result?.success)throw new Error(result?.message||'بازگردانی توسط سرور تأیید نشد.');
      notify('نوبت از حالت کنسلی خارج شد.','success');
      try{await showSchedulesAsync();}catch(e){notify('بازگردانی انجام شد، اما دریافت مجدد تقویم ناموفق بود.');}
    }catch(e){notify(errorMessage(e,'بازگردانی انجام نشد.'),'error');}
    finally{restoring=false;canceledKey=null;if(canceledOnly)decorate();}
  }
  function syncCanceled(){
    const active=canceledOnly&&!operation;
    canceledPanel.hidden=!active;by('timeslotsContainer').hidden=active;
    canceledButton.setAttribute('aria-pressed',String(active));canceledButton.disabled=!!operation;
    if(!active){if(canceledKey!==null){canceledKey=null;++canceledRequest;}return;}
    const ctx=canceledContext();
    if(!ctx){if(canceledKey!==null){canceledKey=null;++canceledRequest;}status.textContent='در حال دریافت تقویم یا انتخاب سالن…';canceledMessage('اطلاعات روز و سالن انتخابی هنوز آماده نیست.');return;}
    if(canceledKey!==ctx.key)loadCanceled(ctx);
  }
  function decorate(){
    const filter=freeOnly||!!operation;
    let count=0;
    for(const row of root.querySelectorAll('#timeslotsContainer .timeslot-row')){
      const cell=row.querySelector('.free-slot'), valid=!!cell&&slotAvailable(cell);
      row.classList.toggle('st2-filtered-row',filter&&!valid);
      if(valid)count++;
      if(cell){
        cell.classList.toggle('st2-destination',!!operation&&valid);
        let label=cell.querySelector('.st2-free-label');
        if(!label){label=document.createElement('span');label.className='st2-free-label';cell.append(label);}
        label.textContent=operation?'انتخاب این ساعت': 'نوبت خالی';
        label.hidden=!filter||!valid;
        cell.setAttribute('aria-label',(operation?'انتخاب مقصد':'افزودن نوبت')+' — '+cell.dataset.st2Time);
      }
    }
    for(const e of root.querySelectorAll('#timeslotsContainer .empty-state'))e.classList.toggle('st2-filtered-row',filter&&count>0&&!!e.querySelector('.fa-calendar-xmark'));
    by('st2NoFree').hidden=!filter||count>0||!loaded();
    if(filter&&!loaded())status.textContent=navBusy?'در حال دریافت اطلاعات…':'روز تعطیل است یا اطلاعات معتبر در دسترس نیست.';
    else if(!canceledOnly||operation) status.textContent=filter?fmt(count)+' زمان '+(operation?'مناسب مقصد':'خالی')+' در این روز':'';
    by('st2ShowAll').setAttribute('aria-pressed',String(!filter&&!canceledOnly));
    by('st2ShowFree').setAttribute('aria-pressed',String(filter));
    by('st2ShowAll').disabled=!!operation;
    by('st2ShowFree').disabled=!!operation;
    renderMode();
    syncCanceled();
  }
  async function ask(kind,a){
    const title=kind==='move'?'آیا از انتقال نوبت مطمئن هستید؟':'آیا نوبت مشابه ثبت شود؟';
    const text=kind==='move'?'نوبت اصلی تا تأیید نهایی بدون تغییر می‌ماند.':'برای همان مشتری نوبت جدید ثبت می‌شود و نوبت قبلی تغییر نمی‌کند.';
    const d=document.createElement('dialog');
    if(typeof d.showModal!=='function')return window.confirm(title+'\n'+a.client+'\n'+text);
    d.className='st2-action-confirm';d.dir='rtl';d.setAttribute('aria-labelledby','st2ConfirmTitle');
    d.innerHTML='<div class="st2-confirm-body"><h2 id="st2ConfirmTitle"></h2><strong class="st2-confirm-source"></strong><p class="st2-confirm-desc"></p><p class="st2-confirm-next">بعد از تأیید، سالن، روز و ساعت خالی مقصد را از همین تقویم انتخاب کنید.</p><div class="st2-confirm-buttons"><button type="button" class="st2-confirm-yes">بله، انتخاب مقصد</button><button type="button" class="st2-confirm-no">انصراف</button></div></div>';
    d.querySelector('h2').textContent=title;
    d.querySelector('.st2-confirm-source').textContent=a.client+' | '+a.hallTitle+' | '+fmt(a.date)+'، '+fmt(a.time);
    d.querySelector('.st2-confirm-desc').textContent=text;
    document.body.append(d);
    return new Promise(resolve=>{
      let settled=false;
      function finish(value){if(settled)return;settled=true;d.close();d.remove();resolve(value);}
      d.querySelector('.st2-confirm-yes').onclick=()=>finish(true);
      d.querySelector('.st2-confirm-no').onclick=()=>finish(false);
      d.addEventListener('cancel',e=>{e.preventDefault();finish(false);});
      try{d.showModal();d.querySelector('.st2-confirm-no').focus();}catch(e){d.remove();resolve(window.confirm(title+'\n'+text));}
    });
  }
  async function start(kind,id){
    if(operation||modalSession||confirming){notify('ابتدا عملیات فعلی را پایان دهید یا انصراف بزنید.');return;}
    if(navBusy){notify('در حال دریافت اطلاعات تقویم؛ پس از بارگذاری دوباره انتخاب کنید.');return;}
    if(window.StudioAppointmentV2?.readOnly){notify('ثبت اطلاعات در این محیط غیرفعال است.');return;}
    const a=findAppt(id);
    if(!a||!a.familyId||!a.id||!state.selectedHallId||!st2LoadedSchedule||!eq(st2LoadedSchedule.hallId,state.selectedHallId)||latin(st2LoadedSchedule.date)!==currentDate()||!Number.isFinite(Number(a.duration))||Number(a.duration)<=0){notify('اطلاعات نوبت کامل نیست؛ صفحه را به‌روز کنید.');return;}
    const source={...a,date:currentDate(),hallTitle:a.hallTitle||state.selectedHall?.title||'سالن',hallId:a.hallId||state.selectedHallId,locationId:state.selectedLocationId,locationTitle:locationsData.find(l=>eq(l.id,state.selectedLocationId))?.title||'',duration:Number(a.duration)};
    confirming=true;
    try{
      if(!await ask(kind,source))return;
      if(navBusy||!eq(state.selectedHallId,source.hallId)||currentDate()!==source.date){notify('سالن یا روز تغییر کرده است؛ دوباره نوبت را انتخاب کنید.');return;}
      operation={kind,source,previousFilter:freeOnly};closeAllMenus();syncModeOffset();decorate();wrap.scrollIntoView({behavior:'auto',block:'nearest'});
    }catch(err){console.error('Mahya booking action:',err);if(operation)end();notify('شروع عملیات انجام نشد. دوباره تلاش کنید.','error');}
    finally{confirming=false;}
  }
  window.st2StartBookingAction=start;
  function end(){if(!operation)return;freeOnly=operation.previousFilter;operation=null;decorate();for(const id of ['st2ModeTitle','st2ModeSource','st2ModeTarget','st2ModeHint'])by(id).textContent='';}
  by('st2CancelMode').addEventListener('click',()=>{if(!modalSession&&!saving)end();});
  by('st2ShowAll').addEventListener('click',()=>{if(!operation){freeOnly=false;canceledOnly=false;decorate();}});
  by('st2ShowFree').addEventListener('click',()=>{if(!operation){freeOnly=true;canceledOnly=false;decorate();}});
  canceledButton.addEventListener('click',()=>{if(!operation){freeOnly=false;canceledOnly=true;decorate();}});
  by('st2ReloadCanceled').addEventListener('click',()=>{if(!restoring){canceledKey=null;decorate();}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&operation&&!modalSession&&!confirming){end();}});
  // Keep mode across navigation, block stale results and navigation during an active modal.
  for(const name of ['selectDay','selectHall','selectLocation','changeWeek','goToday','goToDate','showSchedulesAsync']){
    const fn=window[name];if(typeof fn!=='function')continue;
    window[name]=function(){
      if(modalSession&&name!=='showSchedulesAsync')return;
      // goToDate's original returns void; its asynchronous load is checked by the exact loaded context.
      navBusy++;decorate();
      let result;try{result=fn.apply(this,arguments);}catch(e){navBusy--;decorate();throw e;}
      if(result&&typeof result.then==='function')return result.finally(()=>{navBusy--;decorate();});
      navBusy--;decorate();return result;
    };
  }
  const render=window.renderSchedule;
  window.renderSchedule=function(){const r=render.apply(this,arguments);decorate();return r;};
  // Existing navigation calls may return before the day response; refresh when rendering completes.
  const openNormal=window.openAddModalAtTime;
  window.openAddModalAtTime=function(time='',shift=0){
    if(!operation)return openNormal.apply(this,arguments);
    if(!time||modalSession||saving||navBusy){if(!time)notify('ابتدا یک ساعت خالی مقصد را انتخاب کنید.');return;}
    const cell=[...root.querySelectorAll('.free-slot')].find(x=>x.dataset.st2Time===time&&Number(x.dataset.st2Shift)===Number(shift));
    if(!cell||!slotAvailable(cell)){notify('این زمان برای مدت نوبت انتخاب‌شده در دسترس نیست.');return;}
    openDestination(time,shift);
  };
  const originalEdit=window.editAppointment;
  window.editAppointment=function(){if(operation){notify('برای ادامه، ساعت خالی مقصد را انتخاب کنید یا انصراف بزنید.');return;}return originalEdit.apply(this,arguments);};
  const modal=by('appointmentModal'), saveBtn=by('btn_AddEditRequeest'), depositBtn=by('btn_AddEditRequeest_A_GetDeposit');
  function cleanupModal(){
    const x=modalSession;if(!x)return;
    x.cancelled=true;
    by('st2DestinationSummary')?.remove();
    for(const [el,old] of x.restores) { if(el) {el.style.display=old.display;el.disabled=old.disabled; if('readOnly' in el)el.readOnly=old.readOnly;}}
    if(saveBtn){saveBtn.innerHTML=x.saveHtml;saveBtn.disabled=x.saveDisabled;}
    if(x.closeBtn)x.closeBtn.textContent=x.closeText;
    if(by('header_modalSetRequest'))by('header_modalSetRequest').textContent='ثبت نوبت';
    modal?.classList.remove('st2-destination-modal');
    requestIdForEditTurnDate_A_Time=0;
    turnSaveSuccessAction=null;
    modalSession=null;saving=false;end();
  }
  function remember(x,el){if(el&&!x.restores.some(y=>y[0]===el))x.restores.push([el,{display:el.style.display,disabled:el.disabled,readOnly:el.readOnly}]);return el;}
  function addSummary(x){
    const box=document.createElement('div');box.id='st2DestinationSummary';box.className='st2-destination-summary';
    const title=document.createElement('strong');title.textContent=x.op.source.client;
    const from=document.createElement('span');from.textContent='مبدأ: '+x.op.source.hallTitle+' • '+fmt(x.op.source.date)+' • '+fmt(x.op.source.time);
    const to=document.createElement('span');to.className='st2-target-line';to.textContent='مقصد: '+x.locationTitle+' / '+x.hallTitle+' • '+fmt(x.date)+' • '+fmt(x.time);
    const note=document.createElement('small');note.textContent=x.op.kind==='move'?'انتقال با شناسه همان نوبت و پروژه مرتبط انجام می‌شود؛ پرداخت جدیدی ثبت نمی‌شود. موضوع مقصد را بررسی کنید.':'یک نوبت مستقل برای همین مشتری ثبت می‌شود؛ پروژه و پرداخت‌های قبلی کپی نمی‌شوند.';
    box.append(title,from,to,note);modal.querySelector('.modal-body').prepend(box);
  }
  async function openDestination(time,shift){
    if(!modal||!saveBtn||!depositBtn||typeof openModalTurn!=='function'||(!window.bootstrap?.Modal&&!$modal())){notify('مدال ثبت نوبت در دسترس نیست.');return;}
    const op=operation, a=op.source, hall=state.selectedHall;
    const x={op,time:latin(time),date:currentDate(),hallId:hall.id,hallTitle:hall.title,locationTitle:locationsData.find(l=>eq(l.id,state.selectedLocationId))?.title||'شعبه انتخاب‌شده',type:hall.defaultProjectTypeId||'',restores:[],saveHtml:saveBtn.innerHTML,saveDisabled:saveBtn.disabled,ready:false,cancelled:false};
    x.closeBtn=modal.querySelector('.modal-footer [onclick*="closeModalRequest"]');x.closeText=x.closeBtn?.textContent;
    modalSession=x;renderMode();
    // Save is intercepted during initialization as well; the shared modal remains the only booking form.
    for(const id of ['turn_Date','turn_Time','turn_Type','turn_Duration','turn_desc','turn_RequiredGetDeposit','turn_project','div_Family_For_Request','div_Project_OnModalTurn','btn_AddEditRequeest_A_GetDeposit'])remember(x,by(id));
    modal.classList.add('st2-destination-modal');
    masterPageHallId=x.hallId;
    try{
      // Initialize before showing to avoid a partially populated form or a cancellation during async setup.
      await openModalTurn(op.kind==='move'?a.id:0,x.time,x.date,String(x.type||''),a.note||'',a.photographerId||0,a.duration,x.hallId,op.kind==='move'?(a.projectId||0):0,a.familyId,false,null,false,null,!!a.requiredGetDeposit,a);
      if(x.cancelled||modalSession!==x)return;
      by('header_modalSetRequest').textContent=op.kind==='move'?'تأیید انتقال نوبت':'ثبت نوبت مشابه';
      if(op.kind==='move'&&by('erReservation')){by('erReservation').disabled=true;if(by('erReservationHint'))by('erReservationHint').textContent='مسئول رزرواسیون نوبت قبلی در انتقال حفظ می‌شود.';}
      by('turn_Date').value=x.date;by('turn_Date').readOnly=true;by('turn_Date').disabled=true;
      by('turn_Time').value=x.time;by('turn_Time').readOnly=true;by('turn_Time').disabled=true;
      by('turn_Type').value=String(x.type||'');
      if(!by('turn_Type').value){const el=by('turn_Type');if(![...el.options].some(o=>!o.value)){const p=new Option('انتخاب نوع نوبت','');el.prepend(p);}el.value='';}
      by('div_Family_For_Request').style.display='none';by('div_Project_OnModalTurn').style.display='none';
      if(op.kind==='move')by('turn_RequiredGetDeposit').disabled=true;
      depositBtn.style.display='none';saveBtn.textContent=op.kind==='move'?'تأیید انتقال':'ثبت نوبت جدید';saveBtn.disabled=false;
      if(x.closeBtn)x.closeBtn.textContent='انصراف';
      addSummary(x);x.ready=true;
      showBooking();
      if(typeof updateEndTime==='function')updateEndTime();
    }catch(err){console.error(err);cleanupModal();modal.style.display='none';notify('آماده‌سازی مدال انجام نشد. دوباره تلاش کنید.','error');}
  }
  function errorMessage(e,fallback){return typeof e?.responseJSON?.message==='string'?e.responseJSON.message:typeof e?.message==='string'?e.message:fallback;}
  async function saveSpecial(){
    const x=modalSession;if(!x||!x.ready||saving||x.committed)return;
    const a=x.op.source, move=x.op.kind==='move', duration=Number(latin(by('turn_Duration').value)), type=by('turn_Type').value;
    if(!type||!Number.isInteger(duration)||duration<=0){notify('نوع نوبت و مدت زمان را مشخص کنید.');return;}
    if(latin(by('turn_Date').value)!==x.date||min(by('turn_Time').value)!==min(x.time)){notify('برای تغییر مقصد، انصراف بزنید و دوباره از تقویم انتخاب کنید.');return;}
    saving=true;saveBtn.disabled=true;saveBtn.textContent='در حال بررسی و ثبت…';
    try{
      if(!eq(state.selectedHallId,x.hallId)||currentDate()!==x.date||checkIsHoliday(state.selectedDayIndex))throw new Error('مقصد تغییر کرده یا تعطیل است. دوباره مقصد را انتخاب کنید.');
      // Recheck current server availability; backend must still enforce atomic collision and permissions.
      const result=await ajaxAuthCall('GET',`/Dashboard/DaySchedules?hallId=${encodeURIComponent(x.hallId)}&date=${encodeURIComponent(x.date)}`,null);
      if(!result?.success||!Array.isArray(result.data?.days))throw new Error(result?.message||'دریافت ظرفیت مقصد انجام نشد.');
      const info=result.data.shiftInfo;
      const shifts=serverShifts(info);
      const appts=result.data.days.filter(z=>z.isCanceled!==true&&eq(z.hall?.id??z.hallId,x.hallId));
      if(!available(x.time,duration,shifts,appts,move?a.id:null))throw new Error('مقصد دیگر برای این مدت آزاد نیست. مدت را اصلاح کنید یا مقصد دیگری انتخاب کنید.');
      const command={id:move?a.id:0,date:x.date,time:x.time,duration,desc:by('turn_desc').value,familyId:a.familyId,hallId:x.hallId,photoTopicId:type,projectId:move?(a.projectId||null):null,requiredGetDeposit:move?!!a.requiredGetDeposit:by('turn_RequiredGetDeposit').checked};
      turnAppendExtraFields(command);
      if(move) delete command.reservationPersonnelId; // transfer is not a new reservation activity
      const res=await ajaxAuthCall(move?'PUT':'POST',move?'/Schedule/Update':'/Schedule/Create',command);
      if(!res?.success)throw new Error(res?.message||'ثبت توسط سرور انجام نشد.');
      x.committed=true;
      saving=false;
      notify(move?'نوبت با موفقیت منتقل شد.':'نوبت مشابه با موفقیت ثبت شد.','success');
      hideBooking();
      // Do not clear the modal state until Bootstrap finishes closing it.
      if(!modal.classList.contains('show')&&!window.bootstrap?.Modal)cleanupModal();
      try{await showSchedulesAsync();}catch(e){notify('ثبت انجام شد، اما دریافت مجدد تقویم ناموفق بود. صفحه را به‌روز کنید.');}
    }catch(e){notify(errorMessage(e,'ارتباط با سرور ناموفق بود. قبل از تلاش مجدد، از ثبت نشدن عملیات مطمئن شوید.'),'error');}
    finally{saving=false;if(modalSession===x&&!x.committed){saveBtn.disabled=false;saveBtn.textContent=move?'تأیید انتقال':'ثبت نوبت جدید';}}
  }
  if(modal&&saveBtn){
    modal.addEventListener('click',e=>{if(!modalSession)return;const b=e.target.closest('#btn_AddEditRequeest,#btn_AddEditRequeest_A_GetDeposit');if(b){e.preventDefault();e.stopImmediatePropagation();if(b===saveBtn)saveSpecial();}},true);
    // Explicit cancel button, X, backdrop and Escape all clear the operation. During save, block dismissal.
    const onHide=e=>{if(modalSession&&saving)e.preventDefault();};
    const onHidden=()=>{if(modalSession)cleanupModal();};
    modal.addEventListener('hide.bs.modal',onHide);
    modal.addEventListener('hidden.bs.modal',onHidden);
    $modal()?.on('hide.bs.modal.st2Booking',onHide);
    $modal()?.on('hidden.bs.modal.st2Booking',onHidden);
    modal.addEventListener('click',e=>{if(modalSession&&e.target.closest('#closeModalBtnRequestModals,[onclick*="closeModalRequest"]')){e.preventDefault();e.stopImmediatePropagation();if(!saving)hideBooking();}},true);
    const saveNormal=window.saveAppointment;
    window.saveAppointment=function(){if(modalSession)return saveSpecial();return saveNormal.apply(this,arguments);};
  }
  // Keep digest created by the shared workspace module inside the dashboard's own full-width flow.
  const mount=by('st2AlertDigestMount');
  function placeDigest(){const panel=document.querySelector('.mahya-alert-digest');if(panel&&mount&&!mount.contains(panel)){mount.append(panel);panel.classList.add('st2-alert-inline');}}
  placeDigest();
  for(const host of [by('kt_content_container'),by('kt_post')].filter(Boolean))new MutationObserver(placeDigest).observe(host,{childList:true});
  document.addEventListener('DOMContentLoaded',placeDigest);
  decorate();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
