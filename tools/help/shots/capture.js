/* Help screenshots: renders every page in Chrome (Playwright) against the LOCAL site and the mock API in server.js (sample data from
   dataset.js), draws numbered callouts that match the tutorial's tour steps, crops to the relevant area and writes compressed JPEGs
   to docs/help/images/<pageKey>-<n>.jpg + manifest.json. The mock exists only inside this tool.
   Needs IIS Express on :8099 serving the frontend, and Playwright (NODE_PATH).
   Usage: node tools/help/shots/capture.js [--base=http://localhost:8099] [--debug] [pageKey ...] */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..', '..', '..');
const arg = n => (process.argv.find(a => a.startsWith('--' + n)) || '').split('=').slice(1).join('=') || (process.argv.includes('--' + n) ? '1' : '');
const BASE = arg('base') || 'http://localhost:8099', DEBUG = !!arg('debug');
const only = process.argv.slice(2).filter(a => !a.startsWith('--'));
const API = 'http://api.studiomanagement.ir';
const outDir = path.join(root, 'docs/help/images'); fs.mkdirSync(outDir, { recursive: true });
const D = require('./dataset'), srv = require('./server'), baseMock = require('../mock-api'), specs = require('./specs');
const authorDir = path.join(root, 'tools/help/author');
const pages = fs.readdirSync(authorDir).filter(f => f.endsWith('.js') && f !== 'lib.js').map(f => require(path.join(authorDir, f))).filter(a => a.file && (!only.length || only.includes(a.key)));
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
const jwt = role => `${b64({ alg: 'none' })}.${b64({ exp: 4102444800, role, UserId: 2 })}.x`;
const loginFor = a => JSON.stringify({ token: jwt(a.audience === 1 ? 'SystemAdmin' : a.audience === 2 ? 'Customer' : 'Admin'), role: a.audience === 1 ? 'SystemAdmin' : a.audience === 2 ? 'Customer' : 'Admin', roles: [a.audience === 1 ? 'SystemAdmin' : 'Admin'], fullName: a.audience === 1 ? 'مدیر سامانه' : D.studio.admin });
const fa = n => String(n).replace(/\d/g, d => D.P[d]);
const unhandled = {};

const STYLE = `.sh-drawer,body>.sh-root,.sh-hint,.sh-fab,#toast-container,.toast,.sh-hint-row{display:none!important} body{caret-color:transparent}
 .hx-box{position:absolute;z-index:2147483000;border:2px dashed #e8590c;border-radius:8px;box-shadow:0 0 0 3px rgba(232,89,12,.14);pointer-events:none}
 .hx-badge{position:absolute;z-index:2147483001;min-width:26px;height:26px;padding:0 7px;box-sizing:border-box;border-radius:13px;background:#e8590c;color:#fff;font:700 13px/26px ISW,Vazirmatn,Tahoma,sans-serif;text-align:center;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.28);pointer-events:none;white-space:nowrap}
 .hx-label{position:absolute;z-index:2147483001;padding:2px 9px;border-radius:13px;background:#fff;color:#7a2e0b;font:700 12px/22px ISW,Vazirmatn,Tahoma,sans-serif;border:1.5px solid #e8590c;box-shadow:0 2px 6px rgba(0,0,0,.18);pointer-events:none;white-space:nowrap}`;

