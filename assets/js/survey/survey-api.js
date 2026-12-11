/* Survey API client. Thin wrapper over the shared ajaxAuthCall helper (MasPage.Master) — no token handling here.
   Backend: Studio.Api SurveySetting / SurveyTemplate / SurveyRule controllers. Enums travel as numbers. */
(function (w) {
  'use strict';

  // Numeric enum <-> UI key maps (see Studio.Domain/Enums/SurveyEnums.cs).
  const TYPE = { 1: 'shoot', 2: 'delivery' };
  const EVENT = { 1: 'shooting_completed', 2: 'delivery_completed', 3: 'photo_delivered', 4: 'film_delivered', 5: 'album_delivered', 6: 'project_status_changed', 7: 'session_completed' };
  const RECEIVER = { 1: 'mother', 2: 'father', 3: 'manual' };
  const MODE = { 1: 'auto', 2: 'manual' };
  const POLICY = { 1: 'combined', 2: 'separate', 3: 'per_rule' };
  const invert = m => Object.keys(m).reduce((o, k) => { o[m[k]] = Number(k); return o; }, {});
  const CODE = { type: invert(TYPE), event: invert(EVENT), receiver: invert(RECEIVER), mode: invert(MODE), policy: invert(POLICY) };

  function call(method, route, data) {
    if (typeof w.ajaxAuthCall !== 'function') return Promise.reject({ status: 0, responseJSON: { message: 'ajaxAuthCall در دسترس نیست' } });
    // Mutations always send a JSON body ({} when empty): the API consumes application/json only.
    return w.ajaxAuthCall(method, route, data === undefined ? null : data);
  }
  const q = v => encodeURIComponent(String(v));

  async function publicCall(method, route, data) {
    const base=String((w.StudioSurveyConfig||{}).publicApiBase||'').replace(/\/$/,'');
    if(!base||!/^https?:\/\//i.test(base))throw new Error('Public API base not configured');
    const response=await fetch(base+route,{method,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json','Accept':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});
    if(!response.ok){let body=null;try{body=await response.json();}catch(_){}throw Object.assign(new Error('Survey public HTTP '+response.status),{status:response.status,code:body?.code});}
    return response.json();
  }
  w.StudioSurveyApi = {
    TYPE, EVENT, RECEIVER, MODE, POLICY, CODE,

    getSettings: () => call('GET', '/SurveySetting/Get'),
    saveSettings: dto => call('PUT', '/SurveySetting/Save', dto),
    getStaff: () => call('GET', '/User/GetAllUsers'),

    getTemplates: () => call('GET', '/SurveyTemplate/GetAll'),
    getVersions: id => call('GET', '/SurveyTemplate/GetVersions?id=' + q(id)),
    saveTemplateDraft: dto => call('POST', '/SurveyTemplate/SaveDraft', dto),
    publishTemplate: id => call('POST', '/SurveyTemplate/Publish?id=' + q(id), {}),
    setTemplateActive: (id, isActive) => call('PUT', '/SurveyTemplate/SetActive?id=' + q(id) + '&isActive=' + (isActive ? 'true' : 'false'), {}),

    getRules: () => call('GET', '/SurveyRule/GetAll'),
    saveRule: dto => call('POST', '/SurveyRule/Save', dto),
    // New proposed contracts; implement server side using the existing project and tracking services.
    getProjectStatuses: () => call('GET','/ProjectStatus/GetAllProjectStatuses'),
    getProjectTypes: () => call('GET','/BasicData/ProjectTypes'),
    getTrackTypes: () => call('GET','/BasicData/TrackTypes'),
    getWorkspace: page => call('GET','/SurveyWorkspace/Get?page='+q(page)),
    approveInvitation: (id,dto) => call('POST','/SurveyInvitation/Approve?id='+q(id),dto),
    getInvitationLink: id => call('GET','/SurveyInvitation/GetLink?id='+q(id)),
    getPublic: token => publicCall('POST','/SurveyPublic/Get',{token}),
    submitPublic: dto => publicCall('POST','/SurveyPublic/Submit',dto),

    /** Report a transport/HTTP error once (400/403 are already toasted by ajaxAuthCall). */
    reportError: err => { if (typeof w.ajaxCallErrorLog === 'function' && err) w.ajaxCallErrorLog(err); }
  };
})(window);
