/* Renders each page in a real browser (Playwright + Chrome) against a locally served site and a MOCKED API, then verifies that every
   tour target of its tutorial exists and is visible. Optional screenshots of each tour step with numbered callouts.
   Needs: the frontend served at BASE (IIS Express: iisexpress /path:<frontend> /port:8099), `npm i playwright` reachable via NODE_PATH.
   Usage: node tools/help/render-check.js [--base=http://localhost:8099] [--shots=<dir>] [pageKey ...]
   Targets that only exist after data is loaded (rows, modals) are reported as "not rendered" so they can be reviewed by hand. */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..', '..');
const arg = n => (process.argv.find(a => a.startsWith('--' + n + '=')) || '').split('=').slice(1).join('=');
const BASE = arg('base') || 'http://localhost:8099', SHOTS = arg('shots');
const only = process.argv.slice(2).filter(a => !a.startsWith('--'));
const API = 'http://api.studiomanagement.ir';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
const jwt = `${b64({ alg: 'none' })}.${b64({ exp: 4102444800, role: 'Admin', UserId: 1 })}.x`;
const login = JSON.stringify({ token: jwt, role: 'Admin', roles: ['Admin'], fullName: 'مدیر آزمایشی' });
const dir = path.join(root, 'tools/help/author');
const pages = fs.readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'lib.js').map(f => require(path.join(dir, f))).filter(a => a.file && (!only.length || only.includes(a.key)));
const mock = require('./mock-api');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  let missing = 0, total = 0; const report = [];
  for (const a of pages) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fa-IR' });
    await ctx.addInitScript(l => { try { ['login','login-admin','login-customer'].forEach(function (k) { localStorage.setItem(k, JSON.stringify({ data: l, expire: 'Fri, 01 Jan 2100 00:00:00 GMT' })); }); localStorage.setItem('sh-seen:Staff:x', '1'); } catch (e) { } }, login);
    await ctx.route(API + '/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mock(r.request().url(), r.request().method())) }));
    const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    try {
      await page.goto(`${BASE}/${a.file}`, { waitUntil: 'load', timeout: 60000 }); await page.waitForTimeout(2500);
      const targets = [...new Set((a.steps || []).filter(s => !s.dyn).map(s => s.t).filter(Boolean))], bad = [];
      for (const t of targets) {
        total++;
        const ok = await page.evaluate(t => { const els = [...document.querySelectorAll(`[data-help-target="${t}"]`)]; return els.some(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); }, t);
        if (!ok) { bad.push(t); missing++; }
      }
      report.push(`${bad.length ? 'FAIL' : 'ok  '} ${a.key}: ${targets.length - bad.length}/${targets.length}${bad.length ? '  not rendered: ' + bad.join(', ') : ''}${errs.length ? '  [js errors: ' + errs.length + ']' : ''}`);
      if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, a.key + '.png') }); }
    } catch (e) { report.push(`ERR  ${a.key}: ${e.message.split('\n')[0]}`); missing++; }
    await ctx.close();
  }
  await browser.close();
  console.log(report.join('\n')); console.log(`targets: ${total}, not rendered: ${missing}`);
  process.exit(missing ? 1 : 0);
})();