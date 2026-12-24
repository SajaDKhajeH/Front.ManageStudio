/* Dev helper: renders a page like render-check.js and prints its visible headings, buttons, inputs (id / class / text).
   Usage: node tools/help/dump-page.js <PageFile.aspx> [--base=...] [--wait=3000] */
'use strict';
const { chromium } = require('playwright');
const arg = n => (process.argv.find(a => a.startsWith('--' + n + '=')) || '').split('=').slice(1).join('=');
const file = process.argv.find(a => /\.aspx$/i.test(a)); const BASE = arg('base') || 'http://localhost:8099';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
const jwt = `${b64({ alg: 'none' })}.${b64({ exp: 4102444800, role: 'Admin', UserId: 1 })}.x`;
(async () => {
  const br = await chromium.launch({ channel: 'chrome' }); const ctx = await br.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(l => localStorage.setItem('login', JSON.stringify({ data: l, expire: 'Fri, 01 Jan 2100 00:00:00 GMT' })), JSON.stringify({ token: jwt, role: 'Admin' }));
  await ctx.route('http://api.studiomanagement.ir/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(require('./mock-api')(r.request().url(), r.request().method())) }));
  const p = await ctx.newPage(); await p.goto(`${BASE}/${file}`, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(+arg('wait') || 3000);
  const out = await p.evaluate(() => {
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.closest('#kt_app_sidebar,#kt_header,.sh-root,header#kt_header,[id^="kt_aside"]'); };
    const t = e => (e.innerText || e.value || e.placeholder || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    const rows = [];
    const main = document.querySelector('#kt_content_container') || document.body;
    main.querySelectorAll('h1,h2,h3,button,a.btn,input,select,textarea,[role=tab],[role=button],section[id],[data-page],[data-view]').forEach(e => {
      if (!vis(e)) return; const tag = e.tagName.toLowerCase();
      const id = e.id ? '#' + e.id : '', cls = !id && e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
      const extra = ['data-action', 'data-tab', 'data-view', 'data-page', 'name', 'type'].map(a => e.getAttribute(a) ? `${a}=${e.getAttribute(a)}` : '').filter(Boolean).join(' ');
      rows.push(`${tag}${id}${cls} ${extra} «${t(e)}»`);
    });
    return rows;
  });
  console.log(out.slice(0, 90).join('\n')); await br.close();
})();