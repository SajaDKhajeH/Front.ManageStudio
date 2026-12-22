/* FamilyV2 — same existing APIs, IDs, shared modal and page behavior.
   No changes to any server action or data contract are required. */
(function (w, $) {
  'use strict';
  if (!$) { console.error('FamilyV2 requires jQuery from MasPage.Master'); return; }
  let pageIndex = 0, pageSize = 5, totalRecords = 0, shownRows = [], applied = null, loading = false;
  const root = document.getElementById('studioFamilyV2');
  if (!root) return;
  const $root = $(root);
  const fields = ['filterInput','filter_From_Date','filter_To_Date','filter_InviteType','filter_Causer','filter_Hospital','filter_Archive'];
  function el(id) { return document.getElementById(id); }
  function safe(v) { return v == null ? '' : String(v); }
  function notification(msg, error) {
    if (w.toastr) { (error ? w.toastr.error : w.toastr.info)(msg); }
    else if (error) console.error(msg);
  }
  function getFilters() {
    return {
      searchText: $('#filterInput').val() || '', fromDate: $('#filter_From_Date').val() || '',
      todate: $('#filter_To_Date').val() || '', active: !$('#filter_Archive').prop('checked'),
      creator: $('#filter_Causer').val() || '', hospitalId: $('#filter_Hospital').val() || '',
      discoveryMethod: $('#filter_InviteType').val() || ''
    };
  }
  function queryFor(index, size, f) {
    const q = new URLSearchParams();
    q.set('pageIndex', String(index)); q.set('pageSize', String(size));
    q.set('searchText', f.searchText); q.set('fromDate', f.fromDate);
    q.set('todate', f.todate); q.set('active', String(f.active));
    q.set('creator', f.creator); q.set('hospitalId', f.hospitalId);
    q.set('discoveryMethod', f.discoveryMethod);
    return '?' + q.toString();
  }
  function getPaged(index, size, f) {
    return new Promise((resolve, reject) => {
      try {
        w.ajaxGet('/Family/GetFamilies' + queryFor(index, size, f), resolve, reject);
      } catch (e) { reject(e); }
    });
  }
  function createText(tag, className, value) { const n = document.createElement(tag); if(className) n.className = className; n.textContent = safe(value); return n; }
  function formatDate(v) {
    if (!v) return '—';
    try { return w.convertEnglishToPersianNumbers ? w.convertEnglishToPersianNumbers(String(v)) : String(v); } catch(e) { return String(v); }
  }
  function val(v) { return safe(v).trim() || '—'; }
  const editIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m15 5 4 4M4 20l4-.7L20 7.5l-3.5-3.5L4.7 15.8z"/></svg>';
  const deleteIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5"/></svg>';
  function actionBtn(row, kind) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'f2-action btnDataTable ' + (kind === 'edit' ? 'f2-edit btnDataTable-edit' : 'f2-delete btnDataTable-delete');
    b.title = kind === 'edit' ? 'ویرایش' : 'حذف'; b.setAttribute('aria-label',b.title+' مشتری '+safe(row.title));
    b.innerHTML = kind === 'edit' ? editIcon : deleteIcon;
    if (kind === 'edit') {
      b.setAttribute('data-bs-toggle','modal'); b.setAttribute('data-bs-target','#modal_addedit_family');
      b.addEventListener('click', () => {
        if (typeof w.GetInfoForEditFamily === 'function') w.GetInfoForEditFamily(row.id);
        else notification('تابع ویرایش مشتری در Master Page پیدا نشد.', true);
      });
    } else b.addEventListener('click', () => w.FamilyDelete(row.id));
    return b;
  }
  // Finance V3: opens the customer financial status (summary, per-project status, ledger, refund of free credit).
  const financeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14h2"/></svg>';
  function financeBtn(row) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'f2-action btnDataTable f2-finance';
    b.title = 'وضعیت مالی'; b.setAttribute('aria-label', 'وضعیت مالی مشتری ' + safe(row.title));
    b.innerHTML = financeIcon;
    b.addEventListener('click', () => {
      if (w.StudioFinanceV3) w.StudioFinanceV3.openCustomer(row.id, safe(row.title));
      else notification('ماژول وضعیت مالی بارگذاری نشده است.', true);
    });
    return b;
  }
  // The name as a profile link when the server allows it, otherwise plain text.
  function nameInto(node, row) {
    const link = w.MahyaCustomerProfileLink;
    if (link && row.canViewCustomerProfile === true) node.replaceChildren(link.anchor(row.id, val(row.title), true));
    return node;
  }
  function badge(active) { return createText('span','f2-state '+(active?'f2-state-on':'f2-state-off'),active?'فعال':'غیرفعال'); }
  function buildTableRow(row) {
    const tr=document.createElement('tr');
    [val(row.title),val(row.motherFullName),val(row.fatherFullName),val(row.motherMobile),val(row.fatherMobile),val(row.creationBy),formatDate(row.creationTime)].forEach((v,i)=>{
      const td=createText('td',i===3||i===4?'f2-phone':(i===6?'f2-timestamp':''),v);td.title=v; if(i===0) nameInto(td,row); tr.appendChild(td);
    });
    const state=document.createElement('td');state.appendChild(badge(row.active));tr.appendChild(state);
    const actions=document.createElement('td'), group=document.createElement('div');group.className='f2-actions';group.appendChild(financeBtn(row));group.appendChild(actionBtn(row,'edit'));group.appendChild(actionBtn(row,'delete'));actions.appendChild(group);tr.appendChild(actions);
    return tr;
  }
  function buildCard(row) {
    const card=document.createElement('article');card.className='f2-customer-card';
    const h=document.createElement('div');h.className='f2-customer-card-head';h.appendChild(nameInto(createText('h3','',val(row.title)),row));h.appendChild(badge(row.active));card.appendChild(h);
    const info=document.createElement('div');info.className='f2-customer-info';
    [['نام خانم',row.motherFullName],['نام آقا',row.fatherFullName],['موبایل خانم',row.motherMobile],['موبایل آقا',row.fatherMobile],['ثبت‌کننده',row.creationBy],['زمان ثبت',formatDate(row.creationTime)]].forEach((pair,i)=>{
      const cell=document.createElement('div');cell.appendChild(createText('small','',pair[0]));cell.appendChild(createText('span',i===2||i===3?'f2-phone':'',val(pair[1])));info.appendChild(cell);
    });card.appendChild(info);
    const foot=document.createElement('div');foot.className='f2-customer-card-foot';
    const group=document.createElement('div');group.className='f2-actions';group.appendChild(financeBtn(row));group.appendChild(actionBtn(row,'edit'));group.appendChild(actionBtn(row,'delete'));foot.appendChild(group);
    foot.appendChild(createText('small','f2-muted','مشتری'));card.appendChild(foot);
    return card;
  }
  function render(res) {
    const rows=Array.isArray(res && res.items)?res.items:[];
    shownRows=rows;totalRecords=Number(res && res.totalCount)||0;
    const body=el('dt_Family'), cards=el('familyV2MobileCards');
    body.replaceChildren(); cards.replaceChildren();
    const tableFrag=document.createDocumentFragment(), cardFrag=document.createDocumentFragment();
    rows.forEach(r=>{tableFrag.appendChild(buildTableRow(r));cardFrag.appendChild(buildCard(r));});
    body.appendChild(tableFrag);cards.appendChild(cardFrag);
    el('pageIndex').textContent=String(pageIndex+1);el('countAllTable').textContent=totalRecords.toLocaleString('fa-IR');el('familyV2CountLabel').textContent=totalRecords.toLocaleString('fa-IR');
    el('familyV2Empty').hidden=!!rows.length;
    el('prevPageBtn').disabled=pageIndex===0;el('nextPageBtn').disabled=(pageIndex+1)*pageSize>=totalRecords;
  }
  async function loadTableDataFamily() {
    if (loading) return;
    loading=true; const f = applied || getFilters(); pageSize=parseInt($('#s_pageSize').val(),10)||5;
    el('familyV2Loading').hidden=false;el('familyV2Error').hidden=true;
    try { render(await getPaged(pageIndex,pageSize,f)); }
    catch (e) { el('familyV2Error').hidden=false;notification('خطا در دریافت اطلاعات مشتریان',true);console.error(e); }
    finally {loading=false;el('familyV2Loading').hidden=true;}
  }
  function optionText(id) { const s=el(id); return s && s.selectedIndex>=0 ? s.options[s.selectedIndex].text : ''; }
  function showChips() {
    const chips=el('familyV2FilterChips');chips.replaceChildren();
    const f=applied || getFilters();
    const filters=[
      ['filterInput','جستجو: '+f.searchText,!!f.searchText],
      ['filter_From_Date','از: '+f.fromDate,!!f.fromDate],
      ['filter_To_Date','تا: '+f.todate,!!f.todate],
      ['filter_InviteType',optionText('filter_InviteType'),!!f.discoveryMethod],
      ['filter_Causer',optionText('filter_Causer'),!!f.creator],
      ['filter_Hospital',optionText('filter_Hospital'),!!f.hospitalId],
      ['filter_Archive','فقط غیرفعال',f.active===false]
    ];
    let count=0;
    filters.forEach(([id,label,enabled])=>{
      if(!enabled)return;count++;
      const n=document.createElement('span');n.className='f2-chip';n.appendChild(createText('span','',label));
      const x=document.createElement('button');x.type='button';x.setAttribute('aria-label','حذف فیلتر '+label);x.textContent='×';x.addEventListener('click',()=>{
        if(id==='filter_Archive') el(id).checked=false;else el(id).value='';
        applyFilters();
      });n.appendChild(x);chips.appendChild(n);
    });
    if(!count)chips.appendChild(createText('span','f2-filter-none','فیلتری اعمال نشده'));
    el('familyV2ClearFilters').hidden=count===0;
  }
  function applyFilters() {pageIndex=0;applied=getFilters();showChips();loadTableDataFamily();}
  function familyV2ChangePageSize() {pageIndex=0;loadTableDataFamily();}
  function FamilyDelete(id) {
    if(!confirm('آیا از حذف مشتری اطمینان دارید؟'))return;
    w.ajaxDelete('/Family/Delete?id='+encodeURIComponent(id),res=>{
      if (res && res.success) {if(w.toastr)w.toastr.success('مشتری با موفقیت حذف شد','موفق');loadTableDataFamily();}
      else if(typeof w.ShowError==='function')w.ShowError(res && res.message || 'خطا در حذف مشتری');
      else notification(res && res.message || 'خطا در حذف مشتری',true);
    },()=>notification('خطا در ارتباط با سرور',true));
  }
  function fillSelect(id,api,placeholder,next) {
    w.ajaxGet(api, items=>{
      const select=el(id);select.replaceChildren();
      const defaultOpt=document.createElement('option');defaultOpt.value='';defaultOpt.textContent=placeholder;select.appendChild(defaultOpt);
      (Array.isArray(items)?items:[]).forEach(item=>{
        const o=document.createElement('option');o.value=safe(item.id);o.textContent=safe(item.title);select.appendChild(o);
      });
      if(typeof next==='function')next();
    },()=>{notification('دریافت گزینه‌های فیلتر با خطا مواجه شد',true);if(typeof next==='function')next();});
  }
  function getAllUsersForFamilyFilter(cb) {fillSelect('filter_Causer','/User/GetAllUsersForFamilyFilter','انتخاب ثبت‌کننده',cb);}
  function getAllDiscoveryMethods(cb) {fillSelect('filter_InviteType','/BasicData/DiscoveryMethods','انتخاب نحوه آشنایی',cb);}
  function getHospitalsForCMB(cb) {fillSelect('filter_Hospital','/BasicData/Hospitals','انتخاب بیمارستان',cb);}
  function fillInfo(){getAllDiscoveryMethods(()=>getAllUsersForFamilyFilter(()=>getHospitalsForCMB(()=>{applied=getFilters();showChips();loadTableDataFamily();})));}
  function roleIsAdmin() {
    try {const login=JSON.parse(w.getLocalStorage('login')||'null');return login&&login.role==='Admin';}
    catch(e){return false;}
  }
  function toExcelRows(items) {
    const lines=[['عنوان مشتری','نام کامل خانم','نام کامل آقا','شماره همراه خانم','شماره همراه آقا','ثبت‌کننده','زمان ثبت','وضعیت']];
    (items||[]).forEach(r=>lines.push([r.title,r.motherFullName,r.fatherFullName,r.motherMobile,r.fatherMobile,r.creationBy,r.creationTime,r.active?'فعال':'غیرفعال'].map(safe)));
    return lines;
  }
  async function exportExcel(mode) {
    if (!roleIsAdmin()) {notification('خروجی اکسل فقط برای مدیر فعال است.',true);return;}
    if (!w.StudioFamilyExcelV2) {notification('ماژول خروجی اکسل بارگذاری نشده.',true);return;}
    if (!totalRecords) {notification('رکوردی برای خروجی وجود ندارد.',true);return;}
    const btn=el('familyV2ExportBtn'), caption=btn.innerHTML;
    btn.disabled=true;el('familyV2ExportMenu').hidden=true;
    try {
      let rows=shownRows;
      if(mode==='all'){
        rows=[];const filter={...(applied||getFilters())};const chunk=200;let index=0,total=totalRecords;
        do {
          btn.textContent='دریافت '+rows.length.toLocaleString('fa-IR')+' از '+total.toLocaleString('fa-IR');
          const r=await getPaged(index,chunk,filter);const batch=Array.isArray(r&&r.items)?r.items:[];
          if(!batch.length)break;
          rows.push(...batch);total=Number(r.totalCount)||total;
          index++;
          if(index>Math.ceil(total/chunk)+3)break;
        } while(rows.length<total);
        if(rows.length<total){notification('بخشی از اطلاعات دریافت شد؛ خروجی ناقص ساخته نشد.',true);return;}
      }
      w.StudioFamilyExcelV2.save(toExcelRows(rows),'Family_'+(mode==='all'?'Filtered_':'Page_')+new Date().toISOString().slice(0,10)+'.xlsx');
      notification('فایل اکسل آماده شد.',false);
    }catch(err){console.error(err);notification('خطا در تهیه خروجی اکسل.',true);}
    finally {btn.disabled=false;btn.innerHTML=caption;}
  }
  $(function(){
    $('#s_pageSize').val('5');
    ['filter_From_Date','filter_To_Date'].forEach(id=>{
      if($.fn.persianDatepicker)$('#'+id).persianDatepicker({format:'YYYY/MM/DD',initialValue:false,autoClose:true,calendar:{persian:{locale:'fa'}}});
    });
    $('#filterBtn').on('click',applyFilters);
    $('#filterInput').on('keydown',e=>{if(e.key==='Enter'){e.preventDefault();applyFilters();}});
    $('#prevPageBtn').on('click',()=>{if(pageIndex>0&&!loading){pageIndex--;loadTableDataFamily();}});
    $('#nextPageBtn').on('click',()=>{if(!loading&&(pageIndex+1)*pageSize<totalRecords){pageIndex++;loadTableDataFamily();}});
    $('#familyV2ClearFilters').on('click',()=>{fields.forEach(id=>{if(id==='filter_Archive')el(id).checked=false;else el(id).value='';});applyFilters();});
    $('#familyV2ExpandFilters').on('click',function(){const open=el('familyV2Advanced').classList.toggle('f2-is-open');this.setAttribute('aria-expanded',open?'true':'false');});
    if(roleIsAdmin())el('familyV2ExportWrap').hidden=false;
    $('#familyV2ExportBtn').on('click',e=>{e.stopPropagation();const n=el('familyV2ExportMenu');n.hidden=!n.hidden;e.currentTarget.setAttribute('aria-expanded',n.hidden?'false':'true');});
    $('#familyV2ExportMenu').on('click','button',function(e){e.stopPropagation();exportExcel(this.getAttribute('data-export'));});
    document.addEventListener('click',e=>{const wrap=el('familyV2ExportWrap');if(wrap&&!wrap.contains(e.target))el('familyV2ExportMenu').hidden=true;});
    fillInfo();
  });
  w.FamilyDelete=FamilyDelete;w.fillInfo=fillInfo;w.getAllUsersForFamilyFilter=getAllUsersForFamilyFilter;
  w.getAllDiscoveryMethods=getAllDiscoveryMethods;w.getHospitalsForCMB=getHospitalsForCMB;
  w.loadTableDataFamily=loadTableDataFamily;w.familyV2ChangePageSize=familyV2ChangePageSize;
})(window,window.jQuery);
