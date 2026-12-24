/* Studio Invoice Management V3. Existing API routes, IDs and Master modal hooks retained. */
var pageIndex = 0;
var pageSize = 5;
(function (w, $) {
  'use strict';
  if (!$) return;
  var state = { filters: null, rows: [], total: 0, request: 0, exporting: false };
  var icons = {
    pay: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M7 15h4"/></svg>',
    print: '<svg viewBox="0 0 24 24"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6zM18 12h.01"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L9 17l-4 1 1-4z"/></svg>',
    del: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/></svg>'
  };
  function el(id){ return document.getElementById(id); }
  function setText(id,v){var n=el(id);if(n)n.textContent=String(v==null?'':v);}
  function show(id, visible){var n=el(id);if(n)n.hidden=!visible;}
  function txt(v){return v===null||v===undefined||v===''?'—':String(v);}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function money(v){try{return typeof w.PersianCurrencyFormatted==='function'?String(w.PersianCurrencyFormatted(v||0)):Number(v||0).toLocaleString('fa-IR');}catch(e){return txt(v);}}
  function formatDate(v){try{return typeof w.convertEnglishToPersianNumbers==='function'?w.convertEnglishToPersianNumbers(txt(v)):txt(v);}catch(e){return txt(v);}}
  function getFamily(){var d=el('selector_familyDisplay');return {id:d?d.getAttribute('data-id')||'':'',title:d?(d.getAttribute('data-family-title')||d.value||'').trim():''};}
  function readFilters(){var f=getFamily();return {search:$('#filterInput').val().trim(),from:$('#filter_From_Date').val(),to:$('#filter_To_Date').val(),familyId:f.id, familyTitle:f.id?f.title:'', creatorId:$('#filter_Causer').val()||'', creatorLabel:$('#filter_Causer option:selected').text()||''};}
  function query(f, index, size){
    // The original endpoint uses these exact five parameter names. Do not invent a creator parameter.
    return '/Invoice/GetInvoices?pageIndex='+encodeURIComponent(index)+'&pageSize='+encodeURIComponent(size)+
      '&searchText='+encodeURIComponent(f.search)+'&fromDate='+encodeURIComponent(f.from)+'&toDate='+encodeURIComponent(f.to)+
      '&familyId='+encodeURIComponent(f.familyId);
  }
  function requestPage(f,i,s,ok,fail){
    w.ajaxGet(query(f,i,s),function(r){if(!r||!Array.isArray(r.items)){fail('پاسخ API فاکتورها نامعتبر است');return;}ok(r);},function(){fail('خطا در دریافت اطلاعات فاکتورها');});
  }
  function action(type,title,svg){var b=document.createElement('button');b.type='button';b.className='inv-action inv-action-'+type;b.setAttribute('title',title);b.setAttribute('aria-label',title);b.innerHTML=svg;return b;}
  function makeActions(r){
    var group=document.createElement('div');group.className='inv-actions';
    var pay=action('pay','دریافت وجه',icons.pay);pay.setAttribute('data-bs-toggle','modal');pay.setAttribute('data-bs-target','#m_SetPaidPrice');
    pay.addEventListener('click',function(){
      var title=(Number(r.debitPrice)>0?'دریافت بدهی از ':'دریافت بیعانه از ')+txt(r.familyTitle);
      w.showModalBeiane(r.familyId,0,r.id,r.debitPrice,title);
    });group.appendChild(pay);
    // The studio's invoice template when one exists, otherwise PrintFactor (studio-invoice-template.js).
    var print=action('print','چاپ فاکتور',icons.print);print.setAttribute('data-invtpl-print','');print.addEventListener('click',function(){w.StudioInvoiceTemplate.print({id:r.id,guid:r.guid});});group.appendChild(print);
    var edit=action('edit','ویرایش فاکتور',icons.edit);edit.setAttribute('data-bs-toggle','modal');edit.setAttribute('data-bs-target','#kt_modal_add_factor');
    edit.addEventListener('click',function(){w.onModalInvoiceClicked(r.id,r.familyId);});group.appendChild(edit);
    var del=action('delete','حذف فاکتور',icons.del);del.addEventListener('click',function(){w.FactorDelete(r.id);});group.appendChild(del);
    return group;
  }
  function status(r){var s=document.createElement('span'),debt=Number(r.debitPrice)>0;s.className='inv-status '+(debt?'is-debt':'is-settled');s.textContent=txt(r.finanStatus);return s;}
  function valueCell(v,cls){var td=document.createElement('td');if(cls)td.className=cls;td.textContent=v;return td;}
  function profileLink(r){var link=w.MahyaCustomerProfileLink;return link&&r.canViewCustomerProfile===true?link.anchor(r.familyId,txt(r.familyTitle),true):null;}
  // With profile access the name opens the profile and the family editor moves to a small button next to it.
  function familyCell(r){var link=profileLink(r);if(!link)return familyButton(r);var box=document.createElement('span');box.appendChild(link);var edit=familyButton(r);edit.replaceChildren(Object.assign(document.createElement('span'),{className:'st-i st-i-edit'}));edit.title='ویرایش مشتری';edit.setAttribute('aria-label','ویرایش مشتری '+txt(r.familyTitle));edit.style.marginInlineStart='6px';box.appendChild(edit);return box;}
  function familyButton(r){var b=document.createElement('button');b.type='button';b.className='inv-customer-link';b.textContent=txt(r.familyTitle);b.setAttribute('data-bs-toggle','modal');b.setAttribute('data-bs-target','#modal_addedit_family');b.addEventListener('click',function(){w.HideBtnAdd_Family(String(r.familyId));});return b;}
  function renderTable(rows){var body=el('dt_Invoice');body.replaceChildren();var frag=document.createDocumentFragment();rows.forEach(function(r){
    var tr=document.createElement('tr'),number=document.createElement('span');number.className='inv-number';number.textContent=txt(r.invoiceNumber);
    var c0=document.createElement('td');c0.appendChild(number);tr.appendChild(c0);
    var c1=document.createElement('td');c1.appendChild(familyCell(r));tr.appendChild(c1);
    tr.appendChild(valueCell(formatDate(r.date)));
    tr.appendChild(valueCell(money(r.sumPrice)+'', 'inv-value'));
    tr.appendChild(valueCell(money(r.sumDiscount)+'', 'inv-value'));
    tr.appendChild(valueCell(money(r.finalPrice)+'', 'inv-value inv-payable'));
    tr.appendChild(valueCell(money(r.invoiceBalance)+'', 'inv-value'));
    tr.appendChild(valueCell(money(r.projectBalance)+'', 'inv-value'));
    tr.appendChild(valueCell(money(r.totalBalance)+'', 'inv-value'));
    var c6=document.createElement('td');c6.appendChild(status(r));tr.appendChild(c6);
    var c7=document.createElement('td');c7.appendChild(makeActions(r));tr.appendChild(c7);frag.appendChild(tr);
  });body.appendChild(frag);}
  function mobileField(label,value,wide){return '<div'+(wide?' class="inv-span-two"':'')+'><small>'+esc(label)+'</small><span>'+esc(value)+'</span></div>';}
  function renderMobile(rows){var container=el('invoiceV3MobileCards');container.replaceChildren();rows.forEach(function(r){
    var card=document.createElement('article');card.className='inv-card';
    var h=document.createElement('div');h.className='inv-card-head';
    var left=document.createElement('div');left.innerHTML='<span class="inv-number">'+esc(txt(r.invoiceNumber))+'</span><strong>'+esc(txt(r.familyTitle))+'</strong>';
    var link=profileLink(r);if(link)left.querySelector('strong').replaceChildren(link);
    h.appendChild(left);h.appendChild(status(r));card.appendChild(h);
    var info=document.createElement('div');info.className='inv-card-info';info.innerHTML=
      mobileField('تاریخ ثبت',formatDate(r.date))+mobileField('مجموع فاکتور',money(r.sumPrice))+
      mobileField('تخفیف',money(r.sumDiscount))+mobileField('مبلغ قابل پرداخت',money(r.finalPrice))+
      mobileField('مانده بدهی فاکتور',money(r.invoiceBalance))+mobileField('مانده بدهی پروژه',money(r.projectBalance))+mobileField('مانده بدهی کل',money(r.totalBalance));card.appendChild(info);
    var foot=document.createElement('div');foot.className='inv-card-foot';var note=document.createElement('small');note.textContent='عملیات فاکتور';foot.appendChild(note);foot.appendChild(makeActions(r));card.appendChild(foot);container.appendChild(card);
  });}
  function renderChips(){var root=el('invoiceV3FilterChips');root.replaceChildren();var f=state.filters||readFilters(),entries=[];
    if(f.search)entries.push(['filterInput','جستجو: '+f.search]);if(f.from)entries.push(['filter_From_Date','از: '+f.from]);
    if(f.to)entries.push(['filter_To_Date','تا: '+f.to]);if(f.familyId)entries.push(['selector_familyDisplay','مشتری: '+f.familyTitle]);
    if(f.creatorId)entries.push(['filter_Causer','ثبت‌کننده: '+f.creatorLabel+' (نیازمند پشتیبانی API)']);
    if(!entries.length){var s=document.createElement('span');s.className='f2-filter-none';s.textContent='فیلتری اعمال نشده';root.appendChild(s);show('invoiceV3ClearFilters',false);return;}
    entries.forEach(function(e){var chip=document.createElement('span');chip.className='f2-chip';var t=document.createElement('span');t.textContent=e[1];chip.appendChild(t);var x=document.createElement('button');x.type='button';x.textContent='×';x.setAttribute('aria-label','حذف فیلتر');x.addEventListener('click',function(){
      if(e[0]==='selector_familyDisplay'){var rm=el('selector_familyRemoveButton');if(rm)rm.click();}else{$('#'+e[0]).val('');}applyFilters();
    });chip.appendChild(x);root.appendChild(chip);});show('invoiceV3ClearFilters',true);
  }
  function updateStats(){setText('pageIndex',pageIndex+1);setText('countAllTable',state.total.toLocaleString('fa-IR'));setText('invoiceV3CountLabel',state.total.toLocaleString('fa-IR'));
    $('#prevPageBtn').prop('disabled',pageIndex<=0);$('#nextPageBtn').prop('disabled',(pageIndex+1)*pageSize>=state.total);
    show('invoiceV3Empty',state.total===0);}
  function applyFilters(){pageIndex=0;state.filters=readFilters();renderChips();loadTableDataFacotrs();}
  function loadTableDataFacotrs(){var f=state.filters||readFilters();var size=parseInt($('#s_pageSize').val(),10);pageSize=Number.isFinite(size)&&size>0?size:5;var token=++state.request;
    show('invoiceV3Loading',true);show('invoiceV3Error',false);show('invoiceV3Empty',false);
    requestPage(f,pageIndex,pageSize,function(res){if(token!==state.request)return;state.rows=res.items;state.total=Number(res.totalCount)||0;show('invoiceV3Loading',false);renderTable(state.rows);renderMobile(state.rows);w.StudioInvoiceTemplate.markButtons();updateStats();},function(message){
      if(token!==state.request)return;show('invoiceV3Loading',false);show('invoiceV3Error',true);setText('invoiceV3Error',message);
    });
  }
  function FactorDelete(id){if(!confirm('آیا از حذف فاکتور مطمئن هستید؟'))return;
    w.ajaxDelete('/Invoice/Delete?id='+encodeURIComponent(id),function(res){if(res.success){if(w.toastr)w.toastr.success('فاکتور حذف شد','موفق');if(state.rows.length===1&&pageIndex>0)pageIndex--;loadTableDataFacotrs();}else if(w.ShowError)w.ShowError(res.message);},function(err){console.error(err);alert('خطا در حذف فاکتور');});}
  // FE-HIGH-07: printable invoice page (r.aspx?invoice={guid}, /Invoice/GetForPrint) — same as MasPage.Master PrintFactor.
  function PrintFactor(invoiceGuid){var g=String(invoiceGuid||'').trim();
    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(g)){if(w.toastr)w.toastr.error('شناسه فاکتور برای چاپ معتبر نیست','خطا');return;}
    var tab=w.open('r.aspx?invoice='+encodeURIComponent(g),'_blank','noopener');if(tab)tab.focus();}
  function onModalInvoiceClicked(invoiceId,familyId){w.startInvoiceLoading();$('#btn_SetFactor').attr('familyId',familyId);$('#factor_discountAmount').val(0);$('#btn_SetFactor').attr('invoiceId',invoiceId);w.GetInfoForEditFactor(invoiceId);}
  function onInvoiceSaveChange(){setTimeout(function(){loadTableDataFacotrs();},100);}
  function fillInfo(){var c=typeof w.getCurrency==='function'?w.getCurrency():'تومان';setText('col-i-sum','مجموع فاکتور ('+c+')');setText('col-i-discount','مجموع تخفیف ('+c+')');setText('col-i-payable','مبلغ قابل پرداخت ('+c+')');setText('col-i-inv-bal','مانده بدهی فاکتور ('+c+')');setText('col-i-proj-bal','مانده بدهی پروژه ('+c+')');setText('col-i-total-bal','مانده بدهی کل ('+c+')');
    if(typeof w.fillInvoiceCreatorsCMBAsync==='function')w.fillInvoiceCreatorsCMBAsync('filter_Causer',false);
    // Use the existing common selector without changing its APIs or ID format.
    installViewOnlyFamilyGuard();if(typeof w.setupFamilySelector==='function')w.setupFamilySelector('selector_family');
  }
  function installViewOnlyFamilyGuard(){if(w.__invoiceV3ViewOnlyFamilyGuard)return;
    if(typeof w.openNewFamilyPopup!=='function')return;
    var old=w.openNewFamilyPopup;
    w.openNewFamilyPopup=function(selectorId,prefill){if(selectorId==='selector_family')return;return old.apply(this,arguments);};
    w.__invoiceV3ViewOnlyFamilyGuard=true;
  }
  function applyCalendar(id){if(typeof $.fn.persianDatepicker!=='function')return;$('#'+id).persianDatepicker({format:'YYYY/MM/DD',initialValue:false,autoClose:true,calendar:{persian:{locale:'fa'}}});}
  function isAdmin(){try{var item=w.getLocalStorage('login');return JSON.parse(item||'null')?.role==='Admin';}catch(e){return false;}}
  function csvRow(r){return [txt(r.invoiceNumber),txt(r.familyTitle),txt(r.date),txt(r.sumPrice),txt(r.sumDiscount),txt(r.finalPrice),txt(r.invoiceBalance),txt(r.projectBalance),txt(r.totalBalance),txt(r.finanStatus)];}
  function excelSave(items){var head=['شماره فاکتور','عنوان مشتری','تاریخ ثبت','مجموع فاکتور','مجموع تخفیف','مبلغ قابل پرداخت','مانده بدهی فاکتور','مانده بدهی پروژه','مانده بدهی کل','وضعیت مالی'];
    if(!w.StudioInvoiceExcelV3)throw Error('ماژول Excel بارگذاری نشده است');w.StudioInvoiceExcelV3.save([head].concat(items.map(csvRow)),'Invoices-'+new Date().toISOString().slice(0,10)+'.xlsx');
  }
  function finishExport(){state.exporting=false;var b=el('invoiceV3ExportBtn');if(b){b.disabled=false;b.classList.remove('inv-export-busy');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 16v4h14v-4"/></svg> خروجی اکسل';}}
  function exportInvoices(mode){if(!isAdmin())return;if(state.exporting)return;show('invoiceV3ExportMenu',false);el('invoiceV3ExportBtn').setAttribute('aria-expanded','false');
    if(mode==='page'){if(!state.rows.length){alert('فاکتوری برای خروجی وجود ندارد');return;}try{excelSave(state.rows);}catch(e){alert(e.message);}return;}
    if(state.total===0){alert('فاکتوری برای خروجی وجود ندارد');return;}
    var MAX=20000,BATCH=100; if(state.total>MAX){alert('تعداد نتایج از سقف ایمن خروجی مرورگر بیشتر است؛ فیلتر را محدودتر کنید.');return;}
    state.exporting=true;var b=el('invoiceV3ExportBtn');b.disabled=true;b.classList.add('inv-export-busy');b.textContent='در حال آماده‌سازی...';
    var full=[],expected=state.total,f={...state.filters},ix=0;
    function next(){requestPage(f,ix,BATCH,function(r){full.push.apply(full,r.items);if(full.length>=expected){try{excelSave(full.slice(0,expected));}catch(e){alert(e.message);}finally{finishExport();}return;}
      if(!r.items.length||ix>=Math.ceil(expected/BATCH)+1){finishExport();alert('دریافت همه نتایج کامل نشد؛ خروجی ناقص ساخته نشد.');return;}ix++;next();
    },function(m){finishExport();alert(m+'؛ خروجی ناقص ساخته نشد.');});}next();
  }
  function wire(){
    $('#filterBtn').on('click',applyFilters);$('#filterInput').on('keydown',function(e){if(e.key==='Enter'){e.preventDefault();applyFilters();}});
    $('#prevPageBtn').on('click',function(){if(pageIndex<=0)return;pageIndex--;loadTableDataFacotrs();});
    $('#nextPageBtn').on('click',function(){if((pageIndex+1)*pageSize>=state.total)return;pageIndex++;loadTableDataFacotrs();});
    $('#s_pageSize').on('change',function(){pageIndex=0;loadTableDataFacotrs();});
    $('#invoiceV3ExpandFilters').on('click',function(){var a=el('invoiceV3Advanced'),v=a.classList.toggle('f2-is-open');this.setAttribute('aria-expanded',String(v));});
    $('#invoiceV3ClearFilters').on('click',function(){$('#filterInput,#filter_From_Date,#filter_To_Date').val('');$('#filter_Causer').val('');var rm=el('selector_familyRemoveButton');if(rm)rm.click();applyFilters();});
    $('#invoiceV3ExportBtn').on('click',function(){var n=el('invoiceV3ExportMenu'),will=n.hidden;show('invoiceV3ExportMenu',will);this.setAttribute('aria-expanded',String(will));});
    $('#invoiceV3ExportMenu [data-export]').on('click',function(){exportInvoices(this.getAttribute('data-export'));});
    $(document).on('click',function(e){var wrapper=el('invoiceV3ExportWrap');if(wrapper&&!wrapper.contains(e.target)){show('invoiceV3ExportMenu',false);el('invoiceV3ExportBtn').setAttribute('aria-expanded','false');}});
  }
  $(function(){if(!el('studioInvoiceV3'))return;
    $('#s_pageSize').val('5');
    wire();fillInfo();applyCalendar('filter_From_Date');applyCalendar('filter_To_Date');w.StudioInvoiceTemplate.refresh().catch(function(){});show('invoiceV3ExportWrap',isAdmin());state.filters=readFilters();renderChips();loadTableDataFacotrs();
  });
  // Preserve names used by the shared Master after invoice save.
  w.loadTableDataFacotrs=loadTableDataFacotrs;w.FactorDelete=FactorDelete;w.PrintFactor=PrintFactor;
  w.onModalInvoiceClicked=onModalInvoiceClicked;w.onInvoiceSaveChange=onInvoiceSaveChange;w.fillInfo=fillInfo;
})(window,window.jQuery);
