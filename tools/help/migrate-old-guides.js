/* One-time conversion: assets/js/components/mahya-page-guides.js (old header-modal guides) -> assets/help/<pageKey>.json seed files.
   Nothing is dropped: title, intro, every step, the note and the link to Guide/*.html are kept; Phase 3 expands them.
   Usage: node tools/help/migrate-old-guides.js   (run from the frontend folder; never overwrites an existing seed file) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(root, 'assets/js/components/mahya-page-guides.js'), 'utf8').replace(/^\uFEFF/, '');
const sandbox = { window: {} }; vm.runInNewContext(src, sandbox);
const guides = sandbox.window.MahyaPageGuides;
const CATEGORY = {
  dashboard: 'شروع کار', basicdata: 'شروع کار', settings: 'تنظیمات', family: 'شروع کار',
  addeditproject: 'ثبت پروژه', manageproject: 'ثبت پروژه', managetracking: 'ثبت پروژه', follow: 'ثبت پروژه',
  designerprocessphoto: 'ثبت پروژه', designerprocessalbum: 'ثبت پروژه', editorprocessvideo: 'ثبت پروژه', process_of_preparing_photos: 'ثبت پروژه',
  manageinvoice: 'مالی و پرداخت', factorpaids: 'مالی و پرداخت', managecheque: 'مالی و پرداخت', cost: 'مالی و پرداخت', products: 'مالی و پرداخت',
  personnel: 'پرسنل', managementreports: 'گزارش‌ها', loginauditlogs: 'گزارش‌ها',
  queuesms: 'پیامک', sendsms: 'پیامک', sentsms: 'پیامک', alertcenter: 'ارتباط با مشتری'
};
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
let made = 0, kept = 0;
Object.keys(guides).forEach((key, i) => {
  const g = guides[key], file = path.join(root, 'assets/help', key + '.json');
  if (fs.existsSync(file)) { kept++; return; }
  const cat = CATEGORY[key] || (key.startsWith('loyalty') || key.startsWith('survey') ? 'ارتباط با مشتری' : 'تنظیمات');
  const sections = [{ key: 'steps', title: 'مراحل کار', html: '<ol>' + (g.steps || []).map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>' }];
  if (g.note) sections.push({ key: 'note', title: 'نکته', html: '<blockquote>' + esc(g.note) + '</blockquote>' });
  const content = { summary: g.intro || '', prerequisites: [], sections, steps: [], examples: [], faq: [], errors: [], nextSteps: [] };
  if (g.link) content.nextSteps.push({ text: 'راهنمای کامل‌تر (فایل راهنمای قبلی)', linkPage: '', linkSection: '' , legacyLink: g.link });
  const doc = { pageKey: key, audience: 0, title: g.title, category: cat, sortOrder: (i + 1) * 10, isActive: true, content, _status: 'migrated-from-old-guide; to be expanded' };
  fs.writeFileSync(file, '\uFEFF' + JSON.stringify(doc, null, 2) + '\n', 'utf8'); made++;
});
console.log(`guides: ${Object.keys(guides).length}, written: ${made}, already present: ${kept}`);