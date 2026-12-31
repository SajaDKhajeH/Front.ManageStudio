/* The Alert Center works for every studio without any server setting; whether a studio uses it is its own switch in the alert settings
   (off until the manager turns it on). A deployment can still set AlertCenterMode in web.config: "disabled", or "demo" (sample data, no server). */
(function(w){'use strict';if(!w.MahyaAlertConfig)w.MahyaAlertConfig={mode:'live'};})(window);
