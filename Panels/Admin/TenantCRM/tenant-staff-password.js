(function(){'use strict';
const C=window.CRM,$=C.$;
const overlay=$('staffModal');
if(!overlay)return;
const form=$('staffPasswordForm'),password=$('staffPassword'),confirmation=$('staffPasswordConfirm'),show=$('staffPasswordShow'),save=$('staffPasswordSave');
// No look-alike characters (0/O, 1/l/I), so the password is easy to read out to the person.
const ALPHABET='abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let mode='password',tenant=null,selected=null,seq=0,saving=false,twoFactor=false,impersonation=false;
const supportForm=$('supportForm'),reason=$('supportReason'),roleSelect=$('supportRole'),allowWrite=$('supportWrite');
let supportUser=null;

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
    const canEnter=impersonation&&user.userName&&user.active&&(user.userRoles||[]).length;
    const passButton=element('button','crm-button crm-button--sm','تغییر رمز');
    passButton.type='button';
    if(user.userName){passButton.addEventListener('click',()=>{if(!saving)select(user)})}
    else{passButton.disabled=true;passButton.title='بدون نام کاربری'}
    const enter=element('button','crm-button crm-button--sm','ورود به‌جای کاربر');
    enter.type='button';
    enter.addEventListener('click',()=>{if(!saving)selectSupport(user)});
    // The action the admin came for is the filled button and comes first.
    const supportFirst=mode==='support'&&canEnter;
    passButton.className+=supportFirst?' crm-button--outline':' crm-button--primary';
    enter.className+=supportFirst?' crm-button--primary':' crm-button--outline';
    const buttons=supportFirst?[enter,passButton]:canEnter?[passButton,enter]:[passButton];
    if(twoFactor&&user.userName){
      // For a studio whose Admin lost the phone and has no backup code.
      const reset=element('button','crm-button crm-button--outline crm-button--sm','بازنشانی ورود دومرحله‌ای');
      reset.type='button';
      reset.addEventListener('click',()=>resetTwoFactor(user,reset));
      buttons.push(reset);
    }
    const actions=element('div','crm-cell-actions');actions.append(...buttons);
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
function clearSupport(){supportUser=null;supportForm.reset();supportForm.hidden=true}
function selectSupport(user){
  clearSelection();supportUser=user;supportForm.hidden=false;status('');
  C.text('supportSelected','ورود به‌جای '+fullName(user)+' (نام کاربری: '+user.userName+')');
  roleSelect.replaceChildren(...user.userRoles.map(role=>new Option(role.title,role.userRoleId)));
  $('supportRoleField').hidden=user.userRoles.length<2;
  reason.focus();
}
// The link works once and for a few minutes; each click asks for a new one.
async function startSupport(copy){
  if(!supportUser||saving)return;
  if(reason.value.trim()===''){status('دلیل ورود را بنویسید.','error');reason.focus();return}
  if(allowWrite.checked&&!confirm('تغییراتی که انجام دهید روی دادهٔ واقعی مشتری و به نام این کاربر ثبت می‌شود و ممکن است برای مشتریان او پیامک برود. ادامه می‌دهید؟'))return;
  // Opened inside the click, or the popup blocker stops it.
  const tab=copy?null:window.open('about:blank','_blank');
  const current=seq,user=supportUser;
  saving=true;$('supportOpen').disabled=$('supportCopy').disabled=true;status('در حال ساخت لینک…');
  try{
    const res=await C.api('POST','/Tenant/StartImpersonation',{tenantId:tenant.id,userId:user.id,userRoleId:Number(roleSelect.value),reason:reason.value.trim(),allowWrite:allowWrite.checked});
    if(!res?.success)throw Error(res?.message||'ساخت لینک انجام نشد.');
    const url=res.data.url;
    if(!/^https:\/\//.test(url))throw Error('نشانی دریافتی معتبر نیست.');
    if(copy){
      try{await navigator.clipboard.writeText(url);status('لینک کپی شد. آن را تا چند دقیقهٔ دیگر در یک پنجرهٔ خصوصی باز کنید.','success')}
      catch{prompt('لینک را کپی کنید:',url);status('')}
    }else if(tab){tab.opener=null;tab.location.replace(url);status('پنل در تب جدید باز شد.','success')}
    else status('مرورگر تب جدید را مسدود کرد. از «کپی لینک» استفاده کنید.','error');
  }catch(err){
    tab?.close();
    if(current===seq)status(err.message,'error');
  }finally{saving=false;$('supportOpen').disabled=$('supportCopy').disabled=false}
}
function select(user){
  clearSupport();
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

async function open(row,openMode){
  if(!row||saving)return;
  mode=openMode==='support'?'support':'password';
  const current=++seq;
  tenant=row;clearSelection();clearSupport();status('');
  C.text('staffTenantName',row.businessName||row.fullName||'—');
  C.text('staffEyebrow',mode==='support'?'ورود به پنل مشتری':'رمز پرسنل');
  C.text('staffHint',mode==='support'?'کاربری را که می‌خواهید جای او وارد شوید انتخاب کنید. هر ورود با دلیل و نام شما ثبت می‌شود.':'برای تغییر رمز، یکی از پرسنل را انتخاب کنید.');
  emptyRow('در حال دریافت فهرست پرسنل…');
  overlay.hidden=false;document.body.style.overflow='hidden';
  try{
    // Silent: an API without two-factor shows no reset button.
    const options=await C.api('GET','/Session/Options').catch(()=>null);
    twoFactor=!!options?.twoFactor;impersonation=!!options?.impersonation;
    const res=await C.api('GET','/Tenant/GetUsers?tenantId='+encodeURIComponent(row.id));
    if(current===seq)render(Array.isArray(res?.data)?res.data:[]);
  }catch(err){
    if(current!==seq)return;
    emptyRow('دریافت فهرست پرسنل ناموفق بود.');status(err.message,'error');
  }
}
function close(){if(saving||overlay.hidden)return;seq++;clearSelection();clearSupport();overlay.hidden=true;document.body.style.overflow=''}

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
supportForm.addEventListener('submit',e=>{e.preventDefault();startSupport(false)});
$('supportCopy').addEventListener('click',()=>startSupport(true));
$('supportCancel').addEventListener('click',()=>{if(saving)return;clearSupport();status('')});
show.addEventListener('change',()=>setVisible(show.checked));
$('staffPasswordGenerate').addEventListener('click',generate);
$('staffPasswordCancel').addEventListener('click',()=>{if(saving)return;clearSelection();status('')});
$('closeStaffModal').addEventListener('click',close);
overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
window.TenantStaff={open};
})();
