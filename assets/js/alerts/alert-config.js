/* Alerting hotfix v1.1 — localhost / loopback only. */
(function(w){'use strict';
  const host=String(w.location.hostname||'').toLowerCase();
  const loopback=['localhost','127.0.0.1','::1','[::1]'].includes(host);
  w.MahyaAlertConfig={mode:loopback?'demo':'disabled'};
})(window);
