/* ManageTracking V3 - master-modal integration against Studio.Api.
   List:   GET  /Track/ManageGrid   -> Result<{items,pageIndex(0-based),pageSize,totalCount,...}> (Admin/Secretary/Designer/Editor)
   Delete: POST /Track/ManageDelete {trackId} -> Result (Admin + Secretary only; row.canDelete comes from the server)
   Demo data (cfg.demoMode) is preview-only and never used against the real API.
*/
(function (w, d) {
'use strict';
const root = d.getElementById('manageTrackingApp'); if (!root) return;
const cfg = w.StudioTrackingManageConfig || {};
const demo = cfg.demoMode === true;
const routes = Object.assign({list: '/Track/ManageGrid', deleteCase: '/Track/ManageDelete', types:'/BasicData/TrackTypes', creators:'/User/GetAllUsers', failureReasons:'/BasicData/TrackFailureReasons', families:'/Family/GetAllFamilies'}, cfg.routes||{});
const by = id => d.getElementById(id);
const first = (o,keys) => { if (!o) return null; for (const k of keys) if (Object.prototype.hasOwnProperty.call(o,k) && o[k] !== null && o[k] !== undefined && o[k] !== '') return o[k]; return null; };
const bool = val => val === true || val === 1 || val === '1' || String(val).toLowerCase() === 'true';
const fa = n => Number(n||0).toLocaleString('fa-IR');
const digits = v => String(v==null?'':v).replace(/[۰-۹]/g,ch=>String(ch.charCodeAt(0)-1776)).replace(/[٠-٩]/g,ch=>String(ch.charCodeAt(0)-1632));
const normalizeDate = v => digits(v).trim().replace(/[-.]/g,'/');
const validDate = v => /^1[34]\d{2}\/(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])$/.test(normalizeDate(v));
const esc = v => String(v==null?'':v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const value = v => v==null || v===''?'—':String(v);
const fmtTime = (date,time) => {
  if (date==null||date==='') return '—';
  const a=String(date), b=String(time||''); return b && !a.includes(':')?a+' - '+b:a;
};
const icons = {
  detail:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h10M7 17h6"/>',
  delete:'<path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5m4-5v5"/>'
};
const svg = kind=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[kind]+'</svg>';
const state = {page:1,size:10,total:0,rows:[],filters:{},customerId:'',customerTitle:'',busy:false,request:0,deleteRow:null,lookup:{type:{},failure:{},user:{}},previewRecords:[]};
let sampleRows = [
 {TrackId:1431,FamilyId:61,FamilyTitle:'ریحانه مختاری‌پور',TypeTitle:'هماهنگی انتخاب عکس',IsCaseClosed:false,LastTrackDate:'1405/08/20',LastTrackTime:'14:30',LastTrackBy:21,LastTrackByName:'زهرا محمدی',NextDate:'1405/08/24',NextTime:'10:00',CauserName:'زهرا محمدی',CreationTime:'1405/08/13 - 11:10',LastTrackDesc:'ارسال گالری و هماهنگی با مشتری'},
 {TrackId:1430,FamilyId:63,FamilyTitle:'هادی / پهلوان',TypeTitle:'تحویل آلبوم',IsCaseClosed:false,LastTrackDate:'1405/08/19',LastTrackTime:'11:45',LastTrackBy:23,LastTrackByName:'مدیر سیستم',NextDate:'1405/08/21',NextTime:'16:00',CauserName:'مدیر سیستم',CreationTime:'1405/08/12 - 10:05',LastTrackDesc:'هماهنگی چاپ آلبوم'},
 {TrackId:1428,FamilyId:64,FamilyTitle:'نگار شریفی',TypeTitle:'استعلام قیمت',IsCaseClosed:true,Success:true,LastTrackDate:'1405/08/18',LastTrackTime:'09:15',LastTrackBy:22,LastTrackByName:'مریم حسینی',NextDate:'',NextTime:'',CauserName:'زهرا محمدی',CreationTime:'1405/08/08 - 13:40'},
 {TrackId:1425,FamilyId:66,FamilyTitle:'حمید رضایی',TypeTitle:'تماس بعد از جلسه',IsCaseClosed:true,Success:false,ReasonFailureTitle:'عدم توافق در قیمت',FailureReasonId:2,LastTrackDate:'1405/08/15',LastTrackTime:'17:25',LastTrackBy:21,LastTrackByName:'زهرا محمدی',NextDate:'',NextTime:'',CauserName:'مدیر سیستم',CreationTime:'1405/08/04 - 09:22'},
 {TrackId:1422,FamilyId:63,FamilyTitle:'هادی / پهلوان',TypeTitle:'هماهنگی فیلم',IsCaseClosed:false,LastTrackDate:'1405/08/14',LastTrackTime:'12:10',LastTrackBy:21,LastTrackByName:'زهرا محمدی',NextDate:'1405/08/30',NextTime:'15:30',CauserName:'مریم حسینی',CreationTime:'1405/08/01 - 16:05'},
 {TrackId:1418,FamilyId:67,FamilyTitle:'سارا نادری',TypeTitle:'پیگیری قرارداد',IsCaseClosed:true,Success:false,ReasonFailureTitle:'عدم پاسخگویی مشتری',FailureReasonId:1,LastTrackDate:'1405/08/11',LastTrackTime:'15:00',CauserName:'زهرا محمدی',LastTrackByName:'زهرا محمدی',CreationTime:'1405/07/28 - 11:40'},
 {TrackId:1410,FamilyId:68,FamilyTitle:'سپیده علوی',TypeTitle:'هماهنگی تحویل عکس',IsCaseClosed:false,LastTrackDate:'1405/08/01',LastTrackTime:'10:20',LastTrackByName:'مدیر سیستم',NextDate:'1405/08/26',NextTime:'09:00',CauserName:'مدیر سیستم',CreationTime:'1405/07/19 - 09:30'}
];
function normalize(item) {
 const closedRaw = first(item,['IsCaseClosed','isCaseClosed','IsClosed','isClosed','Closed','closed','IsFinished','isFinished']);
 const stateText = first(item,['StatusTitle','statusTitle','Status','status']) || '';
 const isClosed=closedRaw!==null ? bool(closedRaw):(/بسته|مختومه|closed|finished/i.test(String(stateText)));
 const successRaw=first(item,['Success','success','IsSuccess','isSuccess','Successful','successful']);
 const failureReason=first(item,['ReasonFailureTitle','reasonFailureTitle','FailureReasonTitle','failureReasonTitle','ReasonTitle','reasonTitle','ReasonFailure','reasonFailure']);
 const failureId=first(item,['FailureReasonId','failureReasonId','ReasonFailureId','reasonFailureId','reson']);
 const result={
   id:first(item,['TrackId','trackId','CaseId','caseId','Id','id']),
   familyId:first(item,['FamilyId','familyId']),familyTitle:value(first(item,['FamilyTitle','familyTitle','CustomerTitle','customerTitle','FamilyName','familyName'])),
   canViewProfile:first(item,['CanViewCustomerProfile','canViewCustomerProfile'])===true,
   typeId:first(item,['TypeId','typeId','CaseTypeId','caseTypeId']),typeTitle:value(first(item,['TypeTitle','typeTitle','CaseTypeTitle','caseTypeTitle'])),
   closed:isClosed,success:successRaw===null?null:bool(successRaw),failureId:failureId,
   failureReason:failureReason || (failureId!=null?state.lookup.failure[String(failureId)]:'') || '',
   lastDate:first(item,['LastTrackDate','lastTrackDate','LastDate','lastDate']),lastTime:first(item,['LastTrackTime','lastTrackTime','LastTime','lastTime']),
   lastBy:value(first(item,['LastTrackByName','lastTrackByName','LastTrackByNameTitle','LastResponsibleName','lastResponsibleName'])),
   lastById:first(item,['LastTrackById','lastTrackById','LastTrackBy','lastTrackBy','ResponsibleId','responsibleId']),
   nextDate:first(item,['LastTrackNextDate','lastTrackNextDate','NextDate','nextDate','ScheduledDate','scheduledDate']),
   nextTime:first(item,['LastTrackNextTime','lastTrackNextTime','NextTime','nextTime']),
   creatorId:first(item,['CauserId','causerId','CreatedById','createdById']),
   creator:value(first(item,['CauserName','causerName','CreatedByName','createdByName'])),
   createdAt:first(item,['CreationTime','creationTime','CreatedAt','createdAt']),
   lastDescription:first(item,['LastTrackDesc','lastTrackDesc','Desc','desc']),
   canDelete:demo&&!!routes.deleteCase ? true : bool(first(item,['CanDelete','canDelete']))
 }; if(result.id===null) throw new Error('شناسه TrackId در پاسخ لیست وجود ندارد.'); return result;
}
function unwrap(response){let res = response && Object.prototype.hasOwnProperty.call(response,'d')? response.d:response;
 if(typeof res==='string'){try{res=JSON.parse(res);}catch(e){throw new Error('پاسخ API معتبر نیست.');}}
 if(res && (res.success===false || res.Success===false || res.Result===false))throw new Error(res.message||res.Message||'سرویس پیگیری درخواست را رد کرد.');
 return res && (res.data!==undefined || res.Data!==undefined)?res.data??res.Data:res;}
function normalizePage(res){const r=unwrap(res);const arr=Array.isArray(r)?r:first(r,['items','Items','rows','Rows','tracks','Tracks','results','Results']);
 if(!Array.isArray(arr))throw new Error('پاسخ سرویس باید آرایه پرونده‌ها یا {items,totalCount} باشد.');
 const total=Array.isArray(r)?r.length:Number(first(r,['totalCount','TotalCount','total','Total','count','Count'])??arr.length);
 if(!Number.isSafeInteger(total)||total<0)throw new Error('تعداد کل رکوردهای سرویس نامعتبر است.');
 return {rows:arr.map(normalize),total};}
function serverGet(route, params){return new Promise((resolve,reject)=>{
 if(typeof w.ajaxGet!=='function'){reject(new Error('تابع ajaxGet از مسترپیج پیدا نشد.'));return;}
 const str=new URLSearchParams();Object.keys(params||{}).forEach(k=>{if(params[k]!==''&&params[k]!==null&&params[k]!==undefined)str.set(k,params[k]);});
 const url=route+(route.includes('?')?'&':'?')+str.toString();
 try{w.ajaxGet(url,resolve,reject);}catch(e){reject(e);}
});}
function serverPost(route,payload){try{
 if(demo && route===routes.deleteCase){sampleRows=sampleRows.filter(x=>String(x.TrackId)!==String(payload.trackId));return Promise.resolve({success:true,data:{id:payload.trackId}});}
 if(typeof w.ajaxAuthCall!=='function')return Promise.reject(new Error('تابع ajaxAuthCall از مسترپیج پیدا نشد.'));
 return Promise.resolve(w.ajaxAuthCall('POST',route,payload));
}catch(e){return Promise.reject(e);}}
function demoRead(p){let all=sampleRows.map(normalize);const q=digits(p.search||'').trim().toLowerCase();
 all=all.filter(r => (!q || [r.id,r.familyTitle,r.typeTitle,r.lastDescription,r.creator].some(v=>digits(v||'').toLowerCase().includes(q)))&&
 (!p.familyId||String(r.familyId)===String(p.familyId))&&(!p.typeId || String(r.typeId||r.typeTitle)===String(p.typeId)||r.typeTitle===state.lookup.type[String(p.typeId)])&&
 (!p.creatorId||String(r.creatorId||r.creator)===String(p.creatorId)||r.creator===state.lookup.user[String(p.creatorId)])&&
 (!p.nextFrom || (r.nextDate&&normalizeDate(r.nextDate)>=p.nextFrom))&&(!p.nextTo || (r.nextDate&&normalizeDate(r.nextDate)<=p.nextTo))&&
 (!p.uncompletedOnly || !r.closed)&&(!p.failureReasonId || String(r.failureId)===String(p.failureReasonId)));
 return {rows:all.slice((p.pageIndex-1)*p.pageSize,p.pageIndex*p.pageSize),total:all.length};}
async function getPage(p){if(demo)return demoRead(p);
 if(typeof cfg.listProvider==='function')return normalizePage(await cfg.listProvider(p));
 if(!routes.list){const e=new Error('سرویس نمایش فهرست پرونده‌های پیگیری هنوز متصل نشده است. برای نمایش اطلاعات، مسیر معتبر API سراسری پیگیری‌ها باید توسط توسعه‌دهنده تنظیم شود.');e.code='TRACKING_LIST_NOT_CONFIGURED';throw e;}
 if(cfg.listMethod&&cfg.listMethod.toUpperCase()==='POST')return normalizePage(await serverPost(routes.list,p));
 return normalizePage(await serverGet(routes.list,toQuery(p)));}
/* Maps the page filters to GetTrackManageGridQuery (PageIndex is 0-based on the server; the page is 1-based). */
function toQuery(p){return {SearchText:p.search,FamilyId:p.familyId,TypeId:p.typeId,CreatorId:p.creatorId,FailureReasonId:p.failureReasonId,
 PendingOnly:p.uncompletedOnly?'true':'',NextFrom:p.nextFrom,NextTo:p.nextTo,PageIndex:p.pageIndex-1,PageSize:p.pageSize};}
function errMsg(e,fallback){return (e&&e.message)||(typeof w.getApiErrorMessage==='function'&&w.getApiErrorMessage(e))||(e&&e.status===403?'شما دسترسی لازم برای این عملیات را ندارید.':'')||fallback;}
function setAlert(msg,type){const e=by('mtAlert');e.hidden=!msg;e.textContent=msg||'';e.className='mt-alert'+(type?' mt-'+type:'');by('mtRetry').hidden=true;}
function busy(on){state.busy=on;by('mtApply').disabled=on;by('mtLoading').hidden=!on;}
function filters(){return {search:by('mtSearch').value.trim(),familyId:state.customerId,typeId:by('mtType').value,creatorId:by('mtCreator').value,
 uncompletedOnly:by('mtPendingOnly').checked,nextFrom:normalizeDate(by('mtNextFrom').value),nextTo:normalizeDate(by('mtNextTo').value),failureReasonId:by('mtFailureReason').value};}
function validate(f){if(f.nextFrom&&!validDate(f.nextFrom))throw new Error('تاریخ شروع پیگیری بعدی صحیح نیست.');if(f.nextTo&&!validDate(f.nextTo))throw new Error('تاریخ پایان پیگیری بعدی صحیح نیست.');if(f.nextFrom&&f.nextTo&&f.nextFrom>f.nextTo)throw new Error('تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد.');return f;}
async function reload(){const token=++state.request;let p={...state.filters,pageIndex:state.page,pageSize:state.size};setAlert('');busy(true);
 try{const data=await getPage(p);if(token!==state.request)return;state.rows=data.rows;state.total=data.total;
 if(state.total && state.page>Math.ceil(state.total/state.size)){state.page=Math.max(1,Math.ceil(state.total/state.size));busy(false);return reload();}
 render();}catch(e){if(token!==state.request)return;state.rows=[];state.total=0;render();by('mtEmpty').hidden=true;setAlert(errMsg(e,'دریافت پیگیری‌ها انجام نشد.'), e.code==='TRACKING_LIST_NOT_CONFIGURED'?'':'error');by('mtRetry').hidden=false;}finally{if(token===state.request)busy(false);}}
function outcome(row){if(!row.closed)return '<span class="mt-badge mt-pending">در جریان</span>';
 if(row.success===true)return '<span class="mt-badge mt-success">موفق</span>';
 if(row.success===false)return '<span class="mt-badge mt-failed">ناموفق</span>'+ (row.failureReason?'<span class="mt-reason">'+esc(row.failureReason)+'</span>':'<span class="mt-reason">علت ثبت نشده</span>');
 return '<span class="mt-badge mt-pending">نتیجه نامشخص</span>';}
function actions(row, mobile){const delDisabled=!routes.deleteCase || !row.canDelete;
 const b='<button type="button" class="'+(mobile?'mt-mobile-view':'mt-icon-btn')+'" data-mt-open="'+esc(row.id)+'" title="مشاهده پرونده و سوابق" aria-label="مشاهده پرونده '+esc(row.id)+'">'+svg('detail')+(mobile?' مشاهده پرونده':'')+'</button>';
 const x='<button type="button" class="'+(mobile?'mt-danger':'mt-icon-btn mt-delete-btn')+'" data-mt-delete="'+esc(row.id)+'" title="'+(delDisabled?'مجوز یا API حذف پرونده تأیید نشده':'حذف پرونده')+'" aria-label="حذف پرونده '+esc(row.id)+'" '+(delDisabled?'disabled':'')+'>'+svg('delete')+(mobile?' حذف':'')+'</button>';
 return b+x;}
function familyName(r){const link=w.MahyaCustomerProfileLink;return link&&r.canViewProfile?link.html(r.familyId,r.familyTitle,true):esc(r.familyTitle);}
function tableRow(r){return '<tr><td>'+familyName(r)+'</td><td>'+esc(r.typeTitle)+'</td><td><span class="mt-badge '+(r.closed?'mt-closed':'mt-open')+'">'+(r.closed?'بسته شده':'باز')+'</span></td><td><div class="mt-result-wrap">'+outcome(r)+'</div></td><td><span class="mt-dateval">'+esc(fmtTime(r.lastDate,r.lastTime))+'</span></td><td>'+esc(r.lastBy)+'</td><td><span class="mt-dateval">'+esc(fmtTime(r.nextDate,r.nextTime))+'</span></td><td>'+esc(r.creator)+'</td><td><span class="mt-dateval">'+esc(value(r.createdAt))+'</span></td><td><div class="mt-actions">'+actions(r,false)+'</div></td></tr>';}
function mobileRow(r){const field=(l,v)=>'<div class="mt-card-field"><small>'+l+'</small><span>'+v+'</span></div>';
 return '<article class="mt-case-card"><div class="mt-card-head"><div><strong>'+familyName(r)+'</strong><small>'+esc(r.typeTitle)+' · پرونده '+esc(r.id)+'</small></div><span class="mt-badge '+(r.closed?'mt-closed':'mt-open')+'">'+(r.closed?'بسته':'باز')+'</span></div><div class="mt-card-grid">'+
 field('نتیجه پیگیری',outcome(r))+field('آخرین پیگیری',esc(fmtTime(r.lastDate,r.lastTime)))+field('آخرین پیگیری‌کننده',esc(r.lastBy))+field('پیگیری بعدی',esc(fmtTime(r.nextDate,r.nextTime)))+field('ثبت‌کننده',esc(r.creator))+field('تاریخ و ساعت ثبت',esc(value(r.createdAt)))+'</div><div class="mt-card-actions">'+actions(r,true)+'</div></article>';}
function render(){by('mtTableBody').innerHTML=state.rows.map(tableRow).join('');by('mtMobileCards').innerHTML=state.rows.map(mobileRow).join('');
 by('mtCount').textContent=fa(state.total);by('mtTotal').textContent=fa(state.total);by('mtPage').textContent=fa(state.page);
 by('mtEmpty').hidden=state.rows.length>0 || state.total>0;
 by('mtTableWrap').hidden=state.rows.length===0;by('mtMobileCards').hidden=state.rows.length===0;
 by('mtPrev').disabled=state.page<=1;by('mtNext').disabled=state.page*state.size>=state.total;
 by('mtExportBtn').disabled=!state.rows.length;}
function renderChips(){let f=state.filters,chips=[];
 const add=(key,label,val)=>{if(val||val===true)chips.push({key,label,text:String(val===true?label:label+': '+val)});};
 add('search','جستجو',f.search);add('familyId','مشتری',state.customerId?state.customerTitle:'');
 add('typeId','نوع پیگیری',f.typeId?(state.lookup.type[f.typeId]||'انتخاب‌شده'):'');
 add('creatorId','ثبت‌کننده',f.creatorId?(state.lookup.user[f.creatorId]||'انتخاب‌شده'):'');
 add('nextFrom','از تاریخ',f.nextFrom);add('nextTo','تا تاریخ',f.nextTo);
 add('failureReasonId','علت ناموفق',f.failureReasonId?(state.lookup.failure[f.failureReasonId]||'انتخاب‌شده'):'');
 add('uncompletedOnly','انجام‌نشده',f.uncompletedOnly);
 by('mtFilterChips').innerHTML=chips.length?chips.map(c=>'<span class="f2-chip">'+esc(c.text)+'<button data-mt-chip="'+esc(c.key)+'" type="button" aria-label="حذف فیلتر '+esc(c.label)+'">×</button></span>').join(''):'<span class="f2-filter-none">فیلتری اعمال نشده</span>';
 by('mtClearAll').hidden=!chips.length;}
function apply(){try{state.filters=validate(filters());state.page=1;renderChips();reload();}catch(e){setAlert(e.message,'error');}}
function clearCustomer(){state.customerId='';state.customerTitle='';by('mtCustomerInput').value='';by('mtCustomerInput').setAttribute('aria-expanded','false');by('mtCustomerClear').hidden=true;by('mtCustomerResults').hidden=true;}
function removeChip(k){if(k==='familyId')clearCustomer();else if(k==='uncompletedOnly')by('mtPendingOnly').checked=false;else {let map={search:'mtSearch',typeId:'mtType',creatorId:'mtCreator',nextFrom:'mtNextFrom',nextTo:'mtNextTo',failureReasonId:'mtFailureReason'};if(map[k])by(map[k]).value='';}apply();}
function selectCustomer(id,title){state.customerId=String(id);state.customerTitle=String(title);by('mtCustomerInput').value=title;by('mtCustomerClear').hidden=false;by('mtCustomerInput').setAttribute('aria-expanded','false');by('mtCustomerResults').hidden=true;}
let customerRequest=0;
async function customerSearch(){const q=by('mtCustomerInput').value.trim();if(!q){setAlert('نام یا شماره موبایل مشتری را وارد کنید.','error');return;}
 const req=++customerRequest;const list=by('mtCustomerResults');list.hidden=false;list.textContent='در حال جستجو...';by('mtCustomerInput').setAttribute('aria-expanded','true');
 try{const rows=demo?sampleRows.map(x=>({id:x.FamilyId,title:x.FamilyTitle})).filter((r,i,a)=>a.findIndex(y=>y.id===r.id)===i&&r.title.includes(q)):unwrap(await serverGet(routes.families,{search:q,filterFamilyId:0}));if(req!==customerRequest)return;
 const a=Array.isArray(rows)?rows:[];list.textContent='';if(!a.length){list.textContent='مشتری‌ای پیدا نشد.';return;}
 a.slice(0,30).forEach(item=>{const id=first(item,['id','Id','FamilyId','familyId']),title=first(item,['familyTitle','FamilyTitle','title','Title']);if(id==null||title==null)return;
 const btn=d.createElement('button');btn.type='button';btn.setAttribute('role','option');btn.textContent=String(title);btn.addEventListener('click',()=>selectCustomer(id,title));list.appendChild(btn);});
 }catch(e){if(req!==customerRequest)return;list.textContent='خطا در جستجوی مشتری.';setAlert(errMsg(e,'دریافت اطلاعات مشتری انجام نشد.'),'error');}}
function fillSelect(id,items,dict){const s=by(id);if(!s)return;const old=s.value;
 items.forEach(x=>{const k=first(x,['id','Id','value','Value']),v=first(x,['title','Title','name','Name','fullName','FullName']);if(k==null||v==null)return;const opt=d.createElement('option');opt.value=String(k);opt.textContent=String(v);s.appendChild(opt);dict[String(k)]=String(v);});s.value=old;}
function loadLookups(){if(demo){fillSelect('mtType',[{id:1,title:'هماهنگی انتخاب عکس'},{id:2,title:'استعلام قیمت'},{id:3,title:'تحویل آلبوم'}],state.lookup.type);
 fillSelect('mtCreator',[{id:21,title:'زهرا محمدی'},{id:22,title:'مریم حسینی'},{id:23,title:'مدیر سیستم'}],state.lookup.user);
 fillSelect('mtFailureReason',[{id:1,title:'عدم پاسخگویی مشتری'},{id:2,title:'عدم توافق در قیمت'}],state.lookup.failure);return;}
 for(const [route,id,key] of [[routes.types,'mtType','type'],[routes.creators,'mtCreator','user'],[routes.failureReasons,'mtFailureReason','failure']]){
  if(typeof w.ajaxGet!=='function')continue;
  w.ajaxGet(route,(result)=>{try{const arr=unwrap(result);if(Array.isArray(arr)){fillSelect(id,arr,state.lookup[key]);renderChips();}}catch(e){setAlert(errMsg(e,'دریافت فهرست‌های فیلتر انجام نشد.'),'error');}},()=>{setAlert('دریافت فهرست‌های فیلتر انجام نشد؛ صفحه را دوباره بارگذاری کنید.','error');}).catch(()=>{});
 }}
function openCase(id){const r=state.rows.find(x=>String(x.id)===String(id));if(!r)return;try{
 if(typeof w.loadCaseDetails!=='function')throw new Error('مدال‌های پیگیری در مسترپیج بارگذاری نشده‌اند.');
 if(w.trackingManagePageContext) {w.trackingManagePageContext.active=true;w.trackingManagePageContext.closed=!!r.closed;}
 if(r.familyId!=null)w.familyId_ForTracking=r.familyId;
 w.loadCaseDetails(r.id,r.lastById || (r.lastDate?1:0),'manageTrackingPage');
 }catch(e){setAlert(e.message,'error');}}
function openDelete(id){const r=state.rows.find(x=>String(x.id)===String(id));if(!r)return;
 if(!routes.deleteCase||!r.canDelete){setAlert('برای حذف، API واقعی حذف پرونده و مجوز CanDelete باید توسط سرور تأیید شده باشد.','error');return;}
 state.deleteRow=r;by('mtDeleteCaseLabel').textContent='پرونده '+r.id+' · '+r.familyTitle;by('mtDeleteConfirm').checked=false;by('mtDeleteSave').disabled=true;by('mtDeleteError').hidden=true;
 by('mtDeleteOverlay').hidden=false;by('mtDeleteClose').focus();}
function closeDelete(){by('mtDeleteOverlay').hidden=true;state.deleteRow=null;}
async function saveDelete(){const r=state.deleteRow;if(!r||!by('mtDeleteConfirm').checked)return;const b=by('mtDeleteSave');b.disabled=true;
 try{const result=unwrap(await serverPost(routes.deleteCase,{trackId:r.id}));if(result===false)throw new Error('حذف پرونده تأیید نشد.');closeDelete();await reload();setAlert('پرونده با موفقیت حذف شد.','success-message');}
 catch(e){by('mtDeleteError').textContent=errMsg(e,'حذف پرونده انجام نشد.');by('mtDeleteError').hidden=false;}
 finally{if(state.deleteRow)b.disabled=!by('mtDeleteConfirm').checked;}}
function exportRows(rows){return [['مشتری','نوع پیگیری','وضعیت پرونده','وضعیت موفقیت','علت عدم موفقیت','آخرین پیگیری','آخرین پیگیری‌کننده','پیگیری بعدی','ثبت‌کننده','تاریخ و ساعت ثبت','شماره پرونده'],...rows.map(r=>[r.familyTitle,r.typeTitle,r.closed?'بسته':'باز',!r.closed?'در جریان':r.success===true?'موفق':r.success===false?'ناموفق':'نامشخص',r.failureReason,fmtTime(r.lastDate,r.lastTime),r.lastBy,fmtTime(r.nextDate,r.nextTime),r.creator,r.createdAt,r.id])];}
async function doExport(mode){if(!state.total)return;const button=by('mtExportBtn');const initial=button.innerHTML;by('mtExportMenu').hidden=true;button.disabled=true;button.textContent='در حال تهیه خروجی...';
 try{let rows=state.rows;if(mode==='all'){rows=[];let pg=1;let total=Infinity;const max=20000;while(rows.length<total){const a=await getPage({...state.filters,pageIndex:pg,pageSize:200});total=a.total;rows.push(...a.rows);if(rows.length>max)throw new Error('نتایج بیش از ۲۰٬۰۰۰ مورد است؛ خروجی باید سمت سرور انجام شود.');if(!a.rows.length && rows.length<total)throw new Error('خروجی لیست صفحه‌بندی ناقص است.');pg++;}}
 if(!w.StudioTrackingExcelV3)throw new Error('ماژول خروجی اکسل بارگذاری نشده.');w.StudioTrackingExcelV3.save(exportRows(rows),'ManageTracking.xlsx');}
 catch(e){setAlert(errMsg(e,'تهیه خروجی انجام نشد.'),'error');}finally{button.innerHTML=initial;button.disabled=!state.rows.length;}}
function init(){
 by('mtFilterForm').addEventListener('submit',e=>{e.preventDefault();apply();});
 by('mtRetry').addEventListener('click',()=>reload());
 if(w.jQuery&&w.jQuery.fn&&typeof w.jQuery.fn.persianDatepicker==='function'){try{w.jQuery('#mtNextFrom,#mtNextTo').persianDatepicker({format:'YYYY/MM/DD',initialValue:false,autoClose:true,calendar:{persian:{locale:'fa'}}});}catch(e){}}
 by('mtExpand').addEventListener('click',()=>{const x=by('mtAdvanced').classList.toggle('mt-expanded');by('mtAdvanced').classList.toggle('f2-is-open',x);by('mtExpand').setAttribute('aria-expanded',String(x));});
 by('mtClearAll').addEventListener('click',()=>{for(const id of ['mtSearch','mtType','mtCreator','mtNextFrom','mtNextTo','mtFailureReason'])by(id).value='';by('mtPendingOnly').checked=false;clearCustomer();apply();});
 by('mtFilterChips').addEventListener('click',e=>{const t=e.target.closest('[data-mt-chip]');if(t)removeChip(t.dataset.mtChip);});
 by('mtCustomerSearch').addEventListener('click',customerSearch);
 by('mtCustomerInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();customerSearch();}});
 by('mtCustomerInput').addEventListener('input',()=>{if(state.customerId) {state.customerId='';state.customerTitle='';by('mtCustomerClear').hidden=true;}customerRequest++;by('mtCustomerResults').hidden=true;});
 by('mtCustomerClear').addEventListener('click',clearCustomer);
 d.addEventListener('click',e=>{if(!e.target.closest('#mtCustomerInput,#mtCustomerSearch,#mtCustomerResults')){by('mtCustomerResults').hidden=true;by('mtCustomerInput').setAttribute('aria-expanded','false');}});
 by('mtPageSize').addEventListener('change',()=>{state.size=Number(by('mtPageSize').value);state.page=1;reload();});
 by('mtPrev').addEventListener('click',()=>{if(state.page>1){state.page--;reload();}});
 by('mtNext').addEventListener('click',()=>{if(state.page*state.size<state.total){state.page++;reload();}});
 root.addEventListener('click',e=>{const o=e.target.closest('[data-mt-open]');const x=e.target.closest('[data-mt-delete]');if(o)openCase(o.dataset.mtOpen);if(x)openDelete(x.dataset.mtDelete);});
 by('mtExportBtn').addEventListener('click',()=>{by('mtExportMenu').hidden=!by('mtExportMenu').hidden;});
 by('mtExportMenu').addEventListener('click',e=>{const b=e.target.closest('[data-mt-export]');if(b)doExport(b.dataset.mtExport);});
 d.addEventListener('click',e=>{if(!e.target.closest('#mtExportWrap'))by('mtExportMenu').hidden=true;});
 by('mtDeleteClose').addEventListener('click',closeDelete);by('mtDeleteCancel').addEventListener('click',closeDelete);
 by('mtDeleteOverlay').addEventListener('click',e=>{if(e.target===by('mtDeleteOverlay'))closeDelete();});
 d.addEventListener('keydown',e=>{if(e.key==='Escape'&&!by('mtDeleteOverlay').hidden)closeDelete();});
 by('mtDeleteConfirm').addEventListener('change',()=>{by('mtDeleteSave').disabled=!by('mtDeleteConfirm').checked;});
 by('mtDeleteSave').addEventListener('click',saveDelete);
 if(w.jQuery){w.jQuery('#trackDetailModal,#newTrackingModal,#FinishedTrackingModal').on('hidden.bs.modal',()=>{if(w.trackingManagePageContext&&w.trackingManagePageContext.active)reload();});}
 loadLookups();apply();
}
w.ManageTrackingApp={reload:()=>reload(),getState:()=>({page:state.page,total:state.total}),openCase};
/* Existing Master script calls this after adding/editing/deleting a tracking detail. */
w.loadTableDataFollow=()=>reload();
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init);else init();
})(window,document);
