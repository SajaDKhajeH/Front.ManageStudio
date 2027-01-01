/* ManageCheque V3. Integration-only API endpoints documented in API-CONTRACT-FA.md.
   No writes are made unless the authenticated backend endpoints are available.
   NEVER treat a pending cheque as a successful cash payment.
*/
(function (win, doc) {
  'use strict';
  const root = doc.getElementById('manageChequeApp');
  if (!root) return;
  const demo = !!(win.StudioChequeConfig && win.StudioChequeConfig.demoMode);
  const routes = Object.assign({
    list:'/Pay/GetCheques', update:'/Pay/UpdateCheque', status:'/Pay/ChangeChequeStatus',
    remove:'/Pay/DeleteCheque', history:'/Pay/GetChequeHistory', families:'/Family/GetAllFamilies', accounts:'/BasicData/FundAndBanks'
  }, (win.StudioChequeConfig && win.StudioChequeConfig.routes) || {});
  const $ = id => doc.getElementById(id);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const latin = v => String(v == null ? '' : v).replace(/[۰-۹]/g, x => String(x.charCodeAt(0)-1776)).replace(/[٠-٩]/g, x => String(x.charCodeAt(0)-1632));
  const moneyInt = v => { const s=latin(v).replace(/[\s,٬،]/g,''); if (!/^\d+$/.test(s)) return NaN; const n=Number(s); return Number.isSafeInteger(n)?n:NaN; };
  const cur = () => typeof getCurrency === 'function' ? getCurrency() : '';
  const nf = n => Number(n||0).toLocaleString('fa-IR',{maximumFractionDigits:0});
  const jalali = v => latin(v).replace(/[-.]/g,'/').trim();
  const validDate = v => /^1[34]\d{2}\/(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])$/.test(jalali(v));
  const sameText = (a,b) => latin(a).replace(/ي/g,'ی').replace(/ك/g,'ک').trim().toLowerCase() === latin(b).replace(/ي/g,'ی').replace(/ك/g,'ک').trim().toLowerCase();
  const statuses = {Pending:'در انتظار وصول',Cleared:'پاس شده',Overdue:'سررسید گذشته',Bounced:'برگشت خورده',Returned:'عودت داده شده'};
  const statusCSS = {Pending:'pending',Cleared:'cleared',Overdue:'overdue',Bounced:'bounced',Returned:'returned'};
  const icons = {
    edit:'<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L9 17l-4 1 1-4Z"/>',
    status:'<path d="M4 7h13M4 12h9M4 17h13M16 14l3 3 4-5"/>',
    history:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2M3 5v4h4"/>',
    remove:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3"/>'
  };
  const icon = (name) => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
  const todayJalali = () => {
    try { const f = new Intl.DateTimeFormat('en-US-u-ca-persian',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'});
      const p=f.formatToParts(new Date()); const o={};p.forEach(x=>o[x.type]=x.value); return `${o.year}/${o.month}/${o.day}`; } catch(e) {return '';} };
  const currentDay = todayJalali();
  const effectiveStatus = row => { const s=row.status || 'Pending'; return (s==='Pending' && validDate(row.dueDate) && currentDay && jalali(row.dueDate)<currentDay) ? 'Overdue' : s; };
  const state = {page:1,size:10,total:0,rows:[],filters:{},familyId:'',familyTitle:'',modal:null,current:null,loading:false,request:0};
  const paths = {edit:'stcEditForm',status:'stcStatusForm',history:'stcHistoryPanel',remove:'stcDeletePanel'};
  let demoRows = [
    {id:1143,familyId:12,familyTitle:'هادی / پهلوان',amount:12000000,ownerName:'هادی پهلوان',checkNumber:'000123456',bankName:'بانک ملت',branchName:'شعبه مرکزی',dueDate:'1405/09/20',status:'Pending',createdAt:'1405/08/18 - 15:26',createdBy:'زهرا محمدی',projectCode:'1027',projectId:1027,description:'بابت آلبوم',version:1},
    {id:1144,familyId:13,familyTitle:'ریحانه مختاری‌پور',amount:8500000,ownerName:'رضا مختاری‌پور',checkNumber:'113200780',bankName:'بانک پاسارگاد',branchName:'شعبه میدان',dueDate:'1405/08/02',status:'Pending',createdAt:'1405/08/03 - 10:40',createdBy:'مدیر سیستم',projectCode:'1019',projectId:1019,description:'مرحله دوم تسویه',version:1},
    {id:1145,familyId:14,familyTitle:'مجید هادی',amount:5000000,ownerName:'مجید هادی',checkNumber:'100803425',bankName:'بانک ملی',branchName:'',dueDate:'1405/08/25',status:'Cleared',createdAt:'1405/07/19 - 09:31',createdBy:'زهرا محمدی',projectCode:'990',projectId:990,description:'',version:2},
    {id:1146,familyId:15,familyTitle:'مریم رضایی',amount:15000000,ownerName:'علی رضایی',checkNumber:'020199444',bankName:'بانک تجارت',branchName:'اصفهان',dueDate:'1405/09/04',status:'Bounced',createdAt:'1405/08/10 - 12:11',createdBy:'زهرا محمدی',projectCode:'1088',projectId:1088,description:'',version:3},
    {id:1147,familyId:16,familyTitle:'نرگس کیانی',amount:7300000,ownerName:'میلاد کیانی',checkNumber:'998004020',bankName:'بانک صادرات',branchName:'شماره ۳',dueDate:'1405/10/10',status:'Returned',createdAt:'1405/08/17 - 16:05',createdBy:'مدیر سیستم',projectCode:'1110',projectId:1110,description:'',version:2},
    {id:1148,familyId:17,familyTitle:'فرزانه پورآتیه',amount:23000000,ownerName:'امیر پورآتیه',checkNumber:'000700123',bankName:'بانک سپه',branchName:'کاشان',dueDate:'1405/09/16',status:'Pending',createdAt:'1405/08/15 - 11:10',createdBy:'زهرا محمدی',projectCode:'1120',projectId:1120,description:'',version:1},
    {id:1149,familyId:18,familyTitle:'مهدی موسوی',amount:4000000,ownerName:'مهدی موسوی',checkNumber:'543212456',bankName:'بانک رسالت',branchName:'کاشان',dueDate:'1405/07/18',status:'Pending',createdAt:'1405/06/11 - 14:50',createdBy:'مدیر سیستم',projectCode:'997',projectId:997,description:'',version:1},
    {id:1150,familyId:19,familyTitle:'زهرا قاسمی',amount:9100000,ownerName:'مهدی قاسمی',checkNumber:'999000201',bankName:'بانک ملت',branchName:'شعبه مرکزی',dueDate:'1405/08/27',status:'Pending',createdAt:'1405/08/11 - 08:15',createdBy:'زهرا محمدی',projectCode:'1033',projectId:1033,description:'',version:1}
  ];
  const demoLog = {};
  function byId(id){return state.rows.find(r=>String(r.id)===String(id));}
  function getRole(){if(demo)return win.StudioChequeConfig.role||'Admin';try{const s=typeof win.getLocalStorage==='function'?win.getLocalStorage('login'):win.localStorage.getItem('login');return JSON.parse(s||'{}').role || '';}catch(e){return '';}}
  function qstring(data){ const p=new URLSearchParams(); Object.keys(data).forEach(k=>{if(data[k]!==null&&data[k]!==undefined&&data[k]!=='')p.set(k,data[k]);}); return p.toString(); }
  function requestGet(route,params){ if(demo)return mockGet(route,params); return new Promise((resolve,reject)=>{if(typeof win.ajaxGet!=='function')return reject(new Error('تابع ajaxGet در Master موجود نیست.')); try{win.ajaxGet(route+(params?'?'+qstring(params):''), resolve, reject);}catch(e){reject(e);} }); }
  function requestPost(route,data){ if(demo)return mockPost(route,data);return new Promise((resolve,reject)=>{if(typeof win.ajaxPost!=='function')return reject(new Error('تابع ajaxPost در Master موجود نیست.'));try{win.ajaxPost(route,data,resolve,reject);}catch(e){reject(e);} }); }
  function unwrap(res){if(res && res.success===false)throw new Error(res.message||'درخواست ناموفق بود.');if(res && res.success===true)return res.data??{};return res;}
  function normalizeRow(r){return {id:r.id, familyId:r.familyId,familyTitle:r.familyTitle||r.customerTitle||'', amount:Number(r.amount),ownerName:r.ownerName||'', checkNumber:String(r.checkNumber??''),bankName:r.bankName||'',branchName:r.branchName||'',dueDate:jalali(r.dueDate||''),status:r.status||'Pending',createdAt:r.createdAt||'',createdBy:r.createdBy||'',projectCode:String(r.projectCode??''),projectId:r.projectId,description:r.description||'',version:r.version??null,allowedStatuses:r.allowedStatuses||null};}
  function normalizePage(res){const d=unwrap(res);const a=Array.isArray(d)?d:(d && (d.items||d.results||d.cheques)); if(!Array.isArray(a)) throw new Error('قالب خروجی لیست چک‌ها با قرارداد API مطابقت ندارد.');const total=Array.isArray(d)?a.length:(Number(d.totalCount??d.count??a.length));if(!Number.isSafeInteger(total)||total<0)throw new Error('تعداد کل نتایج نامعتبر است.');return {items:a.map(normalizeRow),total};}
  function mockGet(route,p){return new Promise(resolve=>setTimeout(()=>{
    if(route===routes.families){const t=latin(p?.search||'').toLowerCase();resolve(demoRows.map(r=>({id:r.familyId,title:r.familyTitle,familyTitle:r.familyTitle})).filter((r,i,a)=>a.findIndex(x=>x.id===r.id)===i && r.title.toLowerCase().includes(t)));return;}
    if(route===routes.accounts){resolve([{id:1,title:'بانک ملت'},{id:2,title:'صندوق سام'}]);return;}
    if(route===routes.history){const row=demoRows.find(r=>String(r.id)===String(p.chequeId));resolve({success:true,data:{items:(demoLog[p.chequeId]||[{action:'Create',actorName:row?.createdBy||'مدیر سیستم',createdAt:row?.createdAt||'',changes:[{field:'status',oldValue:'',newValue:'Pending'}]}])}});return;}
    let filtered=demoRows.filter(r=>{let s=effectiveStatus(r);const search=latin(p.search||'').toLowerCase();return (!p.familyId||String(r.familyId)===String(p.familyId))&&(!search||[r.familyTitle,r.ownerName,r.checkNumber,r.projectCode,r.bankName].some(x=>latin(x).toLowerCase().includes(search)))&&(!p.dueFrom||r.dueDate>=p.dueFrom)&&(!p.dueTo||r.dueDate<=p.dueTo)&&(!p.status||s===p.status)&&(!p.amountMin||r.amount>=Number(p.amountMin))&&(!p.amountMax||r.amount<=Number(p.amountMax));});const start=(Number(p.pageIndex)-1)*Number(p.pageSize); resolve({success:true,data:{items:filtered.slice(start,start+Number(p.pageSize)),totalCount:filtered.length}});
  },150));}
  function mockPost(route,data){return new Promise(resolve=>setTimeout(()=>{
    const row=demoRows.find(r=>String(r.id)===String(data.chequeId)); if(!row){resolve({success:false,message:'چک پیدا نشد.'});return;}
    const old={...row};let act='Edit',changes=[];
    if(route===routes.update){Object.assign(row,{amount:data.amount,ownerName:data.ownerName,bankName:data.bankName,branchName:data.branchName,checkNumber:data.checkNumber,dueDate:data.dueDate,description:data.description});}
    else if(route===routes.status){row.status=data.newStatus;act='StatusChange';}
    else if(route===routes.remove){act='Delete';demoRows=demoRows.filter(r=>r.id!==row.id);}
    Object.keys(old).forEach(k=>{if(row[k]!==old[k])changes.push({field:k,oldValue:old[k],newValue:row[k]});});if(route===routes.remove)changes.push({field:'deleted',oldValue:false,newValue:true});
    row.version=(Number(row.version)||0)+1;
    if(!demoLog[row.id])demoLog[row.id]=[{action:'Create',actorName:old.createdBy,createdAt:old.createdAt,changes:[]}];
    demoLog[row.id].unshift({action:act,actorName:'مدیر آزمایشی',createdAt:'1405/08/22 - 12:10',note:data.reason||data.note||'',changes});resolve({success:true,data:{id:row.id}});
  },240));}
  function setAlert(message,type){const el=$('stcAlert');el.textContent=message||'';el.hidden=!message;el.className='stc-alert'+(type?' stc-alert-'+type:'');}
  function setBusy(b){state.loading=b;$('stcLoading').hidden=!b; $('stcApply').disabled=b;}
  function getInputs(){const v=id=>$(id).value.trim();return {search:v('stcSearch'),familyId:state.familyId,dueFrom:jalali(v('stcDueFrom')),dueTo:jalali(v('stcDueTo')),status:v('stcStatus'),amountMin:v('stcAmountMin'),amountMax:v('stcAmountMax')};}
  function validateFilters(f){if(f.dueFrom&&!validDate(f.dueFrom))throw new Error('تاریخ شروع سررسید معتبر نیست.');if(f.dueTo&&!validDate(f.dueTo))throw new Error('تاریخ پایان سررسید معتبر نیست.');if(f.dueFrom&&f.dueTo&&f.dueFrom>f.dueTo)throw new Error('تاریخ شروع پس از تاریخ پایان است.');for(const n of ['amountMin','amountMax'])if(f[n] && !Number.isSafeInteger(moneyInt(f[n])))throw new Error('مبلغ فیلتر باید عدد صحیح معتبر باشد.');if(f.amountMin&&f.amountMax&&moneyInt(f.amountMin)>moneyInt(f.amountMax))throw new Error('حداقل مبلغ نباید از حداکثر بیشتر باشد.');return Object.assign(f,{amountMin:f.amountMin?moneyInt(f.amountMin):'',amountMax:f.amountMax?moneyInt(f.amountMax):''});}
  function appliedChips(){const labels={search:'جستجو',familyId:'مشتری',dueFrom:'از سررسید',dueTo:'تا سررسید',status:'وضعیت',amountMin:'حداقل مبلغ',amountMax:'حداکثر مبلغ'};const f=state.filters,wrap=$('stcFilterChips');wrap.innerHTML='';let any=false;Object.keys(labels).forEach(key=>{if(!f[key])return;any=true;const value=key==='familyId' ? state.familyTitle : key==='status'?statuses[f[key]]: key.startsWith('amount')?nf(f[key])+' '+cur():f[key];const c=doc.createElement('span');c.className='f2-chip';c.textContent=labels[key]+': '+value+' ';const b=doc.createElement('button');b.type='button';b.textContent='×';b.setAttribute('aria-label','حذف فیلتر '+labels[key]);b.addEventListener('click',()=>removeFilter(key));c.appendChild(b);wrap.appendChild(c);});if(!any)wrap.innerHTML='<span class="f2-filter-none">فیلتری اعمال نشده</span>';$('stcClearAll').hidden=!any;}
  function removeFilter(key){const inputIds={search:'stcSearch',dueFrom:'stcDueFrom',dueTo:'stcDueTo',status:'stcStatus',amountMin:'stcAmountMin',amountMax:'stcAmountMax'};if(key==='familyId')clearCustomer();else $(inputIds[key]).value='';apply();}
  async function load(){let seq=++state.request;setBusy(true);setAlert('', '');try{const p={...state.filters,pageIndex:state.page,pageSize:state.size};const data=normalizePage(await requestGet(routes.list,p));if(seq!==state.request)return;state.rows=data.items;state.total=data.total;render();}catch(e){if(seq!==state.request)return;state.rows=[];state.total=0;render();setAlert('دریافت اطلاعات چک‌ها انجام نشد: '+(e&&e.message||'خطای ارتباط با سرور'),'error');}finally{if(seq===state.request){setBusy(false);render();}}}
  function apply(){try{state.filters=validateFilters(getInputs());state.page=1;appliedChips();load();}catch(e){setAlert(e.message,'error');}}
  const customer=(r,empty)=>window.MahyaCustomerProfileLink?window.MahyaCustomerProfileLink.markup(r.familyId,r.familyTitle||empty):esc(r.familyTitle||empty);
  function render(){const tbody=$('stcTableBody'), cards=$('stcMobileCards');tbody.innerHTML='';cards.innerHTML='';state.rows.forEach(r=>{const s=effectiveStatus(r),badge='<span class="stc-status stc-s-'+esc(statusCSS[s]||'pending')+'">'+esc(statuses[s]||s)+'</span>';
    const btn=(action,label,cls)=>'<button type="button" class="stc-icon-btn '+cls+'" data-stc-action="'+action+'" data-cheque-id="'+esc(r.id)+'" title="'+label+'" aria-label="'+label+'">'+icon(action)+'</button>';
    const buttons='<div class="stc-actions">'+btn('edit','ویرایش چک','')+btn('status','تغییر وضعیت','stc-status-btn')+btn('history','تاریخچه تغییرات','stc-history')+btn('remove','حذف چک','stc-danger')+'</div>';
    const tr=doc.createElement('tr');tr.innerHTML='<td>'+customer(r,'—')+'</td><td><span class="stc-amount">'+nf(r.amount)+'</span></td><td>'+esc(r.ownerName||'—')+'</td><td><span class="stc-code">'+esc(r.checkNumber)+'</span></td><td>'+esc(r.dueDate||'—')+'</td><td>'+badge+'</td><td>'+esc(r.createdAt||'—')+'</td><td>'+esc(r.createdBy||'—')+'</td><td>'+esc(r.projectCode||'—')+'</td><td>'+buttons+'</td>';tbody.appendChild(tr);
    const card=doc.createElement('article');card.className='stc-customer-card';card.innerHTML='<div class="stc-card-head"><div><h3>'+customer(r,'بدون عنوان')+'</h3><span class="stc-amount">'+nf(r.amount)+' '+cur()+'</span></div>'+badge+'</div><div class="stc-card-grid">'+[
      ['شماره چک',r.checkNumber],['تاریخ سررسید',r.dueDate],['صاحب چک',r.ownerName],['کد پروژه',r.projectCode],['ثبت‌کننده',r.createdBy],['زمان ثبت',r.createdAt],['بانک',r.bankName]
      ].map(([label,value])=>'<div><small>'+label+'</small><span>'+esc(value||'—')+'</span></div>').join('')+'</div><div class="stc-card-foot"><small>عملیات چک</small>'+buttons+'</div>';cards.appendChild(card);
  });$('stcCount').textContent=nf(state.total);$('stcTotal').textContent=nf(state.total);$('stcPage').textContent=nf(state.page);$('stcPageAmount').textContent=nf(state.rows.reduce((s,r)=>s+(Number.isSafeInteger(r.amount)?r.amount:0),0))+' '+cur();$('stcPrev').disabled=state.page<=1;$('stcNext').disabled=state.page*state.size>=state.total;$('stcTableWrap').hidden=!state.rows.length;$('stcEmpty').hidden=!!state.rows.length || !!state.loading;}
  function clearCustomer(){state.familyId='';state.familyTitle='';$('stcCustomerInput').value='';$('stcCustomerClear').hidden=true;closeCustomerResults();}
  function closeCustomerResults(){const x=$('stcCustomerResults');x.hidden=true;x.innerHTML='';$('stcCustomerInput').setAttribute('aria-expanded','false');}
  let familyRequest=0;
  async function findCustomer(){const phrase=$('stcCustomerInput').value.trim();if(!phrase){clearCustomer();return;}state.familyId='';state.familyTitle='';let n=++familyRequest;const box=$('stcCustomerResults');box.hidden=false;box.innerHTML='<div class="stc-hint">در حال جستجو...</div>';$('stcCustomerInput').setAttribute('aria-expanded','true');try{const raw=await requestGet(routes.families,{search:phrase,filterFamilyId:0});if(n!==familyRequest)return;let a=unwrap(raw);if(!Array.isArray(a)){a=a&&a.items||[];}box.innerHTML='';if(!a.length){box.innerHTML='<div class="stc-hint" style="padding:12px">مشتری پیدا نشد. فقط مشتریان ثبت‌شده قابل انتخاب‌اند.</div>';return;}a.slice(0,20).forEach(c=>{const id=c.id||c.familyId;const title=c.familyTitle||c.title;const b=doc.createElement('button');b.type='button';b.setAttribute('role','option');b.textContent=title;b.addEventListener('click',()=>{state.familyId=String(id);state.familyTitle=title;$('stcCustomerInput').value=title;$('stcCustomerClear').hidden=false;closeCustomerResults();});box.appendChild(b);});}catch(e){box.innerHTML='<div class="stc-hint" style="padding:12px">جستجوی مشتری ناموفق بود.</div>';}}
  let previousFocus=null;
  function openModal(kind,row){previousFocus=doc.activeElement;state.modal=kind;state.current=row;$('stcModalTitle').textContent=({edit:'ویرایش چک',status:'تغییر وضعیت چک',history:'تاریخچه تغییرات چک',remove:'حذف چک'})[kind];$('stcModalSubtitle').textContent='چک '+(row.checkNumber||'')+' • '+(row.familyTitle||'');Object.keys(paths).forEach(k=>$(paths[k]).hidden=k!==kind);$('stcFormError').hidden=true;$('stcModalSave').hidden=kind==='history';$('stcModalSave').textContent=({edit:'ذخیره تغییرات',status:'ثبت تغییر وضعیت',remove:'حذف چک'})[kind]||'';$('stcModalSave').className='f2-btn '+(kind==='remove'?'f2-btn-danger':'f2-btn-primary');
    if(kind==='edit'){const fields={stcEditAmount:nf(row.amount).replace(/[٬،]/g,','),stcEditOwner:row.ownerName,stcEditBank:row.bankName,stcEditBranch:row.branchName,stcEditNumber:row.checkNumber,stcEditDueDate:row.dueDate,stcEditDesc:row.description};Object.keys(fields).forEach(k=>$(k).value=fields[k]||'');}
    if(kind==='status'){$('stcNewStatus').value=row.status==='Overdue'?'Pending':row.status;$('stcStatusNote').value='';$('stcClearedDate').value=currentDay;const options=$('stcNewStatus').options;const allowed=Array.isArray(row.allowedStatuses)?row.allowedStatuses:(row.status==='Pending'?['Cleared','Bounced','Returned']:row.status==='Bounced'?['Pending','Returned']:[]);Array.from(options).forEach(opt=>{opt.disabled=(opt.value!==row.status&&!allowed.includes(opt.value));});$('stcModalSave').disabled=allowed.length===0;statusFields();}
    if(kind==='remove')$('stcDeleteReason').value='';
    $('stcModalOverlay').hidden=false;doc.body.style.overflow='hidden';$('stcModalClose').focus();if(kind==='status')fillAccounts();if(kind==='history')loadHistory(row.id);
  }
  function closeModal(){$('stcModalOverlay').hidden=true;doc.body.style.overflow='';state.modal=null;state.current=null;if(previousFocus&&typeof previousFocus.focus==='function')previousFocus.focus();}
  function modalError(s){const el=$('stcFormError');el.textContent=s;el.hidden=false;}
  function statusFields(){const cleared=$('stcNewStatus').value==='Cleared';$('stcClearedFields').hidden=!cleared;}
  function checkWriteResult(res){if(!res||res.success!==true)throw new Error((res&&res.message)||'سرور ثبت تغییرات را تأیید نکرد.');return res;}
  async function fillAccounts(){try{const raw=unwrap(await requestGet(routes.accounts));const arr=Array.isArray(raw)?raw:(raw?.items||[]);const box=$('stcCashBank');box.innerHTML='<option value="">انتخاب صندوق یا بانک</option>';arr.forEach(r=>{const option=doc.createElement('option');option.value=r.id;option.textContent=r.title||r.name;box.appendChild(option);});}catch(e){modalError('فهرست حساب‌های مقصد دریافت نشد؛ ثبت وضعیت پاس‌شده ممکن نیست.');}}
  async function saveModal(){const row=state.current;let body=null,route;try{if(!row)throw new Error('چک انتخاب نشده است.');
    const common={chequeId:row.id,expectedVersion:row.version};
    if(state.modal==='edit'){
      const amount=moneyInt($('stcEditAmount').value),date=jalali($('stcEditDueDate').value);
      if(!Number.isSafeInteger(amount)||amount<=0)throw new Error('مبلغ چک باید عدد صحیح بزرگ‌تر از صفر باشد.');
      if(!validDate(date))throw new Error('تاریخ سررسید معتبر نیست.');
      if(!$('stcEditOwner').value.trim()||!$('stcEditBank').value.trim()||!$('stcEditNumber').value.trim())throw new Error('صاحب چک، بانک و شماره چک الزامی هستند.');
      body={...common,amount,ownerName:$('stcEditOwner').value.trim(),bankName:$('stcEditBank').value.trim(),branchName:$('stcEditBranch').value.trim(),checkNumber:latin($('stcEditNumber').value).trim(),dueDate:date,description:$('stcEditDesc').value.trim()};route=routes.update;
    }else if(state.modal==='status'){
      const newStatus=$('stcNewStatus').value,note=$('stcStatusNote').value.trim();if(!note)throw new Error('دلیل تغییر وضعیت الزامی است.');if(newStatus===row.status)throw new Error('وضعیت جدید با وضعیت فعلی یکسان است.');if(Array.isArray(row.allowedStatuses)&&!row.allowedStatuses.includes(newStatus))throw new Error('این تغییر وضعیت مجاز نیست.');if(!row.allowedStatuses&&['Cleared','Returned'].includes(row.status))throw new Error('برای تغییر وضعیت این چک به مجوز و فرایند مالی مخصوص نیاز است.');
      body={...common,newStatus,note};if(newStatus==='Cleared'){if(!validDate($('stcClearedDate').value)||!$('stcCashBank').value)throw new Error('برای وصول چک، تاریخ وصول و حساب مقصد الزامی هستند.');body.clearedDate=jalali($('stcClearedDate').value);body.cashBankId=$('stcCashBank').value;}route=routes.status;
    }else if(state.modal==='remove'){
      const reason=$('stcDeleteReason').value.trim();if(!reason)throw new Error('دلیل حذف چک الزامی است.');body={...common,reason};route=routes.remove;
    }else return;
    $('stcFormError').hidden=true;const b=$('stcModalSave');b.disabled=true;const label=b.textContent;b.textContent='در حال ثبت...';
    try{checkWriteResult(await requestPost(route,body));closeModal();setAlert('تغییرات چک با موفقیت ثبت شد.','success');await load();setAlert('تغییرات چک با موفقیت ثبت شد.','success');}finally{b.disabled=false;b.textContent=label;}
  }catch(e){modalError(e.message||'ثبت اطلاعات انجام نشد.');}}
  const fieldsFA={amount:'مبلغ',ownerName:'صاحب چک',bankName:'بانک',branchName:'شعبه',checkNumber:'شماره چک',dueDate:'تاریخ سررسید',description:'توضیحات',status:'وضعیت',deleted:'حذف چک'};
  const actionsFA={Create:'ثبت اولیه',Edit:'ویرایش اطلاعات',StatusChange:'تغییر وضعیت',Delete:'حذف',Cleared:'وصول'};
  async function loadHistory(id){const x=$('stcHistoryList'),l=$('stcHistoryLoading');x.innerHTML='';l.hidden=false;try{const d=unwrap(await requestGet(routes.history,{chequeId:id}));const items=Array.isArray(d)?d:(d.items||[]);if(!items.length){l.textContent='هنوز تغییری برای این چک ثبت نشده است.';return;}l.hidden=true;items.forEach(e=>{const li=doc.createElement('li');const diffs=Array.isArray(e.changes)?e.changes.map(c=>`${fieldsFA[c.field]||c.field}: ${c.oldValue??'—'} ← ${c.newValue??'—'}`).join('\n'):'';li.innerHTML='<div class="stc-log-head">'+esc(actionsFA[e.action]||e.action||'تغییر')+'</div><div class="stc-log-meta">'+esc(e.actorName||'کاربر نامشخص')+' • '+esc(e.createdAt||'')+'</div><div class="stc-log-diff">'+esc(diffs||e.description||'')+'</div>'+(e.note?'<div class="stc-log-meta">دلیل: '+esc(e.note)+'</div>':'');x.appendChild(li);});}catch(e){l.textContent='دریافت تاریخچه ناموفق بود: '+(e.message||'خطای ارتباط');}}
  async function doExport(mode){const b=$('stcExportBtn');if(getRole()!=='Admin'){setAlert('دسترسی خروجی اکسل فقط برای مدیریت مجاز است.','error');return;}try{b.disabled=true;b.textContent='در حال آماده‌سازی...';let a=[];if(mode==='page')a=state.rows;else{let page=1;const size=200,max=20000;while(true){const d=normalizePage(await requestGet(routes.list,{...state.filters,pageIndex:page,pageSize:size}));a.push(...d.items);if(a.length>max)throw new Error('حجم نتایج از حد مجاز خروجی سمت مرورگر بیشتر است؛ خروجی سمت سرور نیاز است.');if(a.length>=d.total)break;if(!d.items.length)throw new Error('صفحه‌بندی API در خروجی اکسل نامعتبر است.');page++;}}
    if(!a.length){setAlert('رکوردی برای خروجی اکسل وجود ندارد.');return;}
    const rows=[['عنوان مشتری','مبلغ ('+cur()+')','صاحب چک','شماره چک','بانک','شعبه','تاریخ سررسید','وضعیت','تاریخ و ساعت ثبت','ثبت‌کننده','کد پروژه','توضیحات']];a.forEach(r=>rows.push([r.familyTitle,r.amount,r.ownerName,r.checkNumber,r.bankName,r.branchName,r.dueDate,statuses[effectiveStatus(r)]||r.status,r.createdAt,r.createdBy,r.projectCode,r.description]));
    win.StudioChequeExcelV3.save(rows,'ManageCheque-'+(mode==='page'?'Page':'Filtered')+'.xlsx');setAlert('فایل اکسل آماده شد.','success');
  }catch(e){setAlert('خروجی اکسل انجام نشد: '+e.message,'error');}finally{b.disabled=false;b.textContent='خروجی اکسل';$('stcExportMenu').hidden=true;}}
  doc.addEventListener('click',e=>{const btn=e.target.closest('[data-stc-action]');if(btn&&root.contains(btn)){const row=byId(btn.dataset.chequeId);if(row)openModal(btn.dataset.stcAction,row);}});
  $('stcFilterForm').addEventListener('submit',e=>{e.preventDefault();apply();});
  $('stcPrev').addEventListener('click',()=>{if(state.page>1){state.page--;load();}});$('stcNext').addEventListener('click',()=>{if(state.page*state.size<state.total){state.page++;load();}});
  $('stcPageSize').addEventListener('change',e=>{state.size=Number(e.target.value)||10;state.page=1;load();});
  $('stcClearAll').addEventListener('click',()=>{['stcSearch','stcDueFrom','stcDueTo','stcStatus','stcAmountMin','stcAmountMax'].forEach(id=>$(id).value='');clearCustomer();apply();});
  $('stcCustomerSearch').addEventListener('click',findCustomer);$('stcCustomerInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();findCustomer();}});$('stcCustomerInput').addEventListener('input',()=>{state.familyId='';state.familyTitle='';$('stcCustomerClear').hidden=true;});$('stcCustomerClear').addEventListener('click',()=>{clearCustomer();});
  doc.addEventListener('click',e=>{if(!e.target.closest('.stc-family-field'))closeCustomerResults();});
  $('stcExpandFilters').addEventListener('click',()=>{const b=$('stcExpandFilters'),p=$('stcAdvanced');p.classList.toggle('f2-is-open');b.setAttribute('aria-expanded',p.classList.contains('f2-is-open')?'true':'false');});
  $('stcExportBtn').addEventListener('click',()=>{$('stcExportMenu').hidden=!$('stcExportMenu').hidden;});$('stcExportMenu').addEventListener('click',e=>{const b=e.target.closest('[data-stc-export]');if(b)doExport(b.dataset.stcExport);});
  ['stcModalClose','stcModalCancel'].forEach(id=>$(id).addEventListener('click',closeModal));$('stcModalSave').addEventListener('click',saveModal);$('stcNewStatus').addEventListener('change',statusFields);
  $('stcModalOverlay').addEventListener('mousedown',e=>{if(e.target===$('stcModalOverlay'))closeModal();});doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('stcModalOverlay').hidden)closeModal();});
  if(getRole()==='Admin')$('stcExportWrap').hidden=false;
  // Existing Persian datepicker plugin may decorate .datepicker inputs; typing works without it.
  apply();
  win.StudioManageChequeV3={refresh:load,openHistory:id=>{const row=byId(id);if(row)openModal('history',row);}};
})(window,document);
