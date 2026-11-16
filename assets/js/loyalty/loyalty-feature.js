/* Loyalty feature flag V2: demo uses sessionStorage; production reads verified studio settings.
   Browser visibility is not authorization. Backend MUST enforce tenant and role permissions. */
(function(w,d){'use strict';
 if(w.StudioLoyaltyFeature) return;
 var cfg=w.StudioLoyaltyConfig||{}, DEMO=cfg.demo===true;
 var KEY='studio-loyalty-demo-enabled-v2',enabled=false,ready=DEMO;
 if(DEMO){try{enabled=sessionStorage.getItem(KEY)!=='0';}catch(_){enabled=true;}}
 function broadcast(){d.documentElement.classList.toggle('lc-feature-off',!enabled);d.dispatchEvent(new CustomEvent('studio:loyalty-feature-changed',{detail:{enabled:enabled,demo:DEMO}}));
   if(typeof w.showMenusAsync==='function')w.showMenusAsync();}
 function hasFlag(r){var data=r&&r.data&&(r.data.settings||r.data);return data&&typeof data.loyaltyClubEnabled==='boolean'?data.loyaltyClubEnabled:null;}
 function refresh(){if(DEMO){ready=true;broadcast();return;}
   // Fail closed when settings unavailable or the new API field is unsupported.
   enabled=false;ready=false;broadcast();
   if(typeof w.ajaxGet!=='function'){ready=true;broadcast();return;}
   w.ajaxGet('/Setting/StudioSettings',function(res){var flag=hasFlag(res);enabled=flag===true;ready=true;broadcast();},
       function(){enabled=false;ready=true;broadcast();});
 }
 w.StudioLoyaltyFeature={demo:DEMO,isEnabled:function(){return enabled;},isReady:function(){return ready;},
    setDemoEnabled:function(on){if(!DEMO)return false;enabled=on===true;try{sessionStorage.setItem(KEY,enabled?'1':'0');}catch(_){}broadcast();return true;},
    refresh:refresh};
 function boot(){refresh();}
 if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window,document);
