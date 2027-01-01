/* The customer's name as a link to their file (CustomerProfile.aspx), for the manager and the secretary only.
 * node(id, name) / markup(id, name): the API is asked once per page whether the user may open it; the name stays plain text until it says yes.
 * anchor(id, name, canView) / html(...): for rows that already carry the API's own answer (canViewCustomerProfile).
 * A hidden link is no protection: the API refuses the file itself to every other role. */
(function(w,d){'use strict';
 const CLASS='mahya-customer-profile-link';
 const idOK=id=>/^[1-9]\d{0,14}$/.test(String(id));
 function isOffice(){try{const role=(JSON.parse(w.getLocalStorage('login')||'{}')||{}).role;return role==='Admin'||role==='Secretary';}catch(_){return false;}}
 function url(id,base){if(!idOK(id))return null;const p=new URL('CustomerProfile.aspx',new URL(base||w.MahyaCustomerProfileBase||'./',location.href));if(p.origin!==location.origin)return null;p.searchParams.set('id',String(id));return p.href;}
 function anchor(id,label,canView,base){
  const href=canView===true&&isOffice()?url(id,base):null,el=d.createElement(href?'a':'span');
  el.textContent=label==null?'—':String(label);
  if(href){el.href=href;el.className=CLASS;el.title='مشاهده پرونده مشتری';el.draggable=false;} // the cards of the boards are dragged, not the link
  return el;
 }
 const html=(id,label,canView,base)=>anchor(id,label,canView,base).outerHTML;

 let allowed=null,asked=false;      // null = the API has not answered
 const waiting=new Set();
 function answer(value){
  allowed=value;
  const names=new Set([...waiting,...d.querySelectorAll('span[data-customer-profile]')]);
  waiting.clear();
  names.forEach(el=>{const id=el.dataset.customerProfile;delete el.dataset.customerProfile;if(value)el.replaceWith(anchor(id,el.textContent,true));});
 }
 function ask(){
  if(asked)return;
  asked=true;
  if(!isOffice()||typeof w.ajaxGet!=='function'){allowed=false;return;}
  const sent=w.ajaxGet('/CustomerProfile/Access',r=>answer(!!r&&r.success===true&&r.data===true),()=>answer(false));
  if(sent&&sent.catch)sent.catch(()=>{/* answered above */});
 }
 function node(id,label){
  if(!idOK(id))return anchor(id,label,false);
  ask();
  const el=anchor(id,label,allowed===true);
  if(allowed===null){el.dataset.customerProfile=String(id);waiting.add(el);}
  return el;
 }
 function markup(id,label){const el=node(id,label);waiting.delete(el);return el.outerHTML;} // found again in the page by its attribute

 // Many names stand inside a card or a row that opens something itself: a click on the name only opens the file.
 const own=e=>{if((e.type==='click'||e.key==='Enter')&&e.target.closest&&e.target.closest('a.'+CLASS))e.stopPropagation();};
 d.addEventListener('click',own,true);
 d.addEventListener('keydown',own,true);

 w.MahyaCustomerProfileLink={url,anchor,html,node,markup};
})(window,document);
