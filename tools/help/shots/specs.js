/* Per-page overrides for capture.js. Pages not listed here are captured with the defaults (load, wait, number the tour targets).
   spec = { query, wait, ready, width, height, prep(page), api(method,path,q,body), clip(clip,marks,vw,ph), extras:[{id,caption,section,step,prep,marks:[{sel,label}],frame,after}] } */
'use strict';
module.exports = {
  basicdata: { extras: [{ id: 'empty', caption: 'وقتی موردی پیدا نشود، این پیام نمایش داده می‌شود', prep: async page => { await page.fill('#filterInput', 'zzzzqq'); await page.waitForTimeout(1500); }, marks: [{ sel: '[data-help-target="bd-search"]' }, { sel: '#bdv3-empty' }] }] },
  customerprofile: { query: '?id=101' },
  projectrules: { query: '?t=demo' },
  staffpay: { height: 2600, prep: async page => { await page.click('[data-action=person] >> nth=1'); } },
  staffpayrates: { height: 1700, query: '?role=7' }
};