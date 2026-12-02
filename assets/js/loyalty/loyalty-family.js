/* Shared family modal referrer selector — deliberately additive, no interception of Family Save.
   Searches GET /Loyalty/EligibleReferrers; the chosen id is read by MasPage.Master saveFamily via
   StudioLoyaltyFamilyReferral.getSelectedReferrerId() and sent as `referredByFamilyId` on create only.
   The API validates the referrer and that the club is enabled; all text below is set with textContent. */
(function(w,d){'use strict';if(w.StudioLoyaltyFamilyReferral)return;
 var chosen=0, root, input, results, help, timer=null, seq=0;
 var MIN=2, DELAY=300;
 function feature(){return w.StudioLoyaltyFeature;}
 function isOn(){return !!(feature()&&feature().isEnabled());}
 function clear(){seq++;chosen=0;var id=d.getElementById('lcFamilyReferrerId');if(id)id.value='';if(input)input.value='';if(results)results.textContent='';
  var b=d.getElementById('lcFamilyReferrerClear');if(b)b.hidden=true;}
 function showStatus(message){if(help)help.textContent=message;}
 function choose(item){chosen=item.id;d.getElementById('lcFamilyReferrerId').value=String(chosen);input.value=item.title;
  results.textContent='';d.getElementById('lcFamilyReferrerClear').hidden=false;
  showStatus('معرف انتخاب شد؛ با ذخیره مشتری ثبت می‌شود.');}
 function render(matches){results.textContent='';
  if(!matches.length){showStatus('خانواده ثبت‌شده‌ای با این عبارت پیدا نشد.');return;}
  matches.forEach(function(item){var b=d.createElement('button');b.type='button';b.className='lc-referrer-choice';
   b.textContent=item.title+(item.mobile?' · '+item.mobile:'');b.addEventListener('click',function(){choose(item);});results.appendChild(b);});
  showStatus('از فهرست زیر یک خانواده ثبت‌شده را انتخاب کنید.');}
 function search(){if(!isOn())return;var q=(input.value||'').trim();chosen=0;d.getElementById('lcFamilyReferrerId').value='';
  clearTimeout(timer);var mine=++seq;
  if(q.length<MIN){results.textContent='';showStatus('حداقل دو کاراکتر وارد کنید.');return;}
  timer=setTimeout(function(){
   if(typeof w.ajaxGet!=='function')return;
   w.ajaxGet('/Loyalty/EligibleReferrers?q='+encodeURIComponent(q),function(res){
     if(mine!==seq)return;
     if(res&&res.success&&Array.isArray(res.data))render(res.data);
     else{results.textContent='';showStatus((res&&res.message)||'جست‌وجوی معرف انجام نشد.');}
   },function(){if(mine!==seq)return;results.textContent='';showStatus('جست‌وجوی معرف انجام نشد.');}).catch(function(){});
  },DELAY);}
 function isEditMode(){var h=d.getElementById('sfFamilyModalTitle');return !!(h && /ویرایش/.test(h.textContent||''));}
 function applyVisibility(){if(!root)return;root.hidden=(!isOn()||isEditMode());if(root.hidden)clear();}
 function init(){root=d.getElementById('lcFamilyReferrerSection');input=d.getElementById('lcFamilyReferrerSearch');results=d.getElementById('lcFamilyReferrerResults');help=d.getElementById('lcFamilyReferrerHelp');
  if(!root||!input||!results)return;applyVisibility();input.addEventListener('input',search);
  d.getElementById('lcFamilyReferrerClear').addEventListener('click',clear);
  var modal=d.getElementById('modal_addedit_family');if(modal){modal.addEventListener('show.bs.modal',function(){clear();applyVisibility();});
   modal.addEventListener('shown.bs.modal',applyVisibility);}
  d.addEventListener('studio:loyalty-feature-changed',applyVisibility);
 }
 if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
 w.StudioLoyaltyFamilyReferral={getSelectedReferrerId:function(){return chosen||null;},clear:clear};
})(window,document);
