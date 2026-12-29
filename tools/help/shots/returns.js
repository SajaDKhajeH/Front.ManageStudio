/* Sample answers of /ProjectReturn/* for the mock API, and the marks on the rows of the boards: projects that went back, some of them
 * for correction. Marking one as corrected and a move of a card change them while the server runs. */
'use strict';
const D = require('./dataset');
const ok = data => ({ data, success: true, isFailure: false, message: null });
const WORK = { photo: 1, video: 2, album: 3 }, KIND = { 1: 2, 2: 3, 3: 4 };
const STAGES = { 1: ['تأیید نهایی', 'روتوش'], 2: ['تحویل', 'اصلاح'], 3: ['چاپ', 'طراحی'] };
const REASONS = { 1: 'نور عکس‌های ۱۲ و ۱۵ اصلاح شود و لکه پس‌زمینه پاک شود.', 2: 'موسیقی تیزر عوض شود و اسم کودک در شروع فیلم بیاید.', 3: 'جای عکس صفحه ۴ و ۵ عوض شود.' };
const PEOPLE = { 1: 'مریم طاهری', 2: 'پوریا عباسی', 3: 'کیان فرهادی' };
const rows = [];
let id = 0;
const add = (project, work, isCorrection, reason, extra) => rows.push({ id: ++id, project, kind: KIND[work], from: STAGES[work][0], to: STAGES[work][1], reason, isCorrection, on: D.TODAY + '، ۰۹:۳۰', by: 'نیلوفر اکبری', open: true, works: isCorrection ? [{ work, doneOn: null, doneBy: null }] : [], ...extra });
const list = D.projects.filter(x => x.statusId !== 12);
[1, 2, 3].forEach(work => {
  add(list[4], work, true, 'رنگ پوست طبیعی‌تر شود.', { open: false, works: [{ work, doneOn: D.TODAY + '، ۰۸:۱۰', doneBy: PEOPLE[work] }] });
  add(list[4], work, true, REASONS[work]);
  add(list[1], work, false, 'مشتری هنوز انتخابش را نهایی نکرده است.');
});
const openWorks = x => x.works.filter(w => !w.doneOn).map(w => w.work);
const dto = x => ({ id: x.id, kind: x.kind, from: x.from, to: x.to, reason: x.reason, isCorrection: x.isCorrection, on: x.on, by: x.by, works: x.works });

function mark(projectId, work) {
  const own = rows.filter(x => x.project.id === projectId && (!work || x.kind === KIND[work] || x.works.some(w => w.work === work)));
  if (!own.length) return null;
  const waits = x => openWorks(x).filter(w => !work || w === work).length > 0;
  const open = own.filter(x => waits(x) || (x.open && (!work || x.kind !== 1))).sort((a, b) => waits(b) - waits(a) || b.id - a.id)[0];
  return { returnCount: own.length, correctionCount: own.filter(x => x.isCorrection).length, open: open ? dto(open) : null, openWorks: [...new Set(own.flatMap(openWorks))].filter(w => !work || w === work) };
}

module.exports = {
  mark, WORK,
  back(projectId, work, input) { const p = D.projects.find(x => x.id === +projectId); add(p, work || 1, input.isCorrection, input.reason, work ? {} : { kind: 1, from: 'طراحی آلبوم', to: 'در حال انجام', works: (input.works || []).map(w => ({ work: w, doneOn: null, doneBy: null })) }); },
  route(a, q, b) {
    const projectId = +(q.get('projectId') || b.projectId);
    switch (a) {
      case 'OpenCorrections': return ok(rows.flatMap(x => openWorks(x).map(work => ({ projectId: x.project.id, code: x.project.code, family: x.project.family, work, from: x.from, to: x.to, reason: x.reason, on: x.on, by: x.by, workers: PEOPLE[work] }))));
      case 'History': return ok(rows.filter(x => x.project.id === projectId).reverse().map(dto));
      case 'Mark': return ok(mark(projectId, +q.get('work') || 0));
      case 'Works': return ok([1, 2, 3].map(work => ({ work, workers: work === 3 ? '' : PEOPLE[work] })));
      case 'Corrected': rows.filter(x => x.project.id === projectId).forEach(x => x.works.forEach(w => { if (w.work === b.work && !w.doneOn) { w.doneOn = D.TODAY + '، ۱۴:۰۵'; w.doneBy = PEOPLE[w.work]; x.open = false; } })); return { success: true, isFailure: false, message: null };
    }
  }
};