async function annotate(page, marks) {
  // marks: [{n, label, rect:{x,y,w,h}}] page coordinates
  await page.evaluate(m => {
    const old = document.querySelectorAll('.hx-box,.hx-badge,.hx-label'); old.forEach(e => e.remove());
    m.forEach(k => {
      const box = document.createElement('div'); box.className = 'hx-box'; box.style.cssText = `left:${k.rect.x - 4}px;top:${k.rect.y - 4}px;width:${k.rect.w + 8}px;height:${k.rect.h + 8}px`; document.body.appendChild(box);
      const b = document.createElement('div'); b.className = 'hx-badge'; b.textContent = k.n; const bx = Math.max(2, k.rect.x + k.rect.w - 14), by = Math.max(2, k.rect.y - 16); b.style.cssText = `left:${bx}px;top:${by}px`; document.body.appendChild(b);
      if (k.label) { const l = document.createElement('div'); l.className = 'hx-label'; l.textContent = k.label; document.body.appendChild(l); const w = l.offsetWidth; l.style.cssText = `left:${Math.max(2, bx - w - 6)}px;top:${by + 1}px`; }
    });
  }, marks);
}
async function contentRect(page) { return (await rectOf(page, '#kt_content')) || (await rectOf(page, '#kt_content_container')) || (await rectOf(page, 'main')) || null; }
async function rectOf(page, sel) {
  return page.evaluate(s => {
    const els = [...document.querySelectorAll(s)].filter(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 4 && r.height > 4 && cs.visibility !== 'hidden' && cs.display !== 'none'; });
    if (!els.length) { const hid = [...document.querySelectorAll(s)].map(e => e.nextElementSibling).filter(e => e && /select2-container/.test(e.className) && e.getBoundingClientRect().width > 4); if (hid.length) els.push(hid[0]); }
    if (!els.length) return null; const e = els[0]; const r = e.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
  }, sel);
}
function clipFor(rects, vw, ph, cr, minH) {
  let x1 = Math.min(...rects.map(r => r.x)), y1 = Math.min(...rects.map(r => r.y)), x2 = Math.max(...rects.map(r => r.x + r.w)), y2 = Math.max(...rects.map(r => r.y + r.h));
  if (cr && cr.w > 600) { x1 = Math.min(x1, cr.x - 10); x2 = Math.max(x2, cr.x + cr.w + 10); y1 = Math.min(cr.y, y1 - 64); } else { x1 -= 40; x2 += 40; y1 -= 64; }
  y2 += 44; y1 = Math.max(0, y1); if (y2 - y1 < (minH || 320)) y2 = y1 + (minH || 320);
  if (x2 - x1 < 820) { const c = (x1 + x2) / 2; x1 = c - 410; x2 = c + 410; }
  x1 = Math.max(0, x1); x2 = Math.min(vw, x2); y2 = Math.min(ph, y2, y1 + 1500);
  return { x: Math.round(x1), y: Math.round(y1), width: Math.round(x2 - x1), height: Math.round(y2 - y1) };
}
async function shoot(page, file, clip) {
  const buf = await page.screenshot({ type: 'jpeg', quality: 72, clip, fullPage: true });
  fs.writeFileSync(path.join(outDir, file), buf); return buf.length;
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const manifest = fs.existsSync(path.join(outDir, 'manifest.json')) ? JSON.parse(fs.readFileSync(path.join(outDir, 'manifest.json'), 'utf8')) : {};
  const report = [];
  for (const a of pages) {
    const spec = specs[a.key] || {};
    const ctx = await browser.newContext({ viewport: { width: spec.width || 1440, height: spec.height || 1100 }, locale: 'fa-IR', timezoneId: 'Asia/Tehran' });
    const lg = loginFor(a);
    await ctx.addInitScript(l => { ['login', 'login-admin', 'login-customer'].forEach(k => localStorage.setItem(k, JSON.stringify({ data: l, expire: 'Fri, 01 Jan 2100 00:00:00 GMT' }))); localStorage.setItem('studio-theme', 'light'); }, lg);
    await ctx.route(API + '/**', async r => {
      const rq = r.request(), u = new URL(rq.url()); let body = null; try { body = rq.postDataJSON(); } catch (e) { }
      let res = undefined; try { res = srv.route(rq.method(), u.pathname, u.searchParams, body); } catch (e) { console.log('route error', u.pathname, e.message); }
      if (spec.api) { try { const o = spec.api(rq.method(), u.pathname, u.searchParams, body); if (o !== undefined) res = o; } catch (e) { console.log('spec api error', e.message); } }
      if (res === undefined) { const k = rq.method() + ' ' + u.pathname; if (!/\/help\//i.test(u.pathname) && !/GetMenus/i.test(u.pathname)) unhandled[k] = (unhandled[k] || new Set()).add(a.key); res = baseMock(rq.url(), rq.method()); }
      r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(res) });
    });
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => { errs.push(e.message); if (DEBUG) console.log('  pageerror:', e.message.slice(0, 200)); }); page.on('console', m => { if (DEBUG && m.type() === 'error') console.log('  console:', m.text().slice(0, 140)); });
    const files = []; let bytes = 0, miss = [];
    try {
      await page.goto(`${BASE}/${a.file}${spec.query || ''}`, { waitUntil: 'load', timeout: 60000 }); await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => { });
      await page.addStyleTag({ content: STYLE }); await page.waitForTimeout(spec.wait || 1800);
      if (spec.ready) await page.waitForSelector(spec.ready, { timeout: 8000 }).catch(() => miss.push('ready:' + spec.ready));
      if (spec.prep) await spec.prep(page);
      await page.waitForTimeout(500);
      // --- overview shot with all step targets numbered like the tour ---
      const marks = []; const steps = a.steps || [];
      for (let i = 0; i < steps.length; i++) { const s = steps[i]; if (!s.t) continue; const r = await rectOf(page, `[data-help-target="${s.t}"]`); if (r) marks.push({ n: fa(i + 1), rect: r, step: i }); else if (!s.dyn) miss.push(s.t); }
      const ph = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)), vw = await page.evaluate(() => document.documentElement.clientWidth);
      let clip;
      if (marks.length) { await annotate(page, marks); clip = clipFor(marks.map(m => m.rect), vw, ph, await contentRect(page), 760); } else clip = { x: 0, y: 0, width: vw, height: Math.min(ph, spec.height || 1100) };
      if (spec.clip) clip = spec.clip(clip, marks, vw, ph) || clip;
      const f1 = `${a.key}-1.jpg`; bytes += await shoot(page, f1, clip); files.push({ file: f1, kind: 'overview', steps: marks.map(m => m.step) });
      // --- extra shots (modals, other tabs, filled forms) ---
      let n = 2;
      for (const ex of spec.extras || []) {
        try {
          await page.evaluate(() => document.querySelectorAll('.hx-box,.hx-badge,.hx-label').forEach(e => e.remove()));
          await ex.prep(page); await page.waitForTimeout(ex.wait || 700);
          const em = []; let k = 1;
          for (const m of ex.marks || []) { const r = await rectOf(page, m.sel); if (r) em.push({ n: fa(k++), label: m.label, rect: r }); else miss.push(`${ex.id}:${m.sel}`); }
          const eph = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
          let c2;
          if (ex.frame) { const fr = await rectOf(page, ex.frame); c2 = fr ? clipFor([fr, ...em.map(x => x.rect)], vw, eph) : { x: 0, y: 0, width: vw, height: 900 }; if (ex.frame && fr) { c2.x = Math.max(0, Math.round(fr.x - 28)); c2.width = Math.min(vw - c2.x, Math.round(fr.w + 56)); } }
          else c2 = em.length ? clipFor(em.map(x => x.rect), vw, eph) : { x: 0, y: 0, width: vw, height: 900 };
          if (em.length) await annotate(page, em);
          const f = `${a.key}-${n}.jpg`; bytes += await shoot(page, f, c2); files.push({ file: f, kind: 'extra', id: ex.id, caption: ex.caption, section: ex.section || null, step: ex.step === undefined ? null : ex.step }); n++;
          if (ex.after) await ex.after(page);
        } catch (e) { miss.push(`extra ${ex.id}: ${e.message.split('\n')[0]}`); }
      }
      manifest[a.key] = { images: files };
      report.push(`${miss.length ? 'WARN' : 'ok  '} ${a.key}: ${files.length} img, ${Math.round(bytes / 1024)} KB, marks ${marks.length}/${steps.filter(s => s.t && !s.dyn).length}${miss.length ? '  missing: ' + miss.join(', ') : ''}${errs.length ? '  [js errors ' + errs.length + ']' : ''}`);
    } catch (e) { report.push(`ERR  ${a.key}: ${e.message.split('\n')[0]}`); }
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 1));
  console.log(report.join('\n'));
  const u = Object.entries(unhandled); if (u.length) { console.log('\nUNHANDLED API routes (served by the empty default):'); u.forEach(([k, v]) => console.log('  ' + k + '  <- ' + [...v].join(','))); }
})();
