/* Read-only loyalty entry points for existing studio pages.
   NO change to customer selector, invoice calculation, payment modal, APIs or client IDs.
   Backend permission and real balance integration is intentionally NOT implemented here. */
(function(w,d){'use strict';const cfg=w.StudioLoyaltyConfig||{};if(cfg.showExistingPageLinks!==true)return;
const known={
  appointment:{id:'appointmentModal',label:'مشاهده باشگاه مشتری'},
  invoice:{id:'kt_modal_add_factor',label:'بررسی آفر مشتری'},
  payment:{id:'m_SetPaidPrice',label:'اعتبار و امتیاز مشتری'}
};
function getFamilyId(kind){
 let selector=kind==='invoice'?'#btn_SetFactor':kind==='payment'?'#m_SetPaidPrice':'#factorFamilyForTurnDisplay';
 let el=d.querySelector(selector);
 return el?(el.getAttribute('familyId')||el.getAttribute('data-id')||''):'';
}
function attach(box,kind){if(!box||box.querySelector('.lc-bridge'))return;
 let host=box.querySelector('.modal-header')||box;
 const holder=d.createElement('div');holder.className='lc-bridge';
 holder.innerHTML='<a href="LoyaltyMembers.aspx" aria-label="بازکردن باشگاه مشتریان"><span class="st-i st-i-gift" aria-hidden="true"></span> '+known[kind].label+'</a><span>موجودی اعتبار و امتیاز در پرونده باشگاه دیده می‌شود (استفاده از اعتبار در فاکتور هنوز فعال نیست).</span>';
 host.insertAdjacentElement('afterend',holder);
 const link=holder.querySelector('a');link.addEventListener('click',function(e){const familyId=getFamilyId(kind);if(familyId){e.preventDefault();w.location.href='LoyaltyMembers.aspx?familyId='+encodeURIComponent(familyId)}});
}
function setup(){const f=w.StudioLoyaltyFeature;const enabled=!!(f&&f.isEnabled());d.querySelectorAll('.lc-bridge').forEach(x=>{x.hidden=!enabled;});if(!enabled)return;Object.keys(known).forEach(kind=>attach(d.getElementById(known[kind].id),kind))}
d.addEventListener('studio:loyalty-feature-changed',setup);if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})(window,document);
