/* Studio payments management V3: preserves existing IDs and /Pay endpoints. */
var pageIndex = 0;
var pageSize = 5;
(function (w, $) {
  'use strict';
  if (!$) return;
  var state = { filters: null, rows: [], total: 0, request: 0, exporting: false, initialized: false };
  var icons = {
    info:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    eye:'<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    del:'<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/></svg>'
  };
  function el(id){return document.getElementById(id);}
  function setText(id, value){var n=el(id);if(n)n.textContent=String(value==null?'':value);}
  function show(id,visible){var n=el(id);if(n)n.hidden=!visible;}
  function text(v){return v==null||v===''?'—':String(v);}
  function money(n){var num=priceNumber(n);try{return typeof w.PersianCurrencyFormatted==='function'?String(w.PersianCurrencyFormatted(num)):num.toLocaleString('fa-IR');}catch(e){return String(num);}}
  function date(v){try{return typeof w.convertEnglishToPersianNumbers==='function'?w.convertEnglishToPersianNumbers(text(v)):text(v);}catch(e){return text(v);}}
  function priceNumber(n){var a=String(n==null?0:n).replace(/,/g,'').replace(/[۰-۹]/g,function(c){return String(c.charCodeAt(0)-1776);}).replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-1632);});var v=Number(a);return Number.isFinite(v)?v:0;}
  // Row types: a dedicated label, colour and arrow, so money in and money out cannot be mixed up.
  var kinds={
    Received:{label:'دریافت از مشتری',css:'is-received',icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v13M6 12l6 6 6-6M5 21h14"/></svg>'},
    Refund:{label:'عودت وجه به مشتری',css:'is-refund',icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17V4M6 10l6-6 6 6M5 21h14"/></svg>'}
  };
  function isRefund(r){return r.kind==='Refund';}
  function stateLabel(r){return r.isReversal?'سند برگشت (ابطال)':r.isVoided?'باطل‌شده':'';}
  // Money into the studio is «+», money out is «−». An API without signedAmount shows the raw value, unsigned.
  function signed(n){var v=priceNumber(n);return (v>0?'+':v<0?'−':'')+money(Math.abs(v));}
  function amountText(r){return r.signedAmount==null?money(r.price):signed(r.signedAmount);}
  function amountNode(r){var b=document.createElement('bdi');b.dir='ltr';b.textContent=amountText(r);return b;}
  function kindBadge(r){var wrap=document.createElement('div');wrap.className='pay-kind-wrap';var k=kinds[r.kind];var badge=document.createElement('span');badge.className='pay-kind '+(k?k.css:'');if(k)badge.innerHTML=k.icon;var label=document.createElement('span');label.textContent=k?k.label:'—';badge.appendChild(label);wrap.appendChild(badge);var s=stateLabel(r);if(s){var note=document.createElement('small');note.className='pay-void';note.textContent=s;wrap.appendChild(note);}return wrap;}
  function family(){var d=el('selector_familyDisplay'),id=d?d.getAttribute('data-id')||'':'';return {id:id,title:id?(d.getAttribute('data-family-title')||d.value||'').trim():''};}
  function readFilters(){var f=family();return {search:$('#filterInput').val().trim(),from:$('#filter_From_Date').val()||'',to:$('#filter_To_Date').val()||'',familyId:f.id,familyTitle:f.title,payTypeId:$('#filter_PaidType').val()||'',payTypeLabel:$('#filter_PaidType option:selected').text()||'',kind:$('#filter_PaymentKind').val()||'All',kindLabel:$('#filter_PaymentKind option:selected').text()||''};}
  function makeUrl(f,ix,size){return '/Pay/GetPayments?pageIndex='+encodeURIComponent(ix)+'&pageSize='+encodeURIComponent(size)+'&searchText='+encodeURIComponent(f.search)+'&fromDate='+encodeURIComponent(f.from)+'&toDate='+encodeURIComponent(f.to)+'&familyId='+encodeURIComponent(f.familyId)+'&payTypeId='+encodeURIComponent(f.payTypeId)+'&type='+encodeURIComponent(f.kind);}
  function requestPage(f,ix,size,ok,fail){w.ajaxGet(makeUrl(f,ix,size),function(r){if(!r||!Array.isArray(r.items)){fail('پاسخ API پرداختی‌ها نامعتبر است');return;}ok(r);},function(){fail('ارتباط با سرور برقرار نشد');});}
  function makeCell(value,cls){var td=document.createElement('td');if(cls)td.className=cls;td.textContent=text(value);return td;}

  var kindLabels={Receipt:'هنگام دریافت',CreditApplied:'از اعتبار مشتری',Released:'جابه‌جایی از فاکتور دیگر',Backfill:'سابقه قبلی'};
  var bdSeq=0;
  function ensureDialog(){var d=el('paidsV3BreakdownDialog');if(d)return d;d=document.createElement('dialog');d.id='paidsV3BreakdownDialog';d.className='pay-bd-dialog';d.setAttribute('dir','rtl');
    d.innerHTML='<div class="pay-bd-head"><h3>بابت پرداخت</h3><button type="button" class="pay-bd-close" aria-label="بستن">×</button></div><div class="pay-bd-body" id="paidsV3BreakdownBody" aria-live="polite"></div>';
    d.querySelector('.pay-bd-close').addEventListener('click',function(){d.close();});
    d.addEventListener('click',function(e){if(e.target===d)d.close();});
    (el('studioPaidsV3')||document.body).appendChild(d);return d;}
  function bdLine(label,value,cls){var row=document.createElement('div');row.className='pay-bd-row'+(cls?' '+cls:'');var a=document.createElement('span');a.textContent=label;var b=document.createElement('strong');b.append(value);row.appendChild(a);row.appendChild(b);return row;}
  function customer(r){return w.MahyaCustomerProfileLink.node(r.familyId,text(r.family));}
  function bdSection(title){var h=document.createElement('h4');h.textContent=title;return h;}
  function cur(){return typeof w.getCurrency==='function'?w.getCurrency():'';}
  function renderBreakdown(body,d){body.replaceChildren();
    var sum=document.createElement('div');sum.className='pay-bd-summary';sum.appendChild(bdLine('مشتری',customer(d)));sum.appendChild(bdLine(d.isRefund?'مبلغ عودت‌داده‌شده':'مبلغ پرداخت',money(Math.abs(priceNumber(d.price)))+' '+cur()));if(d.projectTitle)sum.appendChild(bdLine('پروژه',d.projectTitle));body.appendChild(sum);
    if(d.isVoided){var voided=document.createElement('p');voided.className='pay-bd-none';voided.textContent=d.isRefund?'این عودت وجه باطل شده است و در جمع‌ها اثری ندارد.':'این پرداخت باطل شده است (حذف سند یا برگشت چک) و مبلغی از آن قابل استفاده نیست.';body.appendChild(voided);return;}
    if(d.isRefund){body.appendChild(bdSection('از محل این دریافت‌ها'));d.sources.forEach(function(s){body.appendChild(bdLine(s.date?'دریافت '+date(s.date):'دریافت',money(s.amount)+' '+cur(),'pay-bd-bad'));});return;}
    body.appendChild(bdSection('فاکتورهای تسویه‌شده'));
    if(!d.invoices.length){var none=document.createElement('p');none.className='pay-bd-none';none.textContent='این پرداخت به فاکتوری اختصاص داده نشده است.';body.appendChild(none);}
    else{d.invoices.forEach(function(inv){var card=document.createElement('div');card.className='pay-bd-item';
      var t=document.createElement('div');t.className='pay-bd-item-title';t.textContent='فاکتور شماره '+date(inv.invoiceNumber)+(inv.date?' — '+date(inv.date):'');card.appendChild(t);
      if(inv.projectTitle)card.appendChild(bdLine('پروژه',inv.projectTitle));
      card.appendChild(bdLine('مبلغ فاکتور',money(inv.finalPrice)+' '+cur()));
      card.appendChild(bdLine('تسویه‌شده با این پرداخت',money(inv.amount)+' '+cur(),'pay-bd-ok'));
      if(kindLabels[inv.kind])card.appendChild(bdLine('نحوه تخصیص',kindLabels[inv.kind]));
      body.appendChild(card);});}
    if(d.refunds.length){body.appendChild(bdSection('مبالغ بازگردانده‌شده'));d.refunds.forEach(function(rf){body.appendChild(bdLine(rf.date?date(rf.date):'بازپرداخت',money(rf.amount)+' '+cur(),'pay-bd-bad'));});}
    if(d.remainderAmount>0){body.appendChild(bdSection('باقی‌مانده پرداخت'));body.appendChild(bdLine(d.remainderLabel,money(d.remainderAmount)+' '+cur(),'pay-bd-warn'));}
  }
  function openBreakdown(r){var dlg=ensureDialog(),body=el('paidsV3BreakdownBody'),seq=++bdSeq;dlg.querySelector('h3').textContent=isRefund(r)?'جزئیات عودت وجه':'بابت پرداخت';body.replaceChildren();var l=document.createElement('p');l.className='pay-bd-none';l.textContent='در حال دریافت اطلاعات...';body.appendChild(l);if(!dlg.open)dlg.showModal();
    w.ajaxGet('/Pay/GetPaymentBreakdown?paymentId='+encodeURIComponent(r.id),function(res){if(seq!==bdSeq)return;if(!res||!res.success||!res.data){body.replaceChildren();var e=document.createElement('p');e.className='pay-bd-none';e.textContent=(res&&res.message)||'دریافت اطلاعات انجام نشد';body.appendChild(e);return;}renderBreakdown(body,res.data);},function(){if(seq!==bdSeq)return;body.replaceChildren();var e=document.createElement('p');e.className='pay-bd-none';e.textContent='ارتباط با سرور برقرار نشد';body.appendChild(e);});}
  function makeActions(r){var area=document.createElement('div');area.className='pay-actions';var noun=isRefund(r)?'عودت وجه':'پرداخت';
    var details=document.createElement('details');details.className='pay-details';
    var summary=document.createElement('summary');summary.setAttribute('aria-label','توضیحات '+noun);summary.setAttribute('title','توضیحات '+noun);summary.innerHTML=icons.info;details.appendChild(summary);
    var desc=document.createElement('div');desc.className='pay-details-content';desc.textContent=text(r.desc);details.appendChild(desc);area.appendChild(details);
    var eye=document.createElement('button');eye.type='button';eye.className='pay-action pay-action-eye';eye.setAttribute('data-help-target','paid-details');var eyeTitle=isRefund(r)?'مشاهده جزئیات عودت وجه':'مشاهده بابت پرداخت';eye.setAttribute('title',eyeTitle);eye.setAttribute('aria-label',eyeTitle);eye.innerHTML=icons.eye;eye.addEventListener('click',function(){openBreakdown(r);});area.appendChild(eye);
    var del=document.createElement('button');del.type='button';del.className='pay-action pay-action-delete';del.setAttribute('data-help-target','paid-delete');del.setAttribute('title','حذف '+noun);del.setAttribute('aria-label','حذف '+noun);del.innerHTML=icons.del;del.addEventListener('click',function(){PaidDelete(r.id);});area.appendChild(del);
    return area;
  }
  function renderTable(rows){var body=el('dt_Paid');if(!body)return;body.replaceChildren();var fragment=document.createDocumentFragment();rows.forEach(function(r,i){var tr=document.createElement('tr');tr.appendChild(makeCell(pageIndex*pageSize+i+1,'pay-index'));var kindCell=document.createElement('td');kindCell.appendChild(kindBadge(r));tr.appendChild(kindCell);var nameCell=makeCell('','pay-family-name');nameCell.replaceChildren(customer(r));tr.appendChild(nameCell);var amountCell=document.createElement('td');amountCell.className='pay-money'+(stateLabel(r)?' is-void':isRefund(r)?' is-refund':' is-received');amountCell.appendChild(amountNode(r));tr.appendChild(amountCell);if(isRefund(r))tr.className='pay-row-refund';tr.appendChild(makeCell(r.payType));tr.appendChild(makeCell(r.trackingCode));tr.appendChild(makeCell(r.fundAndBank));tr.appendChild(makeCell(date(r.dateTime),'pay-time'));tr.appendChild(makeCell(r.createdBy));tr.appendChild(makeCell(date(r.creationTime),'pay-time'));var last=document.createElement('td');last.appendChild(makeActions(r));tr.appendChild(last);fragment.appendChild(tr);});body.appendChild(fragment);}
  function cardField(label,value){var wrapper=document.createElement('div'),a=document.createElement('small'),b=document.createElement('span');a.textContent=label;b.textContent=text(value);wrapper.appendChild(a);wrapper.appendChild(b);return wrapper;}
  function renderMobile(rows){var root=el('paidsV3MobileCards');if(!root)return;root.replaceChildren();rows.forEach(function(r,i){var card=document.createElement('article');card.className='pay-card'+(isRefund(r)?' pay-row-refund':'');card.appendChild(kindBadge(r));var h=document.createElement('div');h.className='pay-card-header';var title=document.createElement('strong');title.appendChild(customer(r));h.appendChild(title);var p=document.createElement('span');p.className='pay-amount'+(stateLabel(r)?' is-void':isRefund(r)?' is-refund':' is-received');p.appendChild(amountNode(r));p.appendChild(document.createTextNode(' '+cur()));h.appendChild(p);card.appendChild(h);var info=document.createElement('div');info.className='pay-card-info';info.appendChild(cardField('روش پرداخت',r.payType));info.appendChild(cardField('صندوق / بانک',r.fundAndBank));info.appendChild(cardField('شماره پیگیری',r.trackingCode));info.appendChild(cardField(isRefund(r)?'تاریخ عودت':'تاریخ دریافت',date(r.dateTime)));info.appendChild(cardField('ثبت‌کننده',r.createdBy));info.appendChild(cardField('زمان ثبت',date(r.creationTime)));card.appendChild(info);var foot=document.createElement('div');foot.className='pay-card-footer';var index=document.createElement('small');index.textContent='ردیف '+(pageIndex*pageSize+i+1).toLocaleString('fa-IR');foot.appendChild(index);foot.appendChild(makeActions(r));card.appendChild(foot);root.appendChild(card);});}
  function chips(){var root=el('paidsV3FilterChips');root.replaceChildren();var f=state.filters||readFilters(),a=[];
    if(f.kind!=='All')a.push(['filter_PaymentKind','نوع تراکنش: '+f.kindLabel]);if(f.search)a.push(['filterInput','جستجو: '+f.search]);if(f.from)a.push(['filter_From_Date','از: '+f.from]);if(f.to)a.push(['filter_To_Date','تا: '+f.to]);if(f.familyId)a.push(['selector_familyDisplay','مشتری: '+(f.familyTitle||f.familyId)]);if(f.payTypeId)a.push(['filter_PaidType','روش پرداخت: '+f.payTypeLabel]);
    if(!a.length){var s=document.createElement('span');s.className='f2-filter-none';s.textContent='فیلتری اعمال نشده';root.appendChild(s);show('paidsV3ClearFilters',false);return;}
    a.forEach(function(entry){var chip=document.createElement('span');chip.className='f2-chip';var title=document.createElement('span');title.textContent=entry[1];chip.appendChild(title);var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','حذف '+entry[1]);b.textContent='×';b.addEventListener('click',function(){if(entry[0]==='selector_familyDisplay'){var clear=el('selector_familyRemoveButton');if(clear)clear.click();}else{$('#'+entry[0]).val(entry[0]==='filter_PaymentKind'?'All':'');}applyFilters();});chip.appendChild(b);root.appendChild(chip);});show('paidsV3ClearFilters',true);
  }
  function stats(){setText('pageIndex',(pageIndex+1).toLocaleString('fa-IR'));setText('countAllTable',state.total.toLocaleString('fa-IR'));setText('paidsV3CountLabel',state.total.toLocaleString('fa-IR'));setText('sumPricePaids',signed(state.rows.reduce(function(s,r){return s+priceNumber(r.signedAmount==null?r.price:r.signedAmount);},0)));show('paidsV3Empty',state.total===0);$('#prevPageBtn').prop('disabled',pageIndex===0);$('#nextPageBtn').prop('disabled',(pageIndex+1)*pageSize>=state.total);}
  // Totals of all filtered rows come from the server; they are never summed from one page.
  function totals(r){var v=r||{};setText('paidsV3TotalReceived',v.totalReceived==null?'—':money(v.totalReceived));setText('paidsV3TotalRefunded',v.totalRefunded==null?'—':money(v.totalRefunded));setText('paidsV3TotalNet',v.totalNet==null?'—':signed(v.totalNet));}
  function loadTableDataPaids(){var size=parseInt($('#s_pageSize').val(),10);pageSize=Number.isFinite(size)&&size>0?size:5;var f=state.filters||readFilters(),token=++state.request;show('paidsV3Loading',true);show('paidsV3Empty',false);show('paidsV3Error',false);totals(null);
    requestPage(f,pageIndex,pageSize,function(r){if(token!==state.request)return;totals(r);state.rows=r.items;state.total=Number(r.totalCount)||0;if(state.total>0&&state.rows.length===0&&pageIndex>0){pageIndex--;loadTableDataPaids();return;}renderTable(state.rows);renderMobile(state.rows);stats();show('paidsV3Loading',false);},function(message){if(token!==state.request)return;show('paidsV3Loading',false);setText('paidsV3Error',message);show('paidsV3Error',true);});}
  function applyFilters(){pageIndex=0;state.filters=readFilters();chips();loadTableDataPaids();}
  // Deleting a payment also removes what it paid: the confirm lists the invoices (and their projects) it settled.
  var deleting=false;
  function deleteWarning(d){
    if(d.isRefund)return 'با حذف این عودت وجه ('+money(Math.abs(priceNumber(d.price)))+' '+cur()+')، این مبلغ دوباره به اعتبار قابل استفاده مشتری برمی‌گردد.\n\nآیا از حذف آن مطمئن هستید؟';
    var lines=['با حذف این پرداخت، موارد زیر نیز از حالت پرداخت‌شده خارج می‌شوند:',''];
    (d.invoices||[]).forEach(function(inv){lines.push('• فاکتور شماره '+date(inv.invoiceNumber)+(inv.projectTitle?' در پروژه «'+inv.projectTitle+'»':'')+' — '+money(inv.amount)+' '+cur()+' از پرداختی آن حذف می‌شود');});
    (d.refunds||[]).forEach(function(rf){lines.push('• بازپرداخت '+money(rf.amount)+' '+cur()+(rf.date?' ('+date(rf.date)+')':''));});
    if(d.remainderAmount>0)lines.push('• '+text(d.remainderLabel)+': '+money(d.remainderAmount)+' '+cur());
    lines.push('','آیا از حذف این سند پرداخت مطمئن هستید؟');
    return lines.length>4?lines.join('\n'):'آیا از حذف این سند پرداخت مطمئن هستید؟';
  }
  function runDelete(id){w.ajaxDelete('/Pay/Delete?id='+encodeURIComponent(id),function(r){deleting=false;if(r&&r.success){if(w.toastr)w.toastr.success('سند حذف شد','موفق');if(state.rows.length===1&&pageIndex>0)pageIndex--;loadTableDataPaids();}else if(typeof w.ShowError==='function')w.ShowError(r&&r.message||'خطا در حذف پرداخت');else alert(r&&r.message||'خطا در حذف پرداخت');},function(){deleting=false;alert('خطا در ارتباط با سرور هنگام حذف');});}
  function PaidDelete(id){if(deleting)return;deleting=true;
    w.ajaxGet('/Pay/GetPaymentBreakdown?paymentId='+encodeURIComponent(id),function(res){
      var message=res&&res.success&&res.data?deleteWarning(res.data):'آیا از حذف این سند پرداخت مطمئن هستید؟';
      if(!w.confirm(message)){deleting=false;return;}
      runDelete(id);
    },function(){deleting=false;alert('دریافت اطلاعات پرداخت انجام نشد؛ دوباره تلاش کنید.');});}
  function fillPayTypes(){w.ajaxGet('/BasicData/PayTypes',function(items){if(!Array.isArray(items))return;var selected=$('#filter_PaidType').val(),select=el('filter_PaidType');select.replaceChildren();var def=document.createElement('option');def.value='';def.textContent='همه روش‌های پرداخت';select.appendChild(def);items.forEach(function(item){var opt=document.createElement('option');opt.value=String(item.id);opt.textContent=String(item.title);select.appendChild(opt);});$('#filter_PaidType').val(selected||'');},function(){});}
  function guardSelector(){if(typeof w.studioConfigureFamilySelector==='function')w.studioConfigureFamilySelector('selector_family',{allowCreate:false});
    // Older shared family-selector.js creates a new family when no results exist.
    // Suppress it ONLY for this selector; other pages retain their normal behavior.
    if(w.__paidsV3ViewOnlyFamilyGuard)return;
    if(typeof w.openNewFamilyPopup==='function'){var original=w.openNewFamilyPopup;w.openNewFamilyPopup=function(id){if(id==='selector_family')return;return original.apply(this,arguments);};w.__paidsV3ViewOnlyFamilyGuard=true;}
  }
  function fillInfo(){fillPayTypes();guardSelector();if(typeof w.setupFamilySelector==='function')w.setupFamilySelector('selector_family');}
  function dates(id){if($.fn.persianDatepicker)$('#'+id).persianDatepicker({format:'YYYY/MM/DD',initialValue:false,autoClose:true,calendar:{persian:{locale:'fa'}}});}
  function isAdmin(){try{var raw=w.getLocalStorage('login');return JSON.parse(raw||'null')?.role==='Admin';}catch(e){return false;}}
  function saveExcel(rows){if(!w.StudioPaymentsExcelV3)throw Error('کتابخانه خروجی Excel بارگذاری نشده است');var headings=['ردیف','نوع تراکنش','وضعیت','عنوان مشتری','مبلغ (دریافت مثبت، عودت منفی)','روش پرداخت','شماره پیگیری','صندوق/بانک','تاریخ و ساعت تراکنش','ثبت‌کننده','تاریخ و ساعت ثبت','توضیحات'];var mapped=rows.map(function(r,i){return [i+1,kinds[r.kind]?kinds[r.kind].label:'—',stateLabel(r)||'فعال',text(r.family),String(priceNumber(r.signedAmount==null?r.price:r.signedAmount)),text(r.payType),text(r.trackingCode),text(r.fundAndBank),text(r.dateTime),text(r.createdBy),text(r.creationTime),r.desc||''];});w.StudioPaymentsExcelV3.save([headings].concat(mapped),'Payments-'+new Date().toISOString().slice(0,10)+'.xlsx');}
  function endExport(){state.exporting=false;var b=el('paidsV3ExportBtn');if(b){b.disabled=false;b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 16v4h14v-4"/></svg> خروجی اکسل';}}
  function exportPayments(mode){if(!isAdmin()||state.exporting)return;show('paidsV3ExportMenu',false);el('paidsV3ExportBtn').setAttribute('aria-expanded','false');if(mode==='page'){if(!state.rows.length){alert('پرداختی برای خروجی وجود ندارد');return;}try{saveExcel(state.rows);}catch(e){alert(e.message);}return;}
    if(!state.total){alert('پرداختی برای خروجی وجود ندارد');return;}var MAX=20000,BATCH=100;if(state.total>MAX){alert('تعداد نتایج بیشتر از حد ایمن خروجی مرورگر است. فیلتر را محدودتر کنید.');return;}
    state.exporting=true;el('paidsV3ExportBtn').disabled=true;el('paidsV3ExportBtn').textContent='در حال دریافت...';var expected=state.total,full=[],i=0,f=Object.assign({},state.filters||readFilters());function next(){requestPage(f,i,BATCH,function(r){full.push.apply(full,r.items);if(full.length>=expected){try{saveExcel(full.slice(0,expected));}catch(e){alert(e.message);}finally{endExport();}return;}
      if(!r.items.length||i>=Math.ceil(expected/BATCH)+1){endExport();alert('همه اطلاعات دریافت نشدند؛ فایل ناقص ایجاد نشد.');return;}i++;next();},function(msg){endExport();alert(msg+'؛ فایل ناقص ایجاد نشد.');});}next();}
  function wire(){
    $('#filterBtn').on('click',applyFilters);$('#filterInput').on('keydown',function(e){if(e.key==='Enter'){e.preventDefault();applyFilters();}});
    $('#filter_PaymentKind').on('change',applyFilters);
    $('#prevPageBtn').on('click',function(){if(pageIndex>0){pageIndex--;loadTableDataPaids();}});
    $('#nextPageBtn').on('click',function(){if((pageIndex+1)*pageSize<state.total){pageIndex++;loadTableDataPaids();}});
    $('#s_pageSize').on('change',function(){pageIndex=0;loadTableDataPaids();});
    $('#paidsV3ExpandFilters').on('click',function(){var a=el('paidsV3Advanced'),opened=a.classList.toggle('f2-is-open');this.setAttribute('aria-expanded',String(opened));});
    $('#paidsV3ClearFilters').on('click',function(){$('#filterInput,#filter_From_Date,#filter_To_Date').val('');$('#filter_PaidType').val('');$('#filter_PaymentKind').val('All');var b=el('selector_familyRemoveButton');if(b)b.click();applyFilters();});
    $('#paidsV3ExportBtn').on('click',function(){var panel=el('paidsV3ExportMenu'),newValue=panel.hidden;show('paidsV3ExportMenu',newValue);this.setAttribute('aria-expanded',String(newValue));});
    $('#paidsV3ExportMenu [data-export]').on('click',function(){exportPayments(this.getAttribute('data-export'));});
    $(document).on('click',function(e){var box=el('paidsV3ExportWrap');if(box&&!box.contains(e.target)){show('paidsV3ExportMenu',false);el('paidsV3ExportBtn').setAttribute('aria-expanded','false');}});
  }
    $(function () {
        if (!el('studioPaidsV3')) return;
        $('#s_pageSize').val('5'); setText('paidsV3Currency', typeof w.getCurrency === 'function' ? w.getCurrency() : ''); setText('lblPrice', 'مبلغ' + (cur() ? ' (' + cur() + ')' : '')); ['paidsV3CurReceived', 'paidsV3CurRefunded', 'paidsV3CurNet'].forEach(function (id) { setText(id, cur()); }); wire(); fillInfo(); dates('filter_From_Date'); dates('filter_To_Date'); show('paidsV3ExportWrap', isAdmin()); state.filters = readFilters(); chips(); loadTableDataPaids();
    });
  w.loadTableDataPaids=loadTableDataPaids;w.PaidDelete=PaidDelete;w.fillPayTypes=fillPayTypes;w.fillInfo=fillInfo;
})(window,window.jQuery);
