/*
 * «تبدیل مبلغ‌های ثبت‌شده» of one studio (NewTenant.aspx, edit): saving the form changes only the unit; this window converts the
 * recorded amounts to the chosen unit. It first lists what was recorded in the old unit. The server decides whether it can run,
 * runs it once per change and all of it or nothing.
 */
(function(){'use strict';
const C=window.CRM,$=C.$;
const modal=$('moneyModal');
if(!modal)return;
const name=toman=>toman?'تومان':'ریال';
let tenantId=0,toToman=false,seq=0,busy=false,opener=null,onDone=null;

function status(message,type){const el=$('moneyStatus');el.textContent=message||'';el.className='crm-alert'+(type?' crm-alert--'+type:'');el.hidden=!message}
function row(item,plan){
  const line=document.createElement('div');line.className='crm-summary-row';
  const title=document.createElement('span');title.textContent=item.title;
  const count=document.createElement('b');count.textContent=C.number(item.count)+' مورد: '+name(plan.fromToman)+' ← '+name(plan.toToman);
  line.append(title,count);return line;
}
function fill(plan){
  const from=name(plan.fromToman),to=name(plan.toToman),items=plan.items||[];
  $('moneyRows').replaceChildren(...items.map(x=>row(x,plan)));
  $('moneyList').hidden=!items.length;
  C.text('moneyIntro',plan.refusal?`این موارد به ${from} یا بعد از تغییر واحد ثبت شده‌اند و دست نمی‌خورند:`:`این موارد قبلاً به ${from} ثبت شده‌اند و با تبدیل، ${to} می‌شوند؛ یعنی هر مبلغ ${plan.toToman?'بر ۱۰ تقسیم':'در ۱۰ ضرب'} می‌شود (${plan.toToman?'۱۰٬۰۰۰ ریال ← ۱٬۰۰۰ تومان':'۱٬۰۰۰ تومان ← ۱۰٬۰۰۰ ریال'}).`);
  const runnable=!plan.refusal&&(items.length>0||plan.unitChangesToo);
  $('moneyNotes').hidden=!runnable;$('moneyRun').hidden=!runnable;$('moneyRun').disabled=false;
  C.text('moneyUnitNote',plan.unitChangesToo?`واحد پول آتلیه هم همین حالا از ${from} به ${to} تغییر می‌کند.`:`واحد پول آتلیه از قبل ${to} است و عوض نمی‌شود.`);
  $('moneyRun').textContent='تبدیل به '+to;
  if(plan.refusal)status(plan.refusal+(plan.items?.length||plan.unitChangesToo?'':` برای تبدیل به ${from}، اول در فرم «${from}» را انتخاب کنید و دوباره این دکمه را بزنید.`),'warn');
  else if(plan.warning)status(plan.warning,'warn');
  else if(!items.length)status('هنوز هیچ مبلغی در این آتلیه ثبت نشده است.');
  else status('');
}
async function load(){
  const own=++seq;
  $('moneyList').hidden=$('moneyNotes').hidden=$('moneyRun').hidden=true;status('در حال شمردن مبلغ‌های ثبت‌شده…');
  try{
    const res=await C.api('GET','/Tenant/GetMoneyConversion?tenantId='+encodeURIComponent(tenantId)+'&isToman='+toToman);
    if(own===seq)fill(res.data);
  }catch(err){if(own===seq)status(err.message,'error')}
}
function open(id,studio,toman,done){
  if(busy)return;
  tenantId=id;toToman=toman;onDone=done;opener=document.activeElement;
  C.text('moneyTenantName',studio||'—');
  modal.hidden=false;$('closeMoneyModal').focus();load();
}
function close(){if(busy)return;seq++;modal.hidden=true;opener?.focus()}

$('moneyRun').addEventListener('click',async()=>{
  if(busy)return;
  const button=$('moneyRun');
  busy=true;button.disabled=true;button.textContent='در حال تبدیل…';status('در حال تبدیل مبلغ‌ها؛ این پنجره را نبندید.');
  try{
    const res=await C.api('POST','/Tenant/ConvertMoney',{tenantId,isToman:toToman});
    const count=(res.data.items||[]).reduce((sum,x)=>sum+x.count,0);
    $('moneyList').hidden=$('moneyNotes').hidden=button.hidden=true;
    status(`انجام شد: ${C.number(count)} مورد به ${name(toToman)} تبدیل شد. پرسنل با ورود دوباره، مبلغ‌های تازه را می‌بینند.`,'success');
    if(onDone)onDone(toToman);
  }catch(err){button.disabled=false;button.textContent='تبدیل به '+name(toToman);status(err.message,'error')}
  finally{busy=false}
});
$('closeMoneyModal').addEventListener('click',close);
$('moneyCancel').addEventListener('click',close);
modal.addEventListener('click',e=>{if(e.target===modal)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)close()});
window.TenantMoney={open};
})();
