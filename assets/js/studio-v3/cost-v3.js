/* Cost V3 — retains original IDs and backend contracts. */
(function (w, $) {
  'use strict';
  if (!$) return;
  const root = document.getElementById('costV3Root');
  if (!root) return;
  const $id = id => $('#' + id);
  const el = id => document.getElementById(id);
  const icons = {
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m4 20 4.2-.7L19 8.5a2.1 2.1 0 0 0-3-3L5.2 16.3 4 20Z"/><path d="m14.5 7 3 3"/></svg>',
    del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>'
  };
  const filters = ['filterInput','filter_From_Date','filter_To_Date','filter_CauserId','filter_PaidFrom','filter_PaidTo','filter_CostType','filter_PaidType'];
  const names = ['جستجو','از تاریخ','تا تاریخ','ثبت‌کننده','پرداخت‌کننده','دریافت‌کننده','نوع هزینه','روش پرداخت'];
  const params = ['searchText','fromDate','toDate','creatorId','payFromId','payToId','expenseTypeId','payTypeId'];
  let pageIndex = 0, pageSize = 5, costId = '', saving = false, busy = false, exporting = false;
  let applied = {}, currentRows = [], lastKnownTotal = 0;

  function escapeHtml(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
  function faNumber(v) { return String(v == null ? '' : v).replace(/[0-9]/g, x => '۰۱۲۳۴۵۶۷۸۹'[x]); }
  function enDigits(v) { return String(v == null ? '' : v).replace(/[۰-۹]/g, x => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(x))).replace(/[٠-٩]/g, x => String('٠١٢٣٤٥٦٧٨٩'.indexOf(x))); }
  function getMoney(v) { let s = enDigits(v).replace(/[٬,،\s]/g,''); return /^\d+$/.test(s) && Number.isSafeInteger(Number(s)) ? Number(s) : NaN; }
  function fmt(n) { return Number.isFinite(n) ? new Intl.NumberFormat('fa-IR', {maximumFractionDigits: 0}).format(n) : '—'; }
  function currency() { try { return typeof w.getCurrency === 'function' ? w.getCurrency() : 'تومان'; } catch (_) { return 'تومان'; } }
  function show(id, yes) { const e = el(id); if (e) e.hidden = !yes; }
  function setText(id, v) { const e = el(id); if (e) e.textContent = v; }
  function warn(msg, title) { if (w.toastr && w.toastr.warning) w.toastr.warning(msg,title || 'بررسی اطلاعات'); else alert(msg); }
  function error(msg) { if (w.toastr && w.toastr.error) w.toastr.error(msg,'خطا'); else alert(msg); }
  function success(msg) { if (w.toastr && w.toastr.success) w.toastr.success(msg,'موفق'); }
  function value(id) { return ($id(id).val() || '').toString().trim(); }
  function readFilters() { const out={}; for (let i=0;i<filters.length;i++) out[filters[i]]=value(filters[i]); return out; }
  function filterLabel(id, value) { const e = el(id); if (e && e.tagName === 'SELECT') return e.selectedOptions[0]?.textContent?.trim() || value; return value; }
  function query(idx, size) { const q=new URLSearchParams(); q.set('pageIndex',idx);q.set('pageSize',size);for(let i=0;i<filters.length;i++)q.set(params[i],applied[filters[i]] || '');return '?' + q.toString(); }
  function allSelectedFilters() { return filters.map((k,i)=>({key:k,label:names[i],value:applied[k],display:filterLabel(k,applied[k])})).filter(x=>x.value); }
  function chips() {
    const host=el('costV3FilterChips'); if(!host)return;host.innerHTML='';
    const xs=allSelectedFilters();show('costV3ClearFilters',xs.length>0);
    if(!xs.length){host.innerHTML='<span class="f2-filter-none">فیلتری اعمال نشده</span>';return;}
    xs.forEach(x=>{const tag=document.createElement('span');tag.className='f2-chip';tag.textContent=x.label+': '+x.display+' ';
      const b=document.createElement('button');b.type='button';b.textContent='×';b.setAttribute('aria-label','حذف فیلتر '+x.label);b.onclick=()=>{ $id(x.key).val('');applied[x.key]='';pageIndex=0;chips();loadTableDataCost(); };tag.append(b);host.append(tag);});
  }
  function updateFieldValidity(id, ok) { const e=el(id);if(!e)return;e.classList.toggle('cost-v3-has-error',!ok);e.setAttribute('aria-invalid',ok?'false':'true');show('costV3'+({co_PaidFrom:'PaidFrom',co_PaidPrice:'PaidPrice',co_PaidType:'PaidType',co_PaidDate:'PaidDate'}[id])+'Error',!ok); }
  function validate() {
    const found={co_PaidFrom:!!value('co_PaidFrom'),co_PaidPrice:Number.isFinite(getMoney(value('co_PaidPrice'))) && getMoney(value('co_PaidPrice'))>0,co_PaidType:!!value('co_PaidType'),co_PaidDate:!!value('co_PaidDate')};
    Object.entries(found).forEach(([k,ok])=>updateFieldValidity(k,ok));
    const bad=Object.entries(found).find(([,ok])=>!ok);
    if (bad){const labels={co_PaidFrom:'شخص پرداخت‌کننده',co_PaidPrice:'مبلغ معتبر بزرگ‌تر از صفر',co_PaidType:'روش پرداخت',co_PaidDate:'تاریخ پرداخت'};warn(labels[bad[0]]+' را مشخص کنید');el(bad[0])?.focus();return false;}
    return true;
  }
  function setBusy(isBusy) { saving=isBusy;const b=el('btn_submitdata');if(b){b.disabled=isBusy;b.querySelector('.indicator-label').textContent=isBusy?'در حال ثبت…':'ثبت اطلاعات';} }
  function saveCost() {
    if(saving||!validate())return;
    const cmd={id:costId,payFromId:value('co_PaidFrom'),price:String(getMoney(value('co_PaidPrice'))),expenseTypeId:value('co_CostType') || null,date:value('co_PaidDate'),payTypeId:value('co_PaidType'),trackingCode:enDigits(value('co_RefNumber')),payToId:value('co_PaidTo') || null,projectId:value('co_Project') || null,desc:value('co_desc')};
    const method=costId?'PUT':'POST',route=costId?'/Cost/Update':'/Cost/Create';
    setBusy(true);
    w.ajaxAuthCall(method,route,cmd,function(res){setBusy(false);if(res && res.success){success('هزینه ذخیره شد');closeModal();loadTableDataCost();}else if(typeof w.ShowError==='function')w.ShowError(res?.message || 'ثبت انجام نشد');else error(res?.message || 'ثبت انجام نشد');},function(err){setBusy(false);if(typeof w.ajaxCallErrorLog==='function')w.ajaxCallErrorLog(err);error('خطا در ارتباط با سرور');});
  }
  function closeModal(){ $id('model_AddEditCost').modal('hide');costId=''; }
  function resetFields(){ costId='';setText('header_AddEidtCost','ثبت هزینه');['co_PaidFrom','co_PaidType','co_CostType','co_RefNumber','co_desc','co_PaidTo'].forEach(id=>$id(id).val(''));$id('co_PaidPrice').val('');setProject(null);
    // Prefer the project's installed Jalali date library, never fabricate a Gregorian date.
    try{$id('co_PaidDate').val(typeof w.persianDate==='function'?new w.persianDate().format('YYYY/MM/DD'):'');}catch(_){$id('co_PaidDate').val('');}
    ['co_PaidFrom','co_PaidPrice','co_PaidType','co_PaidDate'].forEach(k=>updateFieldValidity(k,true));setBusy(false);
  }
  function editCost(id){costId=id;setText('header_AddEidtCost','در حال دریافت اطلاعات…');
    w.ajaxGet('/Cost/GetCost?id='+encodeURIComponent(id),function(res){if(res && res.success && res.data){const d=res.data;setText('header_AddEidtCost','ویرایش هزینه'+(d.expenseTitle?' · '+d.expenseTitle:''));
      $id('co_PaidFrom').val(d.payFromId ?? '');$id('co_PaidPrice').val(fmt(Number(d.price)));$id('co_CostType').val(d.expenseTypeId ?? '');$id('co_PaidType').val(d.payTypeId ?? '');$id('co_PaidDate').val(d.date ?? '');$id('co_RefNumber').val(d.trackingCode ?? '');$id('co_PaidTo').val(d.payToId ?? '');$id('co_desc').val(costDescription(d));setProject(d.projectId,d.project);
      ['co_PaidFrom','co_PaidPrice','co_PaidType','co_PaidDate'].forEach(k=>updateFieldValidity(k,true));
    }else{error(res?.message || 'اطلاعات هزینه دریافت نشد');}},function(){error('خطا در دریافت هزینه');});
  }
  function deleteCost(id){ if(!w.confirm('این هزینه حذف شود؟'))return;w.ajaxDelete('/Cost/Delete?id='+encodeURIComponent(id),function(res){if(res?.success){success('هزینه حذف شد');loadTableDataCost();}else error(res?.message || 'حذف هزینه انجام نشد');},function(){error('خطا در حذف هزینه');}); }
  function option(elId,placeholder,items){const sel=el(elId);if(!sel)return;const selected=sel.value;sel.textContent='';sel.add(new Option(placeholder,''));if(Array.isArray(items))items.forEach(it=>sel.add(new Option(it.title ?? '',it.id ?? '')));if(selected)sel.value=selected;}
  // The optional project of an expense. There can be thousands, so the server searches; only the chosen one is an <option>.
  function setProject(id,title){const s=el('co_Project');if(!s)return;s.replaceChildren(new Option('بدون پروژه',''));if(id)s.add(new Option(title||'پروژهٔ '+faNumber(id),id,true,true));$(s).trigger('change.select2');}
  function projectPicker(){
    if(!$.fn.select2)return;
    $id('co_Project').select2({dir:'rtl',width:'100%',dropdownParent:$id('model_AddEditCost'),placeholder:'بدون پروژه',allowClear:true,
      language:{searching:()=>'در حال جستجو…',noResults:()=>'پروژه‌ای پیدا نشد',errorLoading:()=>'پروژه‌ها دریافت نشد؛ دوباره جستجو کنید'},
      ajax:{delay:300,data:p=>({search:(p.term||'').slice(0,100)}),
        transport:function(p,ok,fail){let live=true;w.ajaxGet('/Cost/Projects?'+new URLSearchParams(p.data),res=>{if(!live)return;if(res && res.success)ok(res.data);else fail();},()=>{if(live)fail();});return {abort:()=>{live=false;}};},
        processResults:rows=>({results:rows.map(x=>({id:x.id,text:x.title,note:[x.types,faNumber(x.createdOn)].filter(Boolean).join('، ')}))})},
      templateResult:function(x){if(!x.note)return x.text;const box=document.createElement('span'),note=document.createElement('small');note.className='cost-v3-project';note.textContent=x.note;box.append(faNumber(x.text),note);return $(box);},
      templateSelection:x=>faNumber(x.text)});
  }
  function fillAllUsers(){w.ajaxGet('/User/GetAllUsers',function(items){option('co_PaidTo','انتخاب دریافت‌کننده',items);option('filter_PaidFrom','همه پرداخت‌کنندگان',items);option('filter_PaidTo','همه دریافت‌کنندگان',items);option('co_PaidFrom','انتخاب پرداخت‌کننده',items);});}
  function fillExpenseTypes(){w.ajaxGet('/BasicData/ExpenseTypes',items=>{option('filter_CostType','همه انواع هزینه',items);option('co_CostType','انتخاب نوع هزینه',items);});}
  function fillPayTypes(){w.ajaxGet('/BasicData/PayTypes',items=>{option('filter_PaidType','همه روش‌های پرداخت',items);option('co_PaidType','انتخاب روش پرداخت',items);});}
  function fillInfo(){fillAllUsers();if(typeof w.fillInvoiceCreatorsCMBAsync==='function')w.fillInvoiceCreatorsCMBAsync('filter_CauserId',false);fillExpenseTypes();fillPayTypes();}
  function timestamp(s){return faNumber(s ?? '—');}
  // Read the existing detail contract and common list DTO spellings; never stringify objects.
  function costDescription(row){
    if(!row || typeof row!=='object')return '';
    for(const key of ['desc','description','Desc','Description','expenseDescription','costDescription']){
      const v=row[key];if(typeof v==='string' && v.trim())return v.trim();
    }
    return '';
  }
  function renderCostDescription(host,text,state){
    host.textContent='';
    const body=document.createElement('div');body.className='cost-v3-desc-text';
    host.appendChild(body);
    if(state || !text){body.classList.add('cost-v3-desc-muted');body.textContent=state || '—';return;}
    const compact=text.replace(/\s+/gu,' ').trim();
    const chars=Array.from(compact),long=chars.length>65 || text.split(/\r?\n/).length>2;
    const preview=chars.length>65?chars.slice(0,65).join('').trimEnd()+'…':compact;
    body.textContent=long?preview:text;
    if(!long)return;
    const button=document.createElement('button');button.type='button';button.className='cost-v3-desc-expand';
    button.textContent='نمایش کامل متن';button.setAttribute('aria-expanded','false');
    button.addEventListener('click',function(){
      const expanded=button.getAttribute('aria-expanded')!=='true';
      button.setAttribute('aria-expanded',String(expanded));
      body.textContent=expanded?text:preview;button.textContent=expanded?'بستن متن':'نمایش کامل متن';
    });host.appendChild(button);
  }
  let descriptionRenderVersion=0;
  // Only for the current page and only when its list record has no usable text.
  // At most four parallel detail requests; old page responses must not update new rows.
  function hydrateCostDescriptions(queue,version){
    let next=0,active=0;
    function pump(){
      if(version!==descriptionRenderVersion)return;
      while(active<4 && next<queue.length){
        const item=queue[next++];active++;let finished=false;
        const finish=(text,state)=>{
          if(finished)return;finished=true;active--;
          if(version!==descriptionRenderVersion)return;
          item.hosts.forEach(host=>renderCostDescription(host,text,state));
          // Also retain the resolved text for the existing current-page Excel export.
          if(text)item.row.desc=text;
          Promise.resolve().then(pump);
        };
        try{const request=w.ajaxGet('/Cost/GetCost?id='+encodeURIComponent(item.row.id),function(res){
          if(res && res.success && res.data && typeof res.data==='object')finish(costDescription(res.data),'');
          else finish('','دریافت توضیحات انجام نشد');
        },function(){finish('','دریافت توضیحات انجام نشد');});if(request && typeof request.catch==='function')request.catch(()=>finish('','دریافت توضیحات انجام نشد'));}
        catch(_){finish('','دریافت توضیحات انجام نشد');}
      }
    }pump();
  }
  function renderRows(rows,total,response){const tbody=el('dt_Costs'),cards=el('costV3MobileCards');tbody.innerHTML='';cards.innerHTML='';let sum=0;const descriptionQueue=[],version=++descriptionRenderVersion;
    rows.forEach(row=>{const price=getMoney(row.price);if(Number.isFinite(price))sum+=price;
      const r={person:escapeHtml(row.payFrom || '—'),date:escapeHtml(timestamp(row.date)),expense:escapeHtml(row.expenseType||'—'),price:fmt(price),method:escapeHtml(row.payType||'—'),to:escapeHtml(row.payTo||'—'),creator:escapeHtml(row.createdBy||'—'),created:escapeHtml(timestamp(row.creationTime)),tracking:escapeHtml(row.trackingCode||''),project:row.project?'<small class="cost-v3-project">پروژه: '+escapeHtml(faNumber(row.project))+'</small>':''};
      const actions='<div class="f2-actions"><button type="button" class="f2-action f2-edit" data-action="edit" title="ویرایش هزینه" aria-label="ویرایش هزینه" data-id="'+escapeHtml(row.id)+'" data-bs-toggle="modal" data-bs-target="#model_AddEditCost">'+icons.edit+'</button><button type="button" class="f2-action f2-delete" data-action="delete" title="حذف هزینه" aria-label="حذف هزینه" data-id="'+escapeHtml(row.id)+'">'+icons.del+'</button></div>';
      tbody.insertAdjacentHTML('beforeend','<tr><td>'+r.person+'</td><td><span class="cost-v3-date">'+r.date+'</span></td><td>'+r.expense+r.project+'</td><td><span class="cost-v3-money">'+r.price+'</span></td><td>'+r.method+'</td><td>'+r.to+'</td><td class="cost-v3-desc-cell"><div class="cost-v3-description"></div></td><td>'+r.creator+'</td><td><span class="cost-v3-date">'+r.created+'</span></td><td>'+actions+'</td></tr>');
      cards.insertAdjacentHTML('beforeend','<article class="cost-v3-card"><div class="cost-v3-card-top"><div><h3>'+r.person+'</h3><small>'+r.expense+'</small>'+r.project+'</div><strong class="cost-v3-amount">'+r.price+'</strong></div><div class="cost-v3-card-grid"><div><small>تاریخ پرداخت</small><span>'+r.date+'</span></div><div><small>روش پرداخت</small><span>'+r.method+'</span></div><div><small>دریافت‌کننده</small><span>'+r.to+'</span></div><div><small>ثبت‌کننده</small><span>'+r.creator+'</span></div><div><small>تاریخ ثبت</small><span>'+r.created+'</span></div><div class="cost-v3-card-description"><small>توضیحات</small><div class="cost-v3-description"></div></div></div><div class="cost-v3-card-foot"><small>'+ (r.tracking && r.tracking!=='—'?'پیگیری: '+r.tracking:'هزینه ثبت‌شده') +'</small>'+actions+'</div></article>');
      const hosts=[tbody.lastElementChild.querySelector('.cost-v3-description'),cards.lastElementChild.querySelector('.cost-v3-description')];
      const text=costDescription(row),needsDetail=!text && row.id!=null && String(row.id).trim()!=='';
      hosts.forEach(host=>renderCostDescription(host,text,needsDetail?'در حال دریافت توضیحات…':''));
      if(needsDetail)descriptionQueue.push({row,hosts});
    });
    hydrateCostDescriptions(descriptionQueue,version);
    setText('sumPriceCost',fmt(sum)+' '+currency());setText('pageIndex',faNumber(pageIndex+1));setText('countAllTable',faNumber(total));setText('costV3Count',faNumber(total));
    $id('prevPageBtn').prop('disabled',typeof response.hasPreviousPage==='boolean'?!response.hasPreviousPage:pageIndex<=0);
    $id('nextPageBtn').prop('disabled',typeof response.hasNextPage==='boolean'?!response.hasNextPage:(pageIndex+1)*pageSize>=total);
    const emptyBox=el('costV3Empty');
    if(emptyBox && rows.length===0){
      const filtered=Object.values(applied).some(v=>String(v??'').trim()!=='');
      const h=emptyBox.querySelector('h3'),p=emptyBox.querySelector('p');
      if(h)h.textContent=filtered?'موردی مطابق فیلترها پیدا نشد':'هنوز هزینه‌ای ثبت نشده';
      if(p)p.textContent=filtered?'فیلترها را تغییر بده و دوباره اعمال کن.':'با انتخاب «افزودن هزینه»، اولین هزینه را ثبت کن.';
    }
    show('costV3Empty',rows.length===0);show('costV3Error',false);
  }
  // A successful API response with zero rows is a valid empty state, not an error.
  function normalizeCostResponse(res){
    if(res==null || res==='') return {items:[],totalCount:0,hasNextPage:false,hasPreviousPage:false};
    if(Array.isArray(res)) return {items:res,totalCount:res.length,hasNextPage:false,hasPreviousPage:false};
    if(typeof res!=='object' || res.success===false) return null;
    if(Array.isArray(res.items)) return res;
    if(res.items==null && (res.totalCount==null || Number(res.totalCount)===0) && !res.message){
      return {...res,items:[],totalCount:0,hasNextPage:false,hasPreviousPage:false};
    }
    return null;
  }
  function loadTableDataCost(){
    if(busy)return;
    const newSize=parseInt(value('s_pageSize'),10)||5;
    if(pageSize!==newSize){pageIndex=0;pageSize=newSize;}
    busy=true;show('costV3Loading',true);show('costV3Error',false);
    w.ajaxGet('/Cost/GetCosts'+query(pageIndex,pageSize),function(res){
      busy=false;show('costV3Loading',false);
      const normalized=normalizeCostResponse(res);
      if(!normalized){
        show('costV3Empty',false);show('costV3Error',true);
        setText('costV3Error','پاسخ سرویس هزینه‌ها معتبر نیست.');return;
      }
      currentRows=normalized.items;
      lastKnownTotal=Number(normalized.totalCount)||0;
      renderRows(currentRows,lastKnownTotal,normalized);
    },function(xhr){
      busy=false;show('costV3Loading',false);
      // HTTP 204 explicitly means "No Content" and should render an empty table.
      if(xhr && Number(xhr.status)===204){
        currentRows=[];lastKnownTotal=0;
        renderRows([],0,{hasNextPage:false,hasPreviousPage:false});return;
      }
      show('costV3Empty',false);show('costV3Error',true);
      setText('costV3Error','ارتباط با سرویس هزینه‌ها برقرار نشد. دوباره تلاش کنید.');
    });
  }
  function isAdmin(){try{const raw=typeof w.getLocalStorage==='function'?w.getLocalStorage('login'):localStorage.getItem('login');return JSON.parse(raw||'null')?.role==='Admin';}catch(_){return false;}}
  function saveExcel(rows){const headings=['پرداخت‌کننده','تاریخ پرداخت','نوع هزینه','پروژه','مبلغ ('+currency()+')','روش پرداخت','شماره پیگیری','دریافت‌کننده','توضیحات','ثبت‌کننده','زمان ثبت'];
    w.StudioCostsExcelV3.save([headings,...rows.map(r=>[r.payFrom||'',r.date||'',r.expenseType||'',r.project||'',r.price??'',r.payType||'',r.trackingCode||'',r.payTo||'',costDescription(r),r.createdBy||'',r.creationTime||''])],'Studio-Costs-'+new Date().toISOString().slice(0,10)+'.xlsx');
  }
  function ajaxPromise(path){return new Promise((resolve,reject)=>w.ajaxGet(path,resolve,reject));}
  async function exportExcel(mode){if(!isAdmin()||exporting)return;show('costV3ExportMenu',false);el('costV3ExportBtn').setAttribute('aria-expanded','false');
    if(mode==='page'){if(!currentRows.length){warn('هزینه‌ای در صفحه فعلی نیست');return;}try{saveExcel(currentRows);}catch(ex){error(ex.message);}return;}
    exporting=true;const button=el('costV3ExportBtn'),prev=button.textContent;button.disabled=true;button.textContent='در حال دریافت…';
    try{let out=[],idx=0,total=lastKnownTotal;const batch=100;const maxPages=1000;
      for(;idx<maxPages;idx++){const res=await ajaxPromise('/Cost/GetCosts'+query(idx,batch));if(!Array.isArray(res?.items))throw new Error('پاسخ صفحه '+(idx+1)+' نامعتبر است');out.push(...res.items);total=Number(res.totalCount)||total;if(!res.items.length||res.hasNextPage===false||out.length>=total)break;}
      if(idx===maxPages)throw new Error('تعداد صفحات بیش از حد مجاز برای خروجی مرورگر است');if(!out.length)throw new Error('هزینه‌ای برای خروجی پیدا نشد');saveExcel(out);
    }catch(ex){error(ex.message||'خطا در خروجی اکسل');}finally{exporting=false;button.disabled=false;button.textContent=prev;}
  }
  function bind(){
    $id('filterBtn').on('click',()=>{applied=readFilters();pageIndex=0;chips();loadTableDataCost();});
    $id('filterInput').on('keydown',e=>{if(e.key==='Enter'){e.preventDefault();el('filterBtn').click();}});
    $id('costV3ExpandFilters').on('click',function(){const expanded=this.getAttribute('aria-expanded')!=='true';this.setAttribute('aria-expanded',String(expanded));el('costV3Advanced').classList.toggle('f2-is-open',expanded);});
    $id('costV3ClearFilters').on('click',()=>{filters.forEach(id=>$id(id).val(''));applied=readFilters();pageIndex=0;chips();loadTableDataCost();});
    $id('nextPageBtn').on('click',()=>{pageIndex++;loadTableDataCost();});
    $id('prevPageBtn').on('click',()=>{if(pageIndex>0){pageIndex--;loadTableDataCost();}});
    $id('s_pageSize').on('change',()=>{pageIndex=0;loadTableDataCost();});
    $id('btn_submitdata').on('click',saveCost);$id('btn_close').add('#btncancel').on('click',closeModal);
    ['co_PaidFrom','co_PaidPrice','co_PaidType','co_PaidDate'].forEach(k=>$id(k).on('input change',()=>updateFieldValidity(k,true)));
    $id('co_PaidPrice').on('input',function(){const s=enDigits(this.value).replace(/[^\d٬,،\s]/g,'').replace(/[٬,،\s]/g,'');if(s && Number.isSafeInteger(Number(s)))this.value=fmt(Number(s));});
    $id('dt_Costs').add('#costV3MobileCards').on('click','button[data-action]',function(){const id=this.getAttribute('data-id');if(this.dataset.action==='edit')editCost(id);else deleteCost(id);});
    $id('costV3ExportBtn').on('click',function(e){e.stopPropagation();const menu=el('costV3ExportMenu');const opening=menu.hidden;show('costV3ExportMenu',opening);this.setAttribute('aria-expanded',String(opening));});
    $id('costV3ExportMenu').on('click','button[data-export]',function(){exportExcel(this.dataset.export);});
    $(document).on('click.costv3',function(e){if(!e.target.closest('#costV3ExportWrap'))show('costV3ExportMenu',false);});
    $id('model_AddEditCost').on('hidden.bs.modal',()=>{costId='';});
  }
  function dates(id,initial){if($.fn.persianDatepicker)$id(id).persianDatepicker({format:'YYYY/MM/DD',initialValue:initial,autoClose:true,calendar:{persian:{locale:'fa'}}});}
  w.ResetFeilds=resetFields;w.EditCost=editCost;w.DeleteCost=deleteCost;w.closeModal=closeModal;w.loadTableDataCost=loadTableDataCost;
  w.fillAllUsers=fillAllUsers;w.fillExpenseTypes=fillExpenseTypes;w.fillPayTypes=fillPayTypes;w.fillInfo=fillInfo;
  $(function(){$id('s_pageSize').val('5');applied=readFilters();chips();bind();dates('co_PaidDate',true);dates('filter_From_Date',false);dates('filter_To_Date',false);projectPicker();fillInfo();show('costV3ExportWrap',isAdmin());loadTableDataCost();});
})(window,window.jQuery);
