/* help-targets: loy-new-campaign loy-reload loy-new-adjust */
/* Atelier Studio Loyalty Club pages (Dashboard / Members / Campaigns / Transactions / Settings / Guide).
   Every number comes from the Studio API (/Loyalty/*); the browser keeps no balances and makes no decisions.
   Role-based buttons are UX only: the API enforces Admin vs Secretary and the tenant's club on/off switch.
   All API text is escaped; handlers are delegated (data-action), nothing is put inside inline event attributes. */
(function(window,document){'use strict';
const root=document.getElementById('lc-app');if(!root)return;
const PAGE=root.getAttribute('data-page')||'dashboard';
const URLS={dashboard:'LoyaltyDashboard.aspx',members:'LoyaltyMembers.aspx',campaigns:'LoyaltyCampaigns.aspx',transactions:'LoyaltyTransactions.aspx',settings:'LoyaltySettings.aspx',guide:'LoyaltyGuide.aspx'};
const LABELS={dashboard:'داشبورد باشگاه',members:'اعضای باشگاه',campaigns:'کمپین‌ها و آفرها',transactions:'تراکنش‌ها و گزارش‌ها',settings:'تنظیمات باشگاه',guide:'راهنمای آموزشی'};
const icon=n=>`<span class="st-i st-i-${n}" aria-hidden="true"></span>`;
const ICONS={dashboard:icon('pie'),members:icon('users'),campaigns:icon('tag'),transactions:icon('receipt'),settings:icon('gear'),guide:icon('book'),credit:icon('wallet'),coupon:icon('percent'),points:icon('star')};
const SUBTITLES={dashboard:'آمار معرفی‌ها، پاداش‌ها و عملکرد باشگاه',campaigns:'ساخت و مدیریت قوانین تخفیف، اعتبار و امتیاز',members:'پرونده وفاداری و پاداش‌های هر خانواده',settings:'قوانین باشگاه و پیامک‌ها',transactions:'تاریخچه کامل عملیات باشگاه',guide:'آموزش'};
/* the family's name; a link to its file for the manager and the secretary */
const customer=(id,name)=>window.MahyaCustomerProfileLink?window.MahyaCustomerProfileLink.markup(id,name):esc(name);
const PAGE_SIZE=20,SEARCH_DELAY=300;

const esc=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=n=>new Intl.NumberFormat('fa-IR').format(Number(n)||0);
const unit=()=>{try{return typeof window.getCurrency==='function'?window.getCurrency():''}catch(e){return ''}};
const currency=n=>{const u=unit();return nf(n)+(u?' '+u:'')};
const pill=(s,t)=>`<span class="lc-pill lc-pill-${s}">${esc(t)}</span>`;
const isAdmin=()=>{try{const raw=typeof window.getLocalStorage==='function'?window.getLocalStorage('login'):localStorage.getItem('login');const i=JSON.parse(raw||'{}');return !!i&&i.role==='Admin'}catch(e){return false}};

const statusMap={pending:['amber','در انتظار'],eligible:['blue','واجد شرایط'],rewarded:['green','پاداش صادر شده'],rejected:['red','رد شده'],reversed:['red','برگشت خورده']};
const typeLabel={credit:'اعتبار',points:'امتیاز',coupon:'کوپن'};
const actionLabel={award:'صدور',issue:'ایجاد',redeem:'مصرف',adjust:'اصلاح مدیریتی',reverse:'برگشت',expire:'انقضا'};
const EVENTS=['referral_settled','third_project','returning','birthday','manual'];
const eventLabel=e=>({referral_settled:'اولین پروژه تسویه‌شده مشتری معرفی‌شده',third_project:'تکمیل سومین پروژه',returning:'بازگشت مشتری غیرفعال',birthday:'مناسبت و تولد',manual:'اختصاص دستی'})[e]||e;
const targetLabel=t=>t==='both'?'هر دو طرف':t==='referrer'?'معرف':'مشتری';
const amountText=x=>x.type==='credit'?currency(x.value):x.type==='coupon'?nf(x.value)+'٪':nf(x.value)+' امتیاز';

/* ---------- state ---------- */
const S={seq:0,refSeq:0,page:1,refPage:1,search:'',filter:'all',campaigns:[],settings:null,busy:false};
let modal=null,wizardStep=1,draft={},notifyTimer=null,searchTimer=null,adj={member:null,results:{},seq:0};

/* ---------- API ---------- */
function api(method,route,body){
 if(typeof window.ajaxAuthCall!=='function')return Promise.reject({apiMessage:'ارتباط با سرور در دسترس نیست.'});
 return window.ajaxAuthCall(method,route,body===undefined?null:body).then(res=>{
  if(res&&res.success===false){const e=new Error(res.message||'عملیات انجام نشد.');e.apiMessage=res.message||'عملیات انجام نشد.';throw e}
  return res;
 });
}
/* 400/401/403 are already surfaced by the shared ajaxAuthCall helper (per-field toasts, logout, access warning). */
function errText(e){
 if(e&&e.apiMessage)return e.apiMessage;
 if(e&&(e.status===400||e.status===401||e.status===403))return null;
 return (typeof window.getApiErrorMessage==='function'&&window.getApiErrorMessage(e))||'ارتباط با سرور برقرار نشد.';
}
const qs=o=>{const p=new URLSearchParams();Object.keys(o).forEach(k=>{if(o[k]!==''&&o[k]!=null)p.set(k,o[k])});const s=p.toString();return s?'?'+s:''};
const get=(route,params)=>api('GET','/Loyalty/'+route+qs(params||{})).then(r=>r.data);
const fail=e=>{const m=errText(e);if(m)notice(m)};

/* ---------- shell & helpers ---------- */
function notice(msg){const old=root.querySelector('.lc-toast');if(old)old.remove();const n=document.createElement('div');n.className='lc-toast';n.setAttribute('role','status');n.textContent=msg;root.appendChild(n);clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>n.remove(),4200)}
function button(label,action,cls=''){return `<button type="button" class="lc-btn ${cls}" data-action="${esc(action)}" data-help-target="loy-${esc(action)}">${label}</button>`}
function links(){return Object.keys(LABELS).map(p=>`<a href="${URLS[p]}" ${p===PAGE?'aria-current="page"':''}><span class="lc-icon">${ICONS[p]}</span>${LABELS[p]}</a>`).join('')}
function shell(body){root.innerHTML=`<div class="lc-wrap"><header class="lc-top"><div class="st-header-title"><span class="st-header-icon" aria-hidden="true">${ICONS[PAGE]||icon('gift')}</span><div><span class="lc-kicker">باشگاه مشتریان / ${LABELS[PAGE]||'باشگاه مشتریان'}</span><h1>${LABELS[PAGE]||'باشگاه مشتریان'}</h1><p class="lc-subtitle">${SUBTITLES[PAGE]||''}</p></div></div><div class="lc-top-actions">${PAGE==='dashboard'&&isAdmin()?button(icon('plus')+' کمپین جدید','new-campaign','lc-btn-primary'):''}<a class="lc-btn" href="LoyaltyGuide.aspx">${icon('help')} راهنما</a></div></header><nav class="lc-nav" aria-label="صفحات باشگاه" data-help-target="loy-nav">${links()}</nav><div id="lc-main">${body}</div></div><div id="lc-overlay"></div>`}
const loadingBox=()=>'<div class="lc-empty"><span class="lc-icon">'+icon('clock')+'</span><p>در حال دریافت اطلاعات...</p></div>';
const errorBox=(msg,action)=>`<div class="lc-empty"><span class="lc-icon">!</span><p>${esc(msg)}</p>${button('تلاش دوباره',action||'reload','lc-btn-sm')}</div>`;
function pager(total,page,size,prev,next){const pages=Math.max(1,Math.ceil(total/size));if(pages<=1)return '';return `<div class="lc-pager">${button('قبلی',prev,'lc-btn-sm')}<span class="lc-muted lc-small">صفحه ${nf(page)} از ${nf(pages)}</span>${button('بعدی',next,'lc-btn-sm')}</div>`}
function mobileRecord(id,title,status,fields,actions){return `<div class="lc-mobile-row"><div class="lc-mobile-row-top"><strong>${customer(id,title)}</strong>${status}</div><div class="lc-mobile-fields">${fields.map(f=>`<div><small>${esc(f[0])}</small><strong>${esc(f[1])}</strong></div>`).join('')}</div><div class="lc-actions">${actions}</div></div>`}
const setBusy=(btn,on)=>{S.busy=on;if(btn)btn.disabled=on};

/* ---------- Dashboard ---------- */
function renderDashboard(){
 shell(loadingBox());const seq=++S.seq;
 get('Dashboard').then(d=>{if(seq!==S.seq)return;
  const stats=[{title:'اعضای باشگاه',value:nf(d.memberCount),sub:'خانواده‌های ثبت‌شده',icon:ICONS.members},{title:'معرفی‌های موفق',value:nf(d.successfulReferrals),sub:'پس از تأیید شرایط',icon:icon('user-plus')},{title:'اعتبار قابل مصرف',value:currency(d.totalCredit),sub:'جمع موجودی اعضا',icon:ICONS.credit},{title:'جوایز صادرشده',value:nf(d.awardsIssued),sub:'اعتبار، امتیاز و کوپن',icon:icon('gift')}];
  const max=Math.max(1,...d.campaigns.map(c=>c.used));
  root.querySelector('#lc-main').innerHTML=`<section class="lc-grid lc-metrics">${stats.map(a=>`<article class="lc-card lc-metric"><div class="lc-metric-head"><span>${a.title}</span><span class="lc-icon">${a.icon}</span></div><div class="lc-metric-value">${esc(a.value)}</div><div class="lc-metric-foot">${a.sub}</div></article>`).join('')}</section>
  <section class="lc-grid lc-cols"><div class="lc-card lc-card-pad"><div class="lc-section-header"><h2>کمپین‌های باشگاه</h2><a class="lc-btn lc-btn-sm" href="LoyaltyCampaigns.aspx">همه کمپین‌ها</a></div>${d.campaigns.length?`<div class="lc-bars">${d.campaigns.map(c=>`<div><div class="lc-bar-label"><span>${esc(c.title)}</span><strong>${nf(c.used)} استفاده</strong></div><div class="lc-bar"><span style="width:${Math.round(c.used*100/max)}%"></span></div></div>`).join('')}</div>`:'<div class="lc-empty">هنوز کمپینی تعریف نشده است.</div>'}<div class="lc-divider"></div><div class="lc-kpi-note">جایزه معرفی فقط پس از تکمیل و تسویه پروژه واجد شرایط صادر می‌شود.</div></div>
  <div class="lc-card lc-card-pad"><div class="lc-section-header"><h2>آخرین فعالیت‌ها</h2><a class="lc-btn lc-btn-sm" href="LoyaltyTransactions.aspx">جزئیات</a></div>${d.recentActivity.length?`<div class="lc-list">${d.recentActivity.map(x=>`<div class="lc-list-row"><span class="lc-icon">${ICONS[x.type]||icon('gift')}</span><div class="lc-list-body"><strong>${customer(x.familyId,x.familyTitle||'مشتری')}</strong><small>${esc(x.note)}</small></div>${pill(x.action==='redeem'?'amber':'green',amountText(x))}</div>`).join('')}</div>`:'<div class="lc-empty">فعالیتی ثبت نشده است.</div>'}</div></section>
  <section style="margin-top:12px" class="lc-card lc-card-pad"><div class="lc-section-header"><h2>مسیرهای اصلی باشگاه</h2><span class="lc-muted lc-small">میانبر عملیات رایج</span></div><div class="lc-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))"><a class="lc-btn" href="LoyaltyMembers.aspx">${icon('users')} پرونده خانواده</a><a class="lc-btn" href="LoyaltyTransactions.aspx?tab=referrals">♧ گزارش معرفی‌ها</a><a class="lc-btn" href="LoyaltyCampaigns.aspx">${icon('tag')} آفر جدید</a><a class="lc-btn" href="LoyaltySettings.aspx">⚙ تنظیمات</a></div></section>`;
 }).catch(e=>{if(seq!==S.seq)return;root.querySelector('#lc-main').innerHTML=errorBox(errText(e)||'دریافت اطلاعات انجام نشد.');});
}

/* ---------- Members ---------- */
function renderMembers(){
 shell(`<section class="lc-card lc-card-pad"><div class="lc-section-header"><h2>فهرست اعضای باشگاه</h2><span class="lc-pill lc-pill-blue" id="lc-count"></span></div><div class="lc-tools"><input class="lc-search" id="lc-search" data-help-target="loy-search" aria-label="جست‌وجوی اعضا" placeholder="عنوان خانواده، کد معرف یا موبایل" value="${esc(S.search)}"><select id="lc-filter" data-help-target="loy-filter" aria-label="وضعیت" style="max-width:165px"><option value="all">همه اعضا</option><option value="active">فعال</option><option value="inactive">غیرفعال</option></select></div><div id="lc-list" aria-live="polite"></div></section>`);
 root.querySelector('#lc-filter').value=S.filter;loadMembers();
}
function loadMembers(){
 const box=root.querySelector('#lc-list');if(!box)return;const seq=++S.seq;box.innerHTML=loadingBox();
 get('Members',{search:S.search.trim(),status:S.filter,pageIndex:S.page,pageSize:PAGE_SIZE}).then(d=>{if(seq!==S.seq)return;
  const items=d.items||[];const cnt=root.querySelector('#lc-count');if(cnt)cnt.textContent=nf(d.totalCount)+' خانواده';
  if(!items.length){box.innerHTML='<div class="lc-empty">مشتری مطابق جست‌وجوی شما پیدا نشد.</div>';return}
  const st=m=>pill(m.active?'green':'red',m.active?'فعال':'غیرفعال');
  box.innerHTML=`<div class="lc-table-wrap lc-desktop-only"><table><thead><tr><th>خانواده</th><th>کد معرف</th><th>اعتبار</th><th>امتیاز</th><th>کوپن</th><th>معرفی</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>${items.map(m=>`<tr><td class="lc-table-title">${customer(m.id,m.title)}</td><td dir="ltr">${esc(m.code)}</td><td>${currency(m.credit)}</td><td>${nf(m.points)}</td><td>${nf(m.couponCount)}</td><td>${nf(m.referrals)}</td><td>${st(m)}</td><td>${button('جزئیات','member-'+m.id,'lc-btn-soft lc-btn-sm')}</td></tr>`).join('')}</tbody></table></div><div class="lc-rows lc-mobile-only">${items.map(m=>mobileRecord(m.id,m.title,st(m),[['کد معرف',m.code],['اعتبار',currency(m.credit)],['امتیاز',nf(m.points)],['معرفی‌های موفق',nf(m.referrals)]],button('مشاهده پرونده','member-'+m.id,'lc-btn-soft lc-btn-sm'))).join('')}</div>${pager(d.totalCount,S.page,PAGE_SIZE,'members-prev','members-next')}`;
  box.dataset.total=d.totalCount;
 }).catch(e=>{if(seq!==S.seq)return;box.innerHTML=errorBox(errText(e)||'دریافت اعضا انجام نشد.','members-reload')});
}
function memberModal(m){
 const tx=m.transactions||[];
 return `<div class="lc-modal-head"><div><h2>پرونده باشگاه — ${customer(m.id,m.title)}</h2><span class="lc-muted lc-small">کد معرف: ${esc(m.code)} • تلفن: ${esc(m.mobile||'—')}</span></div>${button('×','close','lc-btn-sm')}</div><div class="lc-modal-body"><div class="lc-grid lc-metrics" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="lc-card lc-card-pad"><span class="lc-muted">اعتبار قابل استفاده</span><div class="lc-big">${currency(m.credit)}</div></div><div class="lc-card lc-card-pad"><span class="lc-muted">امتیاز باشگاه</span><div class="lc-big">${nf(m.points)}</div></div></div><div class="lc-divider"></div><h3>معرف این خانواده</h3><p>${m.referrerTitle?customer(m.referrerId,m.referrerTitle):'<span class="lc-muted">بدون معرف ثبت‌شده</span>'}</p><div class="lc-divider"></div><h3>کوپن‌های فعال</h3><p>${(m.coupons||[]).length?m.coupons.map(x=>pill('blue',x)).join(' '):'<span class="lc-muted">کوپن فعالی وجود ندارد.</span>'}</p><div class="lc-divider"></div><h3>تراکنش‌های اخیر</h3><div class="lc-list" style="margin-top:11px">${tx.length?tx.map(x=>`<div class="lc-list-row"><div class="lc-list-body"><strong>${esc(x.note)}</strong><small>${esc(x.date)}</small></div>${pill('blue',amountText(x))}</div>`).join(''):'<p class="lc-muted">تراکنشی وجود ندارد.</p>'}</div></div><div class="lc-modal-actions">${button('بستن','close')}${isAdmin()?button('اصلاح موجودی','adjust-member-'+m.id,'lc-btn-soft'):''}<a class="lc-btn" href="Family.aspx">مشاهده مشتری</a></div>`;
}
function openMember(id){
 openModal('<div class="lc-modal-body">'+loadingBox()+'</div>');const mine=modal;
 get('Member',{familyId:id}).then(m=>{if(modal!==mine)return;adj.member={id:m.id,title:m.title,credit:m.credit,points:m.points};updateModal(memberModal(m))}).catch(e=>{if(modal!==mine)return;closeModal();fail(e)});
}

/* ---------- Campaigns ---------- */
function renderCampaigns(){
 shell(loadingBox());const seq=++S.seq;
 get('Campaigns').then(list=>{if(seq!==S.seq)return;S.campaigns=list||[];drawCampaigns();
  try{if(new URLSearchParams(location.search).get('new')==='1'&&isAdmin())newCampaign()}catch(e){}
 }).catch(e=>{if(seq!==S.seq)return;root.querySelector('#lc-main').innerHTML=errorBox(errText(e)||'دریافت کمپین‌ها انجام نشد.')});
}
function drawCampaigns(){
 const admin=isAdmin();
 root.querySelector('#lc-main').innerHTML=`<section class="lc-card lc-card-pad"><div class="lc-section-header"><h2>قوانین و کمپین‌ها</h2>${admin?button(icon('plus')+' کمپین جدید','new-campaign','lc-btn-primary'):''}</div>${S.campaigns.length?`<div class="lc-grid">${S.campaigns.map(c=>`<article class="lc-card lc-card-pad" style="box-shadow:none"><div class="lc-section-header"><div><h3>${esc(c.title)}</h3><span class="lc-muted lc-small">رویداد: ${esc(eventLabel(c.event))}</span></div>${pill(c.active?'green':'amber',c.active?'فعال':'غیرفعال')}</div><div class="lc-preview-list"><div><span class="lc-muted lc-small">اعتبار</span><strong style="display:block">${currency(c.rewardCredit)}</strong></div><div><span class="lc-muted lc-small">امتیاز</span><strong style="display:block">${nf(c.rewardPoints)} امتیاز</strong></div><div><span class="lc-muted lc-small">کد تخفیف</span><strong style="display:block">${nf(c.rewardCoupon)} درصد</strong></div><div><span class="lc-muted lc-small">تعداد استفاده</span><strong style="display:block">${nf(c.used)}</strong></div></div><div class="lc-divider"></div><div class="lc-actions">${button('مشاهده جزئیات','campaign-'+c.id,'lc-btn-soft lc-btn-sm')}${admin?button(c.active?'غیرفعال‌کردن':'فعال‌کردن','toggle-campaign-'+c.id,'lc-btn-sm'):''}</div></article>`).join('')}</div>`:'<div class="lc-empty">هنوز کمپینی تعریف نشده است.</div>'}<div class="lc-note">کمپین‌ها می‌توانند هم‌زمان اعتبار، امتیاز و کوپن درصدی صادر کنند. محاسبه سقف و مجوز مصرف در سرور انجام می‌شود.</div></section>`;
}
function campaignDetails(c){return `<div class="lc-modal-head"><h2>${esc(c.title)}</h2>${button('×','close','lc-btn-sm')}</div><div class="lc-modal-body"><div class="lc-preview-list"><div class="lc-preview-reward"><strong>اعتبار</strong><div class="lc-big">${currency(c.rewardCredit)}</div></div><div class="lc-preview-reward"><strong>امتیاز</strong><div class="lc-big">${nf(c.rewardPoints)}</div></div><div class="lc-preview-reward"><strong>تخفیف</strong><div class="lc-big">${nf(c.rewardCoupon)}٪</div></div><div class="lc-preview-reward"><strong>حداقل مبلغ پروژه</strong><div class="lc-big" style="font-size:21px">${currency(c.minAmount)}</div></div></div><div class="lc-note">رویداد: ${esc(eventLabel(c.event))} • گیرنده: ${targetLabel(c.target)} • انقضا: ${nf(c.expiry)} روز • بودجه: ${currency(c.budget)}</div></div><div class="lc-modal-actions">${button('بستن','close')}</div>`}
function newCampaign(){draft={title:'',event:'referral_settled',target:'both',rewardCredit:200000,rewardPoints:20,rewardCoupon:5,expiry:90,minAmount:1000000,budget:10000000};wizardStep=1;openModal(campaignWizard())}
function campaignWizard(){
 const steps=['تعریف کمپین','گیرندگان','نوع جایزه','محدودیت‌ها','بازبینی'];let body='';
 if(wizardStep===1)body=`<div class="lc-form-grid"><div class="lc-field lc-span-all"><label>عنوان کمپین</label><input id="lc-c-title" maxlength="200" value="${esc(draft.title)}" placeholder="مثلاً جایزه معرفی موفق"></div><div class="lc-field lc-span-all"><label>رویداد فعال‌کننده</label><select id="lc-c-event">${EVENTS.map(e=>`<option value="${e}" ${draft.event===e?'selected':''}>${eventLabel(e)}</option>`).join('')}</select></div></div>`;
 if(wizardStep===2)body=`<div class="lc-field"><label>پاداش برای چه کسی صادر شود؟</label><select id="lc-c-target"><option value="both" ${draft.target==='both'?'selected':''}>معرف و معرفی‌شده</option><option value="referrer" ${draft.target==='referrer'?'selected':''}>فقط معرف</option><option value="customer" ${draft.target==='customer'?'selected':''}>فقط مشتری</option></select></div>`;
 if(wizardStep===3)body=`<div class="lc-form-grid"><div class="lc-field"><label>اعتبار هدیه</label><input id="lc-c-credit" type="number" min="0" step="1" value="${esc(draft.rewardCredit)}"></div><div class="lc-field"><label>امتیاز وفاداری</label><input id="lc-c-points" type="number" min="0" step="1" value="${esc(draft.rewardPoints)}"></div><div class="lc-field"><label>کوپن تخفیف (%)</label><input id="lc-c-coupon" type="number" min="0" max="100" step="1" value="${esc(draft.rewardCoupon)}"></div></div><div class="lc-note">می‌توان هر سه را هم‌زمان تعریف کرد. صفر یعنی آن نوع جایزه صادر نشود.</div>`;
 if(wizardStep===4)body=`<div class="lc-form-grid"><div class="lc-field"><label>اعتبار جایزه (روز)</label><input id="lc-c-expiry" type="number" min="1" max="3650" value="${esc(draft.expiry)}"></div><div class="lc-field"><label>حداقل مبلغ پروژه</label><input id="lc-c-min" type="number" min="0" value="${esc(draft.minAmount)}"></div><div class="lc-field"><label>سقف بودجه کمپین</label><input id="lc-c-budget" type="number" min="0" value="${esc(draft.budget)}"></div></div>`;
 if(wizardStep===5)body=`<div class="lc-kpi-note"><h3>${esc(draft.title||'کمپین بدون عنوان')}</h3><p>رویداد: ${esc(eventLabel(draft.event))}</p><p>گیرنده: ${targetLabel(draft.target)}</p></div><div class="lc-preview-list" style="margin-top:12px"><div class="lc-preview-reward"><strong>◈ اعتبار</strong><p>${currency(draft.rewardCredit)}</p></div><div class="lc-preview-reward"><strong>${icon('star')} امتیاز</strong><p>${nf(draft.rewardPoints)} امتیاز</p></div><div class="lc-preview-reward"><strong>% کد تخفیف</strong><p>${nf(draft.rewardCoupon)}٪</p></div></div><div class="lc-note">کمپین جدید غیرفعال ثبت می‌شود و پس از بازبینی می‌توانید آن را فعال کنید.</div>`;
 return `<div class="lc-modal-head"><h2>ساخت کمپین جدید</h2>${button('×','close','lc-btn-sm')}</div><div class="lc-modal-body"><div class="lc-steps">${steps.map((s,i)=>`<span class="lc-step ${i+1===wizardStep?'active':''}">${i+1}. ${s}</span>`).join('')}</div>${body}</div><div class="lc-modal-actions">${button(wizardStep===1?'انصراف':'مرحله قبل',wizardStep===1?'close':'wizard-back')}${button(wizardStep===5?'ثبت کمپین':'مرحله بعد',wizardStep===5?'wizard-save':'wizard-next','lc-btn-primary')}</div>`;
}
function captureDraft(){const bind={1:[['title','lc-c-title'],['event','lc-c-event']],2:[['target','lc-c-target']],3:[['rewardCredit','lc-c-credit'],['rewardPoints','lc-c-points'],['rewardCoupon','lc-c-coupon']],4:[['expiry','lc-c-expiry'],['minAmount','lc-c-min'],['budget','lc-c-budget']]};(bind[wizardStep]||[]).forEach(([k,id])=>{const el=root.querySelector('#'+id);if(!el)return;draft[k]=el.type==='number'?Number(el.value):el.value})}
function wizardNext(){
 captureDraft();
 if(wizardStep===1&&!String(draft.title).trim()){notice('عنوان کمپین را وارد کنید.');return}
 if(wizardStep===3&&(draft.rewardCredit<0||draft.rewardPoints<0||draft.rewardCoupon<0||draft.rewardCoupon>100||(!draft.rewardCredit&&!draft.rewardPoints&&!draft.rewardCoupon))){notice('حداقل یک جایزه معتبر مشخص کنید.');return}
 if(wizardStep===4&&(draft.expiry<1||draft.minAmount<0||draft.budget<0)){notice('محدودیت‌ها معتبر نیستند.');return}
 wizardStep=Math.min(5,wizardStep+1);updateModal(campaignWizard());
}
function saveCampaign(btn){
 if(S.busy)return;setBusy(btn,true);
 api('POST','/Loyalty/CreateCampaign',{title:String(draft.title).trim(),event:draft.event,target:draft.target,rewardCredit:draft.rewardCredit,rewardPoints:draft.rewardPoints,rewardCoupon:draft.rewardCoupon,expiry:draft.expiry,minAmount:draft.minAmount,budget:draft.budget})
 .then(res=>{setBusy(btn,false);closeModal();notice(res.message||'کمپین ثبت شد.');if(PAGE==='campaigns')renderCampaigns()})
 .catch(e=>{setBusy(btn,false);fail(e)});
}
function toggleCampaign(id,btn){
 const c=S.campaigns.find(x=>x.id===id);if(!c||S.busy)return;setBusy(btn,true);
 api('PUT','/Loyalty/SetCampaignActive',{id:id,active:!c.active})
 .then(res=>{setBusy(null,false);const i=S.campaigns.findIndex(x=>x.id===id);if(i>=0)S.campaigns[i]=res.data;drawCampaigns();notice(res.message||'وضعیت کمپین تغییر کرد.')})
 .catch(e=>{setBusy(btn,false);fail(e)});
}

/* ---------- Transactions & referrals ---------- */
function renderTransactions(){
 shell(`<section class="lc-card lc-card-pad"><div class="lc-section-header"><h2>دفتر رویدادها و تراکنش‌ها</h2>${isAdmin()?button(icon('plus')+' اصلاح موجودی','new-adjust','lc-btn-primary'):''}</div><div class="lc-tools"><input id="lc-search" data-help-target="loy-search" class="lc-search" aria-label="جست‌وجو" placeholder="نام خانواده یا توضیحات" value="${esc(S.search)}"><select id="lc-filter" data-help-target="loy-filter" aria-label="نوع" style="max-width:140px"><option value="all">همه انواع</option>${Object.keys(typeLabel).map(t=>`<option value="${t}">${typeLabel[t]}</option>`).join('')}</select></div><div id="lc-list" aria-live="polite"></div><div class="lc-note">دفتر تراکنش تغییرناپذیر است؛ حذف و ویرایش رکورد مالی ممنوع و اصلاحات با رویداد جبرانی ثبت می‌شوند.</div></section><section class="lc-card lc-card-pad" style="margin-top:12px" id="lc-referrals-report" data-help-target="loy-referrals-report"><div class="lc-section-header"><h2>گزارش معرفی مشتریان</h2><span class="lc-muted lc-small">ثبت معرف از فرم ثبت مشتری انجام می‌شود</span></div><div id="lc-referrals-list" aria-live="polite"></div></section>`);
 root.querySelector('#lc-filter').value=S.filter;loadTransactions();loadReferrals();
 try{if(new URLSearchParams(location.search).get('tab')==='referrals')setTimeout(()=>{const el=document.getElementById('lc-referrals-report');if(el)el.scrollIntoView({behavior:'smooth',block:'start'})},150)}catch(e){}
}
function loadTransactions(){
 const box=root.querySelector('#lc-list');if(!box)return;const seq=++S.seq;box.innerHTML=loadingBox();
 get('Transactions',{search:S.search.trim(),type:S.filter==='all'?'':S.filter,pageIndex:S.page,pageSize:PAGE_SIZE}).then(d=>{if(seq!==S.seq)return;
  const items=d.items||[];if(!items.length){box.innerHTML='<div class="lc-empty">تراکنشی یافت نشد.</div>';return}
  box.innerHTML=`<div class="lc-table-wrap lc-desktop-only"><table><thead><tr><th>خانواده</th><th>نوع</th><th>عملیات</th><th>مقدار</th><th>توضیحات</th><th>تاریخ</th></tr></thead><tbody>${items.map(x=>`<tr><td>${customer(x.familyId,x.familyTitle||'—')}</td><td>${esc(typeLabel[x.type]||x.type)}</td><td>${esc(actionLabel[x.action]||x.action)}</td><td>${esc(amountText(x))}</td><td>${esc(x.note)}</td><td>${esc(x.date)}</td></tr>`).join('')}</tbody></table></div><div class="lc-rows lc-mobile-only">${items.map(x=>mobileRecord(x.familyId,x.familyTitle||'—',pill('blue',typeLabel[x.type]||x.type),[['عملیات',actionLabel[x.action]||x.action],['مقدار',amountText(x)],['توضیحات',x.note],['تاریخ',x.date]],'')).join('')}</div>${pager(d.totalCount,S.page,PAGE_SIZE,'tx-prev','tx-next')}`;
 }).catch(e=>{if(seq!==S.seq)return;box.innerHTML=errorBox(errText(e)||'دریافت تراکنش‌ها انجام نشد.','tx-reload')});
}
function loadReferrals(){
 const box=root.querySelector('#lc-referrals-list');if(!box)return;const seq=++S.refSeq;box.innerHTML=loadingBox();
 get('Referrals',{pageIndex:S.refPage,pageSize:PAGE_SIZE}).then(d=>{if(seq!==S.refSeq)return;
  const items=d.items||[];if(!items.length){box.innerHTML='<div class="lc-empty">هنوز معرفی ثبت نشده است.</div>';return}
  const st=r=>pill(...(statusMap[r.status]||['blue',r.status]));
  box.innerHTML=`<div class="lc-table-wrap lc-desktop-only"><table><thead><tr><th>معرف</th><th>مشتری معرفی‌شده</th><th>وضعیت</th><th>تاریخ</th></tr></thead><tbody>${items.map(r=>`<tr><td>${customer(r.referrerId,r.referrerTitle||'—')}</td><td>${customer(r.referredId,r.referredTitle||'—')}</td><td>${st(r)}</td><td>${esc(r.date)}</td></tr>`).join('')}</tbody></table></div><div class="lc-rows lc-mobile-only">${items.map(r=>mobileRecord(r.referredId,r.referredTitle||'—',st(r),[['معرف',r.referrerTitle||'—'],['تاریخ',r.date]],'')).join('')}</div>${pager(d.totalCount,S.refPage,PAGE_SIZE,'ref-prev','ref-next')}`;
 }).catch(e=>{if(seq!==S.refSeq)return;box.innerHTML=errorBox(errText(e)||'دریافت گزارش معرفی‌ها انجام نشد.','ref-reload')});
}
function adjustModal(){
 const m=adj.member;
 return `<div class="lc-modal-head"><h2>اصلاح موجودی اعضا</h2>${button('×','close','lc-btn-sm')}</div><form id="lc-adjust-form"><div class="lc-modal-body"><div class="lc-form-grid"><div class="lc-field lc-span-all"><label>خانواده</label>${m?`<div class="lc-note">${esc(m.title)} — اعتبار: ${currency(m.credit)} • امتیاز: ${nf(m.points)} ${button('تغییر','adjust-change','lc-btn-sm')}</div>`:`<input id="lc-a-q" placeholder="جست‌وجوی خانواده (حداقل دو حرف)" autocomplete="off"><div id="lc-a-results" class="lc-list"></div>`}</div><div class="lc-field"><label>نوع</label><select id="lc-a-type"><option value="credit">اعتبار</option><option value="points">امتیاز</option></select></div><div class="lc-field"><label>مقدار (مثبت یا منفی)</label><input id="lc-a-value" type="number" required step="1" placeholder="مثلاً ۵۰۰۰۰"></div><div class="lc-field lc-span-all"><label>دلیل اصلاح (اجباری)</label><textarea id="lc-a-reason" required minlength="8" maxlength="500" placeholder="علت اصلاح را وارد کنید"></textarea></div></div></div><div class="lc-modal-actions">${button('انصراف','close')}<button type="submit" class="lc-btn lc-btn-primary" id="lc-a-submit">ثبت اصلاح</button></div></form>`;
}
function searchAdjustMembers(q){
 const box=root.querySelector('#lc-a-results');if(!box)return;const seq=++adj.seq;
 if(q.trim().length<2){box.innerHTML='';return}
 get('Members',{search:q.trim(),status:'all',pageIndex:1,pageSize:8}).then(d=>{if(seq!==adj.seq||!root.contains(box))return;
  adj.results={};(d.items||[]).forEach(m=>adj.results[m.id]=m);
  box.innerHTML=(d.items||[]).length?d.items.map(m=>`<button type="button" class="lc-btn lc-btn-soft" data-action="adjust-pick-${m.id}">${esc(m.title)} · ${esc(m.code)}</button>`).join(''):'<div class="lc-muted lc-small">خانواده‌ای پیدا نشد.</div>';
 }).catch(e=>{if(seq===adj.seq)fail(e)});
}
function submitAdjust(form){
 if(S.busy)return;const m=adj.member,type=form.querySelector('#lc-a-type').value,value=Number(form.querySelector('#lc-a-value').value),reason=form.querySelector('#lc-a-reason').value.trim();
 if(!m){notice('ابتدا خانواده را انتخاب کنید.');return}
 if(!Number.isFinite(value)||value===0||!Number.isInteger(value)||reason.length<8){notice('مقدار صحیح غیرصفر و دلیل حداقل ۸ حرف لازم است.');return}
 const btn=form.querySelector('#lc-a-submit');setBusy(btn,true);
 api('POST','/Loyalty/AdjustBalance',{familyId:m.id,type:type,value:value,reason:reason})
 .then(res=>{setBusy(btn,false);closeModal();notice(res.message||'اصلاح ثبت شد.');if(PAGE==='transactions'){S.page=1;loadTransactions()}else if(PAGE==='members')loadMembers()})
 .catch(e=>{setBusy(btn,false);fail(e)});
}

/* ---------- Settings ---------- */
function renderSettings(){
 shell(loadingBox());const seq=++S.seq;
 get('Settings').then(s=>{if(seq!==S.seq)return;S.settings=s;drawSettings()}).catch(e=>{if(seq!==S.seq)return;root.querySelector('#lc-main').innerHTML=errorBox(errText(e)||'دریافت تنظیمات انجام نشد.')});
}
function drawSettings(){
 const x=S.settings,admin=isAdmin(),dis=admin?'':'disabled';
 const toggles=[['credit','اعتبار','صدور و مصرف اعتبار'],['coupon','کوپن تخفیف','کوپن درصدی و مبلغی'],['points','امتیاز وفاداری','صدور و تبدیل امتیاز'],['stacking','امکان ترکیب تخفیف‌ها','فقط اگر قانون کمپین اجازه دهد'],['onlySettled','پاداش پس از تسویه کامل','پاداش پروژه پیش از تسویه صادر نشود'],['smsEnabled','ارسال پیامک باشگاه','صرفاً با رضایت معتبر مشتری']];
 root.querySelector('#lc-main').innerHTML=`<form id="lc-settings-form"><section class="lc-grid lc-cols"><div class="lc-card lc-card-pad"><div class="lc-section-header"><h2>قوانین و قابلیت‌ها</h2><a class="lc-btn lc-btn-sm" href="Settings.aspx#ssLoyaltyClub">فعال / غیرفعال‌کردن باشگاه در تنظیمات مجموعه</a></div>${toggles.map(t=>`<label class="lc-option"><span><strong>${t[1]}</strong><small class="lc-muted" style="display:block;margin-top:5px">${t[2]}</small></span><input class="lc-switch" type="checkbox" name="${t[0]}" ${x[t[0]]?'checked':''} ${dis}></label>`).join('')}</div><div class="lc-card lc-card-pad"><h2>قوانین عمومی</h2><div class="lc-form-grid" style="margin-top:15px"><div class="lc-field"><label>مدت اعتبار جایزه (روز)</label><input name="defaultExpiry" data-help-target="loy-expiry" type="number" min="1" max="3650" value="${esc(x.defaultExpiry)}" ${dis}></div><div class="lc-field"><label>حداقل مبلغ پروژه</label><input name="minAmount" type="number" min="0" value="${esc(x.minAmount)}" ${dis}></div><div class="lc-field"><label>به‌ازای چه مبلغی، یک امتیاز؟</label><input name="pointRatio" type="number" min="1" value="${esc(x.pointRatio)}" ${dis}></div><div class="lc-field"><label>ارزش تبدیل هر امتیاز</label><input name="pointValue" type="number" min="0" value="${esc(x.pointValue)}" ${dis}></div></div></div></section><section class="lc-card lc-card-pad" style="margin-top:12px"><h2>قالب‌های پیامک</h2><div class="lc-form-grid" style="margin-top:13px"><div class="lc-field lc-span-all"><label>پیامک صدور جایزه</label><textarea name="smsAward" data-help-target="loy-sms-award" maxlength="500" ${dis}>${esc(x.smsAward)}</textarea></div><div class="lc-field lc-span-all"><label>پیامک انقضای اعتبار</label><textarea name="smsExpire" maxlength="500" ${dis}>${esc(x.smsExpire)}</textarea></div><div class="lc-field lc-span-all"><label>پیام خوشامدگویی</label><textarea name="smsWelcome" maxlength="500" ${dis}>${esc(x.smsWelcome)}</textarea></div></div><p class="lc-muted lc-small">متغیرهای مجاز: {name}، {balance}، {code}، {date} — هر عبارت دیگری داخل آکولاد رد می‌شود.</p>${admin?'<div class="lc-actions"><button type="submit" class="lc-btn lc-btn-primary" id="lc-s-submit" data-help-target="loy-save-settings">ذخیره تنظیمات</button></div>':'<div class="lc-note">فقط مدیر می‌تواند تنظیمات باشگاه را تغییر دهد.</div>'}</section></form>`;
}
function submitSettings(form){
 if(S.busy)return;const fd=new FormData(form),num=k=>Number(fd.get(k));
 const body={settings:{credit:fd.has('credit'),coupon:fd.has('coupon'),points:fd.has('points'),stacking:fd.has('stacking'),onlySettled:fd.has('onlySettled'),smsEnabled:fd.has('smsEnabled'),defaultExpiry:num('defaultExpiry'),minAmount:num('minAmount'),pointRatio:num('pointRatio'),pointValue:num('pointValue'),smsAward:String(fd.get('smsAward')||''),smsExpire:String(fd.get('smsExpire')||''),smsWelcome:String(fd.get('smsWelcome')||'')}};
 const s=body.settings;
 if(!(s.defaultExpiry>=1)||!(s.pointRatio>=1)||!(s.minAmount>=0)||!(s.pointValue>=0)){notice('مقادیر عددی تنظیمات معتبر نیستند.');return}
 const btn=form.querySelector('#lc-s-submit');setBusy(btn,true);
 api('PUT','/Loyalty/Settings',body).then(res=>{setBusy(btn,false);S.settings=res.data;drawSettings();notice(res.message||'تنظیمات ذخیره شد.')}).catch(e=>{setBusy(btn,false);fail(e)});
}

/* ---------- Guide ---------- */
function renderGuidePage(){shell(`<section class="lc-card lc-card-pad"><h2>راهنمای آموزشی باشگاه</h2><p class="lc-muted">راهنمای کامل هر صفحه و سناریوی معرفی، صدور امتیاز و تخفیف در فایل مستقل راهنما نیز ارائه شده است.</p><a href="Guide/LoyaltyGuide.html" class="lc-btn lc-btn-primary" target="_blank" rel="noopener">بازکردن راهنمای کامل در صفحه جدید</a><div class="lc-divider"></div><div class="lc-faq"><details open><summary>از کجا معرف را ثبت کنیم؟</summary><p>معرف فقط هنگام ثبت مشتری جدید در فرم مشترک مشتری انتخاب می‌شود. وضعیت معرفی‌ها در گزارش‌ها قابل مشاهده است.</p></details><details><summary>چه موقع جایزه صادر می‌شود؟</summary><p>پس از تحقق شرط کمپین و تأیید تسویه پروژه در سرور.</p></details><details><summary>چطور اعتبار در فاکتور استفاده می‌شود؟</summary><p>استفاده از اعتبار در فاکتور در نسخه‌های بعدی اضافه می‌شود؛ فعلاً فایل‌های پرداخت و فاکتور تغییری نکرده‌اند.</p></details></div></section>`)}

/* ---------- modal ---------- */
function openModal(inner){closeModal();modal=document.createElement('div');modal.className='lc-modal-backdrop';modal.innerHTML=`<div class="lc-modal" role="dialog" aria-modal="true">${inner}</div>`;root.querySelector('#lc-overlay').appendChild(modal);modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});const f=modal.querySelector('input,select,button');if(f)f.focus()}
function updateModal(inner){if(modal)modal.querySelector('.lc-modal').innerHTML=inner}
function closeModal(){if(modal){modal.remove();modal=null}S.busy=false}

