/*
 * «فضای عکس» of one studio, under its features (ManageTenants.aspx): the studio's own FTP host, its space and the size of one photo.
 * The server tests the host before it saves. It never sends the password back, so an empty field means «no change».
 */
(function(){'use strict';
const C=window.CRM,$=C.$;
const form=$('storageForm');
if(!form)return;
let tenantId=null,seq=0,saving=false,current=null;

function status(message,type){const el=$('storageStatus');el.textContent=message||'';el.className='crm-alert'+(type?' crm-alert--'+type:'');el.hidden=!message;if(message)el.scrollIntoView({block:'nearest'})}
function size(bytes){const mb=(Number(bytes)||0)/1048576;return mb>=1024?C.number(Math.round(mb/102.4)/10)+' گیگابایت':C.number(mb>=10?Math.round(mb):Math.round(mb*10)/10)+' مگابایت'}
function whole(id){const text=C.cleanDigits($(id).value).trim();return /^\d+$/.test(text)?Number(text):0}
function decimal(id){const text=C.cleanDigits($(id).value).trim().replace(/[٫,،]/g,'.');return /^\d+(\.\d+)?$/.test(text)?Number(text):0}

function fill(data){
  current=data;
  $('storageHost').value=data.host||'';
  $('storagePort').value=data.port||21;
  $('storageUser').value=data.userName||'';
  $('storagePassword').value='';
  $('storagePassword').placeholder=data.configured?'ثبت شده؛ فقط برای تغییر بنویسید':'';
  $('storageFolder').value=data.folder||'';
  $('storageTls').checked=data.configured?data.useTls:true;
  $('storageQuota').value=data.configured?Math.round(data.quotaMb/102.4)/10:5;
  $('storagePhoto').value=data.configured?data.maxPhotoKb:1024;
  $('storageMoved').checked=false;
  $('storageMovedRow').hidden=!(data.photoCount>0);
  C.text('storageUsage',data.photoCount>0?C.number(data.photoCount)+' عکس، '+size(data.usedBytes)+' مصرف شده':data.configured?'هنوز عکسی آپلود نشده است.':'هاست این آتلیه هنوز ثبت نشده است؛ تا آن زمان آپلود عکس بسته می‌ماند.');
}

async function open(id){
  if(saving)return;
  const own=++seq;tenantId=id;
  form.hidden=true;status('در حال دریافت مشخصات فضای عکس…');
  try{
    const res=await C.api('GET','/Tenant/GetStorage?tenantId='+encodeURIComponent(id));
    if(own!==seq)return;
    fill(res.data||{});form.hidden=false;status('');
    form.scrollIntoView({block:'nearest'});$('storageHost').focus({preventScroll:true});
  }catch(err){if(own===seq)status(err.message,'error')}
}
function close(){if(saving)return false;seq++;form.hidden=true;$('storagePassword').value='';status('');return true}

form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(saving)return;
  const body={
    tenantId,host:$('storageHost').value.trim(),port:whole('storagePort'),userName:$('storageUser').value.trim(),password:$('storagePassword').value,
    folder:$('storageFolder').value.trim(),useTls:$('storageTls').checked,
    quotaMb:Math.round(decimal('storageQuota')*1024),maxPhotoKb:whole('storagePhoto'),moved:$('storageMoved').checked
  };
  if(!body.useTls&&(current?.useTls!==false)&&!window.confirm('بدون اتصال امن، رمز هاست و عکس‌ها رمزنگاری‌نشده فرستاده می‌شوند. ادامه می‌دهید؟'))return;
  const own=seq,button=$('storageSave');
  saving=true;button.disabled=true;button.textContent='در حال آزمایش اتصال…';status('در حال آزمایش اتصال به هاست…');
  try{
    await C.api('POST','/Tenant/SaveStorage',body);
    const res=await C.api('GET','/Tenant/GetStorage?tenantId='+encodeURIComponent(tenantId));
    if(own===seq){fill(res.data||{});status('ذخیره شد. آپلود، خواندن و حذف روی این هاست آزمایش شده است.','success')}
  }catch(err){if(own===seq)status(err.message,'error')}
  finally{saving=false;button.disabled=false;button.textContent='آزمایش اتصال و ذخیره'}
});
$('storageCancel').addEventListener('click',close);
window.TenantStorage={open,close,isBusy:()=>saving};
})();
