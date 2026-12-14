/* Explicit opt-in links. Never infer identity from display name or grant access. */
(function(w){'use strict';const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function valid(v){return typeof v==='string'||typeof v==='number'?/^[A-Za-z0-9_-]{1,128}$/.test(String(v)):false;}
w.MahyaPersonnelProfileLink={valid,html:function(title,personnelId,canView,base){if(canView!==true||!valid(personnelId))return esc(title);return '<a class="mahya-personnel-profile-link" href="'+esc((base||'/')+'PersonnelProfile.aspx?id='+encodeURIComponent(personnelId))+'">'+esc(title)+'</a>';}};
})(window);
