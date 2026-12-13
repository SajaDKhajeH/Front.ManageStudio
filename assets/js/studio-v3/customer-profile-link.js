/* Explicit opt-in; callers must supply the actual family ID and a server-authorized view flag. */
(function(w,d){'use strict';
 const idOK=id=>/^[1-9]\d{0,14}$/.test(String(id));
 function url(id,base){if(!idOK(id))return null;const p=new URL('CustomerProfile.aspx',new URL(base||w.MahyaCustomerProfileBase||'./',location.href));if(p.origin!==location.origin)return null;p.searchParams.set('id',String(id));return p.href;}
 function anchor(id,label,canView,base){const el=d.createElement(canView===true&&idOK(id)?'a':'span');el.textContent=label==null?'—':String(label);if(el.tagName==='A'){const href=url(id,base);if(href){el.href=href;el.className='mahya-customer-profile-link';el.title='مشاهده پرونده مشتری';}else return anchor(id,label,false,base);}return el;}
 const html=(id,label,canView,base)=>anchor(id,label,canView,base).outerHTML;
 w.MahyaCustomerProfileLink={url,anchor,html};
})(window,document);
