/* Verifies every tour target in assets/help/*.json exists as data-help-target="..." in the page markup, in MasPage.Master
   (shared modals), or in a script the page loads (pages whose DOM is built in JS). Also writes assets/help/_selectors.json
   ({pageKey: [targets...]}) used by the admin editor's dropdown and "broken target" status.
   Exit code 1 when a target is missing. Usage: node tools/help/check-help-targets.js [--no-write] */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..', '..');
const read = f => fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '');
const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (['node_modules', 'assets', 'bin', 'obj', '.git'].includes(e.name) && d === root && e.name !== 'assets') continue; const p = path.join(d, e.name); if (e.isDirectory()) { if (!['node_modules', 'bin', 'obj', '.git'].includes(e.name)) walk(p, out); } else out.push(p); } return out; };
const aspx = {}; walk(root).filter(f => f.endsWith('.aspx')).forEach(f => { aspx[path.basename(f, '.aspx').toLowerCase()] = f; });
const targetsIn = text => { const s = new Set(); for (const m of text.matchAll(/help-targets:\s*([A-Za-z0-9_.\- ]+?)\s*\*\//g)) m[1].split(/\s+/).filter(Boolean).forEach(x => s.add(x)); for (const m of text.matchAll(/data-help-target\s*=\s*["']([A-Za-z0-9_.\-]+)["']/g)) s.add(m[1]); for (const m of text.matchAll(/setAttribute\(\s*['"]data-help-target['"]\s*,\s*['"]([A-Za-z0-9_.\-]+)['"]/g)) s.add(m[1]); for (const m of text.matchAll(/helpTarget\s*[:=]\s*["']([A-Za-z0-9_.\-]+)["']/g)) s.add(m[1]); return s; };
const master = fs.existsSync(path.join(root, 'MasPage.Master')) ? targetsIn(read(path.join(root, 'MasPage.Master'))) : new Set();
const jsCache = {};
function pageTargets(file) {
  const text = read(file), s = new Set([...targetsIn(text)]);
  if (/MasterPageFile/i.test(text)) master.forEach(t => s.add(t));
  for (const m of text.matchAll(/<script[^>]*\ssrc\s*=\s*"([^\n]*?\.js)/g)) {
    const rel = (m[1].match(/(?:assets|Scripts)\/[^"'<>]*\.js$/) || [m[1].replace(/<%=?[^%]*%>/g, '').replace(/^~?\/?/, '')])[0];
    for (const base of [root, path.dirname(file)]) { const p = path.resolve(base, rel.replace(/^\.\.\//, '../')); if (fs.existsSync(p) && p.startsWith(root)) { (jsCache[p] = jsCache[p] || targetsIn(read(p))).forEach(t => s.add(t)); break; } }
  }
  return s;
}
const dir = path.join(root, 'assets/help'), report = {}, selectors = {}; let bad = 0, checked = 0, noPage = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json') && !f.startsWith('_')).sort()) {
  const d = JSON.parse(read(path.join(dir, f))), key = d.pageKey, file = aspx[key];
  if (!file) { noPage.push(key); continue; }
  const have = pageTargets(file); selectors[key] = [...have].sort();
  const want = (d.content.steps || []).map(s => s.target).filter(Boolean), miss = want.filter(t => !have.has(t));
  checked += want.length; if (miss.length) { bad += miss.length; report[key] = miss; }
}
// pages with no tutorial yet still publish their target list so the editor dropdown works
for (const [key, file] of Object.entries(aspx)) if (!selectors[key]) { const t = pageTargets(file); if (t.size) selectors[key] = [...t].sort(); }
if (!process.argv.includes('--no-write')) fs.writeFileSync(path.join(dir, '_selectors.json'), '\uFEFF' + JSON.stringify(selectors, null, 1), 'utf8');
if (noPage.length) console.log('WARNING: tutorials whose page file was not found:', noPage.join(', '));
console.log(`tour targets checked: ${checked}; broken: ${bad}`);
for (const [k, v] of Object.entries(report)) console.log(`  BROKEN ${k}: ${v.join(', ')}`);
process.exit(bad ? 1 : 0);