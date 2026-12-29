(function(){'use strict';
const C=window.CRM,$=C.$;
const overlay=$('featureModal');
if(!overlay)return;
let tenant=null,seq=0,saving=false;

function status(message,type){const el=$('featureStatus');el.textContent=message||'';el.className='crm-alert'+(type?' crm-alert--'+type:'');el.hidden=!message}
function element(tag,className,value){const el=document.createElement(tag);if(className)el.className=className;if(value!==undefined)el.textContent=value;return el}
function empty(message){$('featureRows').replaceChildren(element('div','crm-empty',message))}

function row(feature){
  const item=element('div','crm-quick-item');
  const text=element('div','');text.style.flex='1 1 260px';
  text.append(element('b','',feature.title),element('small','',feature.description));
  const state=element('span','');
  const button=element('button','');button.type='button';
  function paint(){
    state.textContent=feature.enabled?'فعال':'غیرفعال';
    state.className='crm-pill '+(feature.enabled?'crm-pill--green':'crm-pill--grey');
    button.textContent=feature.enabled?'غیرفعال کردن':'فعال کردن';
    button.className='crm-button crm-button--sm '+(feature.enabled?'crm-button--danger':'crm-button--primary');
  }
  button.addEventListener('click',()=>toggle(feature,button,paint));
  paint();
  item.append(text,state,button);
  if(feature.key==='photo-upload'){
    const place=element('button','crm-button crm-button--sm crm-button--outline','فضای عکس');place.type='button';
    place.addEventListener('click',()=>window.TenantStorage.open(tenant.id));
    item.append(place);
  }
  return item;
}

async function toggle(feature,button,paint){
  if(saving)return;
  const enabled=!feature.enabled;
  if(!enabled&&!window.confirm('«'+feature.title+'» برای این مشتری غیرفعال شود؟'+(feature.key==='survey'?'\nنظرسنجی خاموش می‌شود و پیامک‌های در انتظار ارسال لغو می‌شوند.':'')))return;
  const current=seq;
  saving=true;button.disabled=true;status('در حال ذخیره…');
  try{
    await C.api('POST','/Tenant/SetFeature',{tenantId:tenant.id,key:feature.key,enabled});
    feature.enabled=enabled;
    if(current===seq){
      paint();status('«'+feature.title+'» '+(enabled?'فعال':'غیرفعال')+' شد.','success');
      if(enabled&&feature.key==='photo-upload')window.TenantStorage.open(tenant.id); // uploading needs the studio's host too
    }
  }catch(err){
    if(current===seq)status(err.message,'error');
  }finally{saving=false;button.disabled=false}
}

async function open(customer){
  if(!customer||saving)return;
  const current=++seq;
  tenant=customer;status('');window.TenantStorage.close();
  C.text('featureTenantName',customer.businessName||customer.fullName||'—');
  empty('در حال دریافت امکانات…');
  overlay.hidden=false;document.body.style.overflow='hidden';
  try{
    const res=await C.api('GET','/Tenant/GetFeatures?tenantId='+encodeURIComponent(customer.id));
    if(current!==seq)return;
    const features=Array.isArray(res?.data)?res.data:[];
    if(features.length)$('featureRows').replaceChildren(...features.map(row));
    else empty('امکانی تعریف نشده است.');
  }catch(err){
    if(current!==seq)return;
    empty('دریافت امکانات ناموفق بود.');status(err.message,'error');
  }
}
function close(){if(saving||overlay.hidden||!window.TenantStorage.close())return;seq++;overlay.hidden=true;document.body.style.overflow=''}

$('closeFeatureModal').addEventListener('click',close);
overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
window.TenantFeatures={open};
})();
