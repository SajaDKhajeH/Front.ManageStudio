(function(){'use strict';
const C=window.CRM,$=C.$;
const overlay=$('staffModal');
if(!overlay)return;
const form=$('staffPasswordForm'),password=$('staffPassword'),confirmation=$('staffPasswordConfirm'),show=$('staffPasswordShow'),save=$('staffPasswordSave');
// No look-alike characters (0/O, 1/l/I), so the password is easy to read out to the person.
const ALPHABET='abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let tenant=null,selected=null,seq=0,saving=false,twoFactor=false;

function status(message,type){const el=$('staffStatus');el.textContent=message||'';el.className='crm-alert'+(type?' crm-alert--'+type:'');el.hidden=!message}
function element(tag,className,value){const el=document.createElement(tag);if(className)el.className=className;if(value!==undefined)el.textContent=value;return el}
function cell(label,child){const td=document.createElement('td');td.dataset.label=label;td.append(child);return td}
function emptyRow(message){const tr=document.createElement('tr'),td=element('td','crm-empty',message);td.colSpan=5;tr.append(td);$('staffRows').replaceChildren(tr)}
function fullName(user){return ((user.firstName||'')+' '+(user.lastName||'')).trim()||'—'}
function ltr(value){const el=element('span','',value||'—');el.dir='ltr';return el}

function render(users){
  if(!users.length){emptyRow('برای این مجموعه پرسنلی ثبت نشده است.');return}
  $('staffRows').replaceChildren(...users.map(user=>{
    const tr=document.createElement('tr');
    const name=element('div','');name.append(element('b','',fullName(user)));
    if(!user.active)name.append(' ',element('span','crm-pill crm-pill--grey','غیرفعال'));
    const button=element('button','crm-button crm-button--soft crm-button--sm','تغییر رمز');
    button.type='button';
    if(user.userName){button.addEventListener('click',()=>{if(!saving)select(user)})}
    else{button.disabled=true;button.title='بدون نام کاربری'}
    const actions=element('div','');actions.append(button);
    if(twoFactor&&user.userName){
      // For a studio whose Admin lost the phone and has no backup code.
      const reset=element('button','crm-button crm-button--soft crm-button--sm','بازنشانی ورود دومرحله‌ای');
      reset.type='button';
      reset.addEventListener('click',()=>resetTwoFactor(user,reset));
      actions.append(' ',reset);
    }
    tr.append(cell('نام',name),cell('نام کاربری',ltr(user.userName)),cell('موبایل',ltr(user.mobile)),cell('سمت',element('span','',(user.roles||[]).join('، ')||'—')),cell('عملیات',actions));
    return tr;
  }));
}

async function resetTwoFactor(user,button){
  if(saving||!confirm('ورود دومرحله‌ای «'+fullName(user)+'» غیرفعال و این شخص از همهٔ دستگاه‌ها خارج می‌شود. هویت درخواست‌کننده را بررسی کرده‌اید؟'))return;
  const current=seq;
  button.disabled=true;status('در حال انجام…');
  try{
    const res=await C.api('POST','/Tenant/ResetUserTwoFactor',{tenantId:tenant.id,userId:user.id});
    if(current===seq)status(res?.message||'انجام شد.','success');
  }catch(err){
    if(current===seq)status(err.message,'error');
  }finally{button.disabled=false}
}
function select(user){
  selected=user;form.reset();setVisible(false);form.hidden=false;status('');
  C.text('staffSelected','رمز جدید برای '+fullName(user)+' (نام کاربری: '+user.userName+')');
  password.focus();
}
function clearSelection(){selected=null;form.reset();setVisible(false);form.hidden=true}
function setVisible(visible){show.checked=visible;password.type=confirmation.type=visible?'text':'password'}
function generate(){
  const random=crypto.getRandomValues(new Uint32Array(10));
  password.value=confirmation.value=Array.from(random,n=>ALPHABET[n%ALPHABET.length]).join('');
  setVisible(true);
}

async function open(row){
  if(!row||saving)return;
  const current=++seq;
  tenant=row;clearSelection();status('');
  C.text('staffTenantName',row.businessName||row.fullName||'—');
  emptyRow('در حال دریافت فهرست پرسنل…');
  overlay.hidden=false;document.body.style.overflow='hidden';
  try{
    // Silent: an API without two-factor shows no reset button.
    twoFactor=await C.api('GET','/Session/Options').then(o=>!!o?.twoFactor,()=>false);
    const res=await C.api('GET','/Tenant/GetUsers?tenantId='+encodeURIComponent(row.id));
    if(current===seq)render(Array.isArray(res?.data)?res.data:[]);
  }catch(err){
    if(current!==seq)return;
    emptyRow('دریافت فهرست پرسنل ناموفق بود.');status(err.message,'error');
  }
}
function close(){if(saving||overlay.hidden)return;seq++;clearSelection();overlay.hidden=true;document.body.style.overflow=''}

form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(!selected||saving)return;
  // Sent exactly as typed: the login page does not convert digits or trim either.
  const value=password.value;
  if(value.trim()===''||value.length<8){status('رمز عبور باید حداقل ۸ نویسه باشد.','error');return}
  if(value!==confirmation.value){status('رمز عبور و تکرار آن یکسان نیستند.','error');return}
  const current=seq,user=selected;
  saving=true;save.disabled=true;status('در حال ذخیره…');
  try{
    await C.api('POST','/Tenant/SetUserPassword',{tenantId:tenant.id,userId:user.id,password:value});
    // The form keeps the value until it is closed, so a generated password can still be copied.
    if(current===seq)status('رمز عبور «'+fullName(user)+'» تغییر کرد.','success');
  }catch(err){
    if(current===seq)status(err.message,'error');
  }finally{saving=false;save.disabled=false}
});
show.addEventListener('change',()=>setVisible(show.checked));
$('staffPasswordGenerate').addEventListener('click',generate);
$('staffPasswordCancel').addEventListener('click',()=>{if(saving)return;clearSelection();status('')});
$('closeStaffModal').addEventListener('click',close);
overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
window.TenantStaff={open};
})();
