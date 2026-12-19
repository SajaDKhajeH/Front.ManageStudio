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
const out = { format: 1, pages, images: [] };
fs.writeFileSync(path.join(dir, '_seed-import.json'), '\uFEFF' + JSON.stringify(out, null, 1), 'utf8');
console.log('pages in seed:', pages.length);