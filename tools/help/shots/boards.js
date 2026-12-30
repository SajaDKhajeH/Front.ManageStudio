/* Sample answers of the preparation boards (photo / album / video) for the mock API: projects with several times, each with its
   own work and its own «done» mark, which SetWorkDone changes while the server runs. */
'use strict';
const D = require('./dataset'), returns = require('./returns');
const ok = data => ({ data, success: true, isFailure: false, message: null });
const KIND = a => /Album/.test(a) ? 'album' : /Editor/.test(a) ? 'video' : 'photo';
const STEP = { photo: [1, 3], video: [4, 3], album: [7, 4] };
const shift = (day, n) => { const [y, m, d] = day.split('/').map(Number); const t = (m - 1) * 30 + d - 1 + n; return y + '/' + String(Math.floor(t / 30) + 1).padStart(2, '0') + '/' + String(t % 30 + 1).padStart(2, '0'); };
const cache = {};

function board(kind) {
  if (cache[kind]) return cache[kind];
  return cache[kind] = D.projects.filter(x => x.statusId !== 12).map((x, i) => {
    let id = (kind === 'photo' ? 1 : kind === 'album' ? 2 : 3) * 10000 + x.id * 10;
    const worker = kind === 'video' ? 'پوریا عباسی' : kind === 'album' ? 'کیان فرهادی' : 'مریم طاهری';
    const work = (t, w) => ({ id: ++id, workerName: t === 2 ? null : worker, deliveryDate: i % 4 === 3 && t ? null : shift(D.TODAY, i * 3 - 5 + t * 9), description: t === 0 && w === 0 ? 'رنگ‌ها گرم باشد و پس‌زمینه ساده بماند.' : null,
      done: i % 3 === 1 && t === 0, doneOn: i % 3 === 1 && t === 0 ? D.TODAY + '، ۱۱:۲۰' : null, doneBy: i % 3 === 1 && t === 0 ? worker : null,
      ...(kind === 'photo' ? { selectCount: 12 + t * 8, themeCount: 2, shotCount: 90, sheetUrl: t ? null : 'https://example.ir/sheet', codes: t === 2 ? [] : Array.from({ length: 12 + t * 8 }, (_, n) => 'DSC_0' + (410 + t * 60 + n * 3)) }
        : kind === 'album' ? { albumSize: t ? '۲۰×۳۰' : '۳۰×۳۰', albumType: 'لاکچری', pageCount: 20 + t * 4, extraPageCount: t ? 2 : null }
          : { title: ['تیزر کوتاه', 'فیلم کامل'][w], clipType: ['تیزر کوتاه', 'فیلم کامل'][w], videoDuration: 90, videoLength: w ? 35 : 2 }) });
    const n = i % 3 + 1;
    return { x, i, other: i % 5 === 4 ? 1 : 0, times: Array.from({ length: n }, (_, t) => ({ id: x.id * 10 + t, date: shift(x.date, t * 7), time: ['10:30', '16:00', '12:15'][t], duration: 90, location: 'شعبه مرکزی', hall: ['سالن خانواده', 'سالن کودک', 'فضای باز'][t],
      works: Array.from({ length: kind === 'video' ? [2, 1, 0][t] : 1 }, (_, w) => work(t, w)) })) };
  });
}
/* The times as the card draws them, in the list and in Get*Times. */
const detail = r => ({ otherTimes: r.other, times: r.times.map(t => ({ ...t, works: t.works.map(w => ({ ...w, overdue: late(w) })) })) });
const late = w => !w.done && !!w.deliveryDate && w.deliveryDate < D.TODAY;

/* The notes written on the boards, newest first. */
const NOTES = [{ desc: 'مشتری خواست پوست طبیعی بماند و روتوش سنگین نشود.', creator: 'نیلوفر اکبری', createTime: D.TODAY + ' 10:15' }, { desc: 'پس‌زمینه یک‌دست شود.', creator: 'علیرضا مهتابی', createTime: D.TODAY + ' 09:20' }];
const notesOf = id => NOTES.slice(0, id % 3);

module.exports = (a, q, b) => {
  if (a === 'GetAllWorkerDesc') return ok(notesOf(+q.get('ProjectId')));
  const kind = KIND(a), rows = board(kind), [first, count] = STEP[kind];
  if (/^GetAllProjects/.test(a)) {
    let list = rows.map(({ x, i, times, other }) => {
      const open = times.flatMap(t => t.works).filter(w => !w.done && w.deliveryDate).map(w => w.deliveryDate).sort(), statusId = first + (i % count);
      return { id: x.id, title: x.title, family: x.family, code: x.code, familyId: x.familyId, urgent: x.urgent, debtAmount: Math.max(x.balance, 0), debt: x.balance > 0, creator: x.creator, creationDate: x.creationDate, creationTime: '10:20', statusId, date: x.date,
        timeCount: times.length, doneTimeCount: times.filter(t => t.works.length && t.works.every(w => w.done)).length, deliveryDate: open[0] || null, overdue: !!open[0] && open[0] < D.TODAY && statusId !== first + count - 1,
        types: x.types, noteCount: notesOf(x.id).length, ...detail({ other, times }),
        selectedPhotoCount: kind === 'photo' ? times.reduce((s, t) => s + (t.works[0]?.selectCount || 0), 0) : null,
        returns: returns.mark(x.id, returns.WORK[kind]) };
    });
    if (q.get('onlyOverdue') === 'true') list = list.filter(x => x.overdue);
    if (q.get('stepId')) list = list.filter(x => x.statusId === +q.get('stepId'));
    return ok(list.map(x => ({ ...x, stepTotal: list.filter(y => y.statusId === x.statusId).length })));
  }
  if (/WorkDone$/.test(a)) {
    const works = rows.find(r => r.x.id === b.projectId).times.flatMap(t => t.works).filter(w => b.workIds.includes(w.id));
    works.forEach(w => { w.done = b.done; w.doneOn = b.done ? D.TODAY + '، ۱۴:۰۵' : null; w.doneBy = b.done ? 'علیرضا مهتابی' : null; });
    return { success: true, isFailure: false, message: null };
  }
  const r = rows.find(x => x.x.id === +q.get('ProjectId'));
  return ok(detail(r));
};
