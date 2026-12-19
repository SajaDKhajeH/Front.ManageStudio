/* Merge assets/help/<pageKey>.json into assets/help/_seed-import.json, the file the admin page imports ("ورود از JSON").
   Fields starting with "_" and "legacyLink" are stripped. Usage: node tools/help/build-help-seed.js */
'use strict';
const fs = require('fs'), path = require('path');
const dir = path.resolve(__dirname, '..', '..', 'assets/help');
const pages = fs.readdirSync(dir).filter(f => f.endsWith('.json') && !f.startsWith('_')).sort().map(f => {
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8').replace(/^\uFEFF/, ''));
  Object.keys(d).filter(k => k.startsWith('_')).forEach(k => delete d[k]);
  (d.content.nextSteps || []).forEach(n => { delete n.legacyLink; });
  return d;
});
/* Screenshots: docs/help/images/<key>-<n>.jpg + manifest.json (written by tools/help/shots/capture.js).
   Image keys are deterministic GUIDs (md5 of the file name) so re-running never duplicates images. */
const crypto = require('crypto');
const imgDir = path.resolve(__dirname, '..', '..', 'docs/help/images');
const guid = name => { const h = crypto.createHash('md5').update('studio-help-img:' + name).digest('hex'); return [h.slice(0, 8), h.slice(8, 12), '4' + h.slice(13, 16), '8' + h.slice(17, 20), h.slice(20, 32)].join('-'); };
const images = [];
let manifest = {};
try { manifest = JSON.parse(fs.readFileSync(path.join(imgDir, 'manifest.json'), 'utf8').replace(/^\uFEFF/, '')); } catch (e) { console.log('no screenshots manifest - seed without images'); }
const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
pages.forEach(p => {
  const m = manifest[p.pageKey]; if (!m) return;
  m.images.forEach(im => {
    const fp = path.join(imgDir, im.file); if (!fs.existsSync(fp)) return;
    const key = guid(im.file);
    images.push({ Key: key, FileName: im.file, ContentType: 'image/jpeg', DataBase64: fs.readFileSync(fp).toString('base64') });
    const c = p.content, steps = c.steps || [];
    const tag = '<p><img data-help-img="' + key + '" alt="' + esc(im.caption || p.title) + '"></p>';
    if (im.kind === 'overview' && steps.length) {
      const first = steps.find((s, i) => (im.steps || []).includes(i)) || steps[0];
      first.imageKey = key;
    } else {
      const secs = c.sections || (c.sections = []);
      const s = secs.find(x => x.key === im.section) || secs[0];
      if (s) s.html = (im.kind === 'overview' ? tag + s.html : s.html + tag);
      else secs.push({ key: 'screenshot', title: 'تصویر صفحه', html: tag });
    }
  });
});
const out = { format: 1, pages, images };
fs.writeFileSync(path.join(dir, '_seed-import.json'), '\uFEFF' + JSON.stringify(out, null, 1), 'utf8');
console.log('pages in seed:', pages.length, ' images:', images.length);