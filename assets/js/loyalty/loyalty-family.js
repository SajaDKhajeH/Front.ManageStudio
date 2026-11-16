/* Shared family modal referrer selector — deliberately additive, no interception of Family Save.
   DEMO shows sample families. Production requires /Loyalty/EligibleReferrers + backend Family payload.
   Read selected ID via StudioLoyaltyFamilyReferral.getSelectedReferrerId() after real Save callback. */
(function(w,d){'use strict';if(w.StudioLoyaltyFamilyReferral)return;
 var chosen=0, root, input, results, help;
 var samples=[{id:101,title:'خانواده رضایی',mobile:'0912***001'},{id:102,title:'خانواده احمدی',mobile:'0912***002'},
 {id:103,title:'خانواده محمدی',mobile:'0912***003'},{id:104,title:'خانواده نوری',mobile:'0912***004'},
 {id:105,title:'خانواده کریمی',mobile:'0912***005'},{id:106,title:'خانواده موسوی',mobile:'0912***006'}];
 function feature(){return w.StudioLoyaltyFeature;}
 function isOn(){return !!(feature()&&feature().isEnabled());}
 function text(s){return String(s||'').replace(/[&<>"']/g,function(x){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x];});}
 function clear(){chosen=0;if(d.getElementById('lcFamilyReferrerId'))d.getElementById('lcFamilyReferrerId').value='';if(input)input.value='';if(results)results.textContent='';
 var b=d.getElementById('lcFamilyReferrerClear');if(b)b.hidden=true;}
 function showStatus(message){if(help)help.textContent=message;}
 function render(matches){results.innerHTML='';if(!matches.length){showStatus('خانواده ثبت‌شده‌ای با این عبارت پیدا نشد.');return;}
 matches.forEach(function(item){var b=d.createElement('button');b.type='button';b.className='lc-referrer-choice';
 b.textContent=item.title+' · '+item.mobile;b.addEventListener('click',function(){chosen=item.id;d.getElementById('lcFamilyReferrerId').value=String(chosen);input.value=item.title;
 results.textContent='';d.getElementById('lcFamilyReferrerClear').hidden=false;
 showStatus('معرف انتخاب شد'+(feature().demo?'؛ فقط برای بررسی ظاهر است و با ذخیره مشتری در دیتابیس ثبت نمی‌شود.':'؛ ثبت نهایی باید توسط API خانواده انجام شود.'));});results.appendChild(b);});
 showStatus('از فهرست زیر یک خانواده ثبت‌شده را انتخاب کنید.');}
 function search(){if(!isOn())return;var q=(input.value||'').trim();chosen=0;d.getElementById('lcFamilyReferrerId').value='';
 if(q.length<2){results.textContent='';showStatus('حداقل دو کاراکتر وارد کنید.');return;}
 if(feature().demo){render(samples.filter(function(x){return (x.title+' '+x.mobile).includes(q)}));return;}
 // Not a request to the legacy family API. New API contract must first be implemented.
 results.textContent='';showStatus('جست‌وجوی معرف نیازمند اتصال API جدید /Loyalty/EligibleReferrers است.');}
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
