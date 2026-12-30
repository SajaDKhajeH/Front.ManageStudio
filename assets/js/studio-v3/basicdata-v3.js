/* Atelier / BasicData V3 : presentation-only enhancements; original API and event handlers unchanged. */
(function(window,document){
  'use strict';
  var timer=null;
  window.bdv3QueueSearch=function(){
    if(timer)window.clearTimeout(timer);
    timer=window.setTimeout(function(){if(typeof window.refreshData==='function')window.refreshData();},350);
  };
  var info={
    '65':['سالن‌ها','برای هر سالن، رنگ، لوکیشن، نوع پروژه پیش‌فرض و کلید تنظیم شیفت‌ها قابل دسترسی است.'],
    '80':['نوع پروژه','عملیات هر نوع پروژه شامل چک‌لیست، قوانین اختصاصی و پیامک‌های مرتبط است.'],
    '120':['مراحل عکس','برای هر مرحله می‌توانید چک‌لیست، رنگ و تنظیمات تأیید مشتری را مشخص کنید. با دکمه پاکت، پیامک خودکار مشتری برای آن مرحله تنظیم می‌شود؛ مرحله اول پیامک ندارد.'],
    '130':['مراحل فیلم','برای هر مرحله می‌توانید چک‌لیست، رنگ و تنظیمات تأیید مشتری را مشخص کنید. با دکمه پاکت، پیامک خودکار مشتری برای آن مرحله تنظیم می‌شود؛ مرحله اول پیامک ندارد.'],
    '140':['مراحل آلبوم','تنظیمات مراحل آلبوم، رنگ، چک‌لیست و تأیید مشتری از همین قسمت در دسترس است. با دکمه پاکت، پیامک خودکار مشتری برای آن مرحله تنظیم می‌شود؛ مرحله اول پیامک ندارد.'],
    '1002':['قالب‌های پیامک','این قالب‌ها سیستمی هستند؛ فقط از ویرایش ردیف‌ها استفاده کنید.'],
    '1003':['وضعیت پروژه','رنگ، اولویت، مرحله وابسته و توضیحات هر وضعیت را مشخص کنید.'],
    '2001':['گروه تگ','برای گروه تگ رنگ و نوع استفاده (مشتری یا پروژه) مشخص می‌شود.'],
    '2002':['تگ‌ها','تگ‌ها به گروه تگ وابسته‌اند؛ برای فیلتر کردن می‌توانید گروه را انتخاب کنید.'],
    '50':['نوع هزینه','این نوع، اولویت نمایش ندارد.']
  };
  var esc=function(value){return String(value == null?'':value).replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];});};
  window.bdv3EscapeText=esc;
  window.bdv3SafeColor=function(value){var v=String(value||'');return /^#[0-9a-fA-F]{3,8}$/.test(v)?v:'#8290a5';};
  var icons={
    'ویرایش':'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4Z"/>',
    'حذف':'<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/>',
    'چک لیست':'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m7 9 1.5 1.5L11 8M13 9h4M7 15h10"/>',
    'قوانین':'<path d="M6 3h10l3 3v15H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M16 3v4h4M8 12h8M8 16h7"/>',
    'پیام‌های اختصاصی این نوع پروژه':'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    'تایم':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    'ارسال پیامک به مشتری':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>'
  };
  function paintButtons(container){
    if(!container)return;
    container.querySelectorAll('.btnDataTable').forEach(function(btn){
      var title=btn.getAttribute('title')||'';
      var key=Object.keys(icons).find(function(k){return title===k || title.indexOf(k)===0;});
      if(!key)return;
      btn.setAttribute('aria-label',title);
      btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[key]+'</svg>';
    });
  }
  function updateUI(){
    var modalType=document.getElementById('d_Typeid');if(modalType)modalType.addEventListener('change',updateModalContext);
    var kind=document.getElementById('filter_typeId');var search=document.getElementById('filterInput');
    var chosen=kind?kind.value:'';
    var title=kind&&kind.selectedIndex>=0?kind.options[kind.selectedIndex].text:'';
    var desc=info[chosen]?info[chosen][1]:'برای این نوع، افزودن و ویرایش اطلاعات از فرم مخصوص همان نوع انجام می‌شود.';
    var hint=document.getElementById('bdv3-type-hint-text');if(hint)hint.textContent=title+' — '+desc;
    var add=document.getElementById('bdv3AddButton');if(add){
      var isTemplate=chosen==='1002';add.disabled=isTemplate;
      add.title=isTemplate?'قالب‌های پیامک فقط از ردیف مربوط ویرایش می‌شوند.':'';
      // Disabled buttons still carry data-bs-*; Bootstrap won't activate them when disabled.
    }
    var total=document.getElementById('countAllTable');var label=document.getElementById('bdv3-count-visual');if(label&&total)label.textContent=total.textContent||'۰';
    var tbody=document.getElementById('dt_BasicData');if(!tbody)return;
    paintButtons(tbody);
    var rows=Array.prototype.slice.call(tbody.querySelectorAll('tr'));
    var empty=document.getElementById('bdv3-empty');if(empty)empty.hidden=rows.length>0;
    var mobile=document.getElementById('bdv3-mobile-list');if(!mobile)return;
    mobile.replaceChildren();
    rows.forEach(function(tr){
      var cells=tr.querySelectorAll('td');if(cells.length<4)return;
      var card=document.createElement('article');card.className='bdv3-mobile-card';
      var hdr=document.createElement('div');hdr.className='bdv3-mobile-card-header';
      var name=document.createElement('strong');name.className='bdv3-mobile-card-title';name.textContent=cells[0].textContent.trim();
      hdr.appendChild(name);
      var metadata=document.createElement('div');metadata.className='bdv3-mobile-details';
      var order=document.createElement('span');order.textContent='اولویت: '+(cells[1].textContent.trim()||'—');
      var status=document.createElement('span');status.textContent=cells[2].textContent.trim()||'—';
      metadata.appendChild(order);metadata.appendChild(status);
      var actionBox=document.createElement('div');actionBox.className='bdv3-mobile-card-actions';
      var original=cells[3].querySelector('.action-buttons');
      if(original){
        var actions=original.cloneNode(true);
        // Inline onclicks and Bootstrap delegated modal handling remain the same as table buttons.
        actionBox.appendChild(actions);
      }
      card.appendChild(hdr);card.appendChild(metadata);card.appendChild(actionBox);mobile.appendChild(card);
    });
  }
  function updateModalContext(){
    var modalType=document.getElementById('d_Typeid');var typeId=modalType&&modalType.value;
    if(!typeId && typeof window.currentTypeId!=='undefined') typeId=String(window.currentTypeId);
    var m=document.getElementById('bdv3-modal-context');
    if(m){var title=modalType&&modalType.selectedIndex>=0?modalType.options[modalType.selectedIndex].text:'اطلاعات پایه';m.textContent=(info[typeId]?info[typeId][0]:title)+' — '+(info[typeId]?info[typeId][1]:'فیلدهای مربوط به نوع اطلاعات را تکمیل کنید.');}
  }
  function onceInit(){
    var tbody=document.getElementById('dt_BasicData');if(!tbody)return;
    var modalType=document.getElementById('d_Typeid');if(modalType)modalType.addEventListener('change',updateModalContext);
    var kind=document.getElementById('filter_typeId');
    if(kind)kind.addEventListener('change',function(){window.setTimeout(updateUI,20);});
    var size=document.getElementById('s_pageSize');if(size)size.addEventListener('change',function(){window.setTimeout(updateUI,25);});
    var count=document.getElementById('countAllTable');if(count){new MutationObserver(updateUI).observe(count,{childList:true,characterData:true,subtree:true});}
    // Only direct row changes are observed; changing SVG button internals never retriggers the observer.
    new MutationObserver(updateUI).observe(tbody,{childList:true});
    updateUI();updateModalContext();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',onceInit);
  else onceInit();
})(window,document);
