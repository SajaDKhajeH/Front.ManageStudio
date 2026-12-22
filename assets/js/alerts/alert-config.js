/* Safe default. Enable live only through explicit deployment configuration after V2 backend acceptance. */
(function(w){'use strict';if(w.MahyaAlertConfig)return;const host=String(w.location.hostname||'').toLowerCase();w.MahyaAlertConfig={mode:['localhost','127.0.0.1','::1','[::1]'].includes(host)?'demo':'disabled'};})(window);