/* ---------- routing ---------- */
function render(){
 const feature=window.StudioLoyaltyFeature;
 if(feature&&!feature.isReady()){root.innerHTML='<div class="lc-wrap">'+loadingBox()+'</div>';return}
 if(feature&&!feature.isEnabled()){
  root.innerHTML='<div class="lc-wrap"><section class="lc-card lc-card-pad lc-empty"><h2>باشگاه مشتریان غیرفعال است</h2><p>برای فعال‌کردن آن به تنظیمات مجموعه ← باشگاه مشتریان بروید.</p><a class="lc-btn lc-btn-primary" href="Settings.aspx#ssLoyaltyClub">تنظیمات مجموعه</a></section></div>';return}
 if(PAGE==='dashboard')renderDashboard();else if(PAGE==='members'){renderMembers();try{const id=Number(new URLSearchParams(location.search).get('familyId'));if(id>0)openMember(id)}catch(e){}}
 else if(PAGE==='campaigns')renderCampaigns();else if(PAGE==='transactions')renderTransactions();else if(PAGE==='settings')renderSettings();else renderGuidePage();
}
function act(action,btn){
 if(action==='close'){closeModal();return}
 if(action==='reload'){render();return}
 if(action==='new-campaign'){if(PAGE==='dashboard')window.location.href=URLS.campaigns+'?new=1';else newCampaign();return}
 if(action==='new-adjust'){adj.member=null;adj.results={};openModal(adjustModal());return}
 if(action==='adjust-change'){adj.member=null;updateModal(adjustModal());return}
 if(action.startsWith('adjust-member-')){const m=adj.member;if(m&&m.id===Number(action.slice(14)))updateModal(adjustModal());return}
 if(action.startsWith('adjust-pick-')){const m=adj.results[Number(action.slice(12))];if(m){adj.member={id:m.id,title:m.title,credit:m.credit,points:m.points};updateModal(adjustModal())}return}
 if(action.startsWith('member-')){openMember(Number(action.slice(7)));return}
 if(action.startsWith('campaign-')){const c=S.campaigns.find(x=>x.id===Number(action.slice(9)));if(c)openModal(campaignDetails(c));return}
 if(action.startsWith('toggle-campaign-')){toggleCampaign(Number(action.slice(16)),btn);return}
 if(action==='wizard-next'){wizardNext();return}
 if(action==='wizard-back'){captureDraft();wizardStep=Math.max(1,wizardStep-1);updateModal(campaignWizard());return}
 if(action==='wizard-save'){saveCampaign(btn);return}
 if(action==='members-prev'){S.page=Math.max(1,S.page-1);loadMembers();return}
 if(action==='members-next'){S.page++;loadMembers();return}
 if(action==='members-reload'){loadMembers();return}
 if(action==='tx-prev'){S.page=Math.max(1,S.page-1);loadTransactions();return}
 if(action==='tx-next'){S.page++;loadTransactions();return}
 if(action==='tx-reload'){loadTransactions();return}
 if(action==='ref-prev'){S.refPage=Math.max(1,S.refPage-1);loadReferrals();return}
 if(action==='ref-next'){S.refPage++;loadReferrals();return}
 if(action==='ref-reload'){loadReferrals();return}
}
root.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(b&&!b.disabled){e.preventDefault();act(b.dataset.action,b)}});
root.addEventListener('input',e=>{
 if(e.target.id==='lc-search'){S.search=e.target.value;S.page=1;clearTimeout(searchTimer);searchTimer=setTimeout(()=>{if(PAGE==='members')loadMembers();else if(PAGE==='transactions')loadTransactions()},SEARCH_DELAY)}
 if(e.target.id==='lc-a-q'){const v=e.target.value;clearTimeout(searchTimer);searchTimer=setTimeout(()=>searchAdjustMembers(v),SEARCH_DELAY)}
});
root.addEventListener('change',e=>{if(e.target.id==='lc-filter'){S.filter=e.target.value;S.page=1;if(PAGE==='members')loadMembers();else if(PAGE==='transactions')loadTransactions()}});
root.addEventListener('submit',e=>{
 if(e.target.id==='lc-adjust-form'){e.preventDefault();submitAdjust(e.target)}
 else if(e.target.id==='lc-settings-form'){e.preventDefault();submitSettings(e.target)}
});
root.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
document.addEventListener('studio:loyalty-feature-changed',function(){closeModal();render()});
render();
})(window,document);
