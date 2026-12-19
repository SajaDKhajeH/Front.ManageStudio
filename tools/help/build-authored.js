/* Builds assets/help/<pageKey>.json from tools/help/author/<pageKey>.js and adds data-help-target="<name>" to the page markup.
   An author file exports { key, file, audience, title, category, order, summary, prerequisites, sections, steps:[{t, sel, title, html}], examples, faq, errors, nextSteps }.
   `sel` is "#id" (attribute is added to that element in `file`), or "js:<text>" when the element is created by a script
   (then add the attribute in that script yourself; the check script verifies it). Idempotent. Usage: node tools/help/build-authored.js [key...] */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..', '..');
const read = f => fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '');
const write = (f, t) => fs.writeFileSync(f, '\uFEFF' + t, 'utf8');
const only = process.argv.slice(2);
const dir = path.join(__dirname, 'author');
let built = 0, errors = 0;
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'lib.js')) {
  const a = require(path.join(dir, f));
  if (only.length && !only.includes(a.key)) continue;
  const steps = (a.steps || []).map(s => ({ target: s.t || '', title: s.title, html: s.html || '', imageKey: '', callouts: [] }));
  // markup: add the attribute
  const pf = a.file ? path.join(root, a.file) : null;
  if (pf) {
    let text = fs.existsSync(pf) ? read(pf) : null, changed = false;
    if (text === null) { console.log(`ERROR ${a.key}: page file ${a.file} not found`); errors++; continue; }
    for (const s of a.steps || []) {
      if (!s.t || !s.sel || !(s.sel.startsWith('#') || s.sel.startsWith('~'))) continue;
      if (new RegExp(`data-help-target\\s*=\\s*"${s.t}"`).test(text)) continue;
      const lit = s.sel.slice(1).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const ATTR = '(?:[^<>]|<%[\\s\\S]*?%>)*?';
      const re = s.sel[0] === '#'
        ? new RegExp(`<([A-Za-z][\\w:-]*)((?:\\s${ATTR})?\\sid\\s*=\\s*"${lit}"${ATTR})(\\/?)>`)
        : new RegExp(`<([A-Za-z][\\w:-]*)((?:\\s${ATTR})?${lit}${ATTR})(\\/?)>`);
      const m = re.exec(text);
      if (!m) { console.log(`ERROR ${a.key}: element ${s.sel} not found in ${a.file} (target ${s.t})`); errors++; continue; }
      text = text.slice(0, m.index) + `<${m[1]}${m[2]} data-help-target="${s.t}"${m[3]}>` + text.slice(m.index + m[0].length); changed = true;
    }
    if (changed) { const bom = fs.readFileSync(pf)[0] === 0xEF; fs.writeFileSync(pf, (bom ? '\uFEFF' : '') + text, 'utf8'); }
  }
  // elements created by scripts: sel "js:<file>|<exact attribute text>" -> add data-help-target after every occurrence in that file
  for (const s of a.steps || []) {
    if (!s.t || !s.sel || !s.sel.startsWith('js:') || !s.sel.includes('|')) continue;
    const [jf, needle] = [s.sel.slice(3, s.sel.indexOf('|')), s.sel.slice(s.sel.indexOf('|') + 1)];
    const full = path.join(root, jf);
    if (!fs.existsSync(full)) { console.log(`ERROR ${a.key}: script ${jf} not found`); errors++; continue; }
    const bom = fs.readFileSync(full)[0] === 0xEF; let text = read(full);
    if (new RegExp(`data-help-target\\s*=\\s*\\\\?["']${s.t}\\\\?["']`).test(text)) continue;
    if (!text.includes(needle)) { console.log(`ERROR ${a.key}: "${needle}" not found in ${jf} (target ${s.t})`); errors++; continue; }
    const quote = text.includes('\\"' + s.t) ? '' : '';
    text = text.split(needle).join(`${needle} data-help-target="${s.t}"`);
    fs.writeFileSync(full, (bom ? '\uFEFF' : '') + text, 'utf8');
  }
  const doc = { pageKey: a.key, audience: a.audience || 0, title: a.title, category: a.category, sortOrder: a.order || 100, isActive: true,
    content: { summary: a.summary, prerequisites: a.prerequisites || [], sections: a.sections || [], steps, examples: a.examples || [], faq: a.faq || [], errors: a.errors || [], nextSteps: a.nextSteps || [] } };
  write(path.join(root, 'assets/help', a.key + '.json'), JSON.stringify(doc, null, 2) + '\n'); built++;
}
console.log(`built: ${built}, errors: ${errors}`);
process.exit(errors ? 1 : 0);