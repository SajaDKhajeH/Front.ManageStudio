'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'releasenotesadmin', file: 'Panels/Admin/ReleaseNotesAdmin.aspx', audience: 1, title: 'مدیریت به‌روزرسانی‌ها', category: 'مدیریت سامانه', order: 30,
  summary: 'یادداشت‌های به‌روزرسانی را بررسی، ویرایش و منتشر کنید تا کارکنان آتلیه‌ها آن‌ها را در «به‌روزرسانی‌ها» ببینند.',
  prerequisites: [{ text: 'فقط مدیر پلتفرم.' }],
  sections: [
    { key: 'flow', title: 'چرخهٔ یک یادداشت', html: p('یادداشت‌ها ابتدا پیش‌نویس‌اند؛ پس از بازبینی منتشر می‌شوند. «مورد جدید» برای افزودن دستی است.') },
    { key: 'filters', title: 'فیلتر', html: p('بر اساس وضعیت و بخش فهرست را محدود کنید.') }
  ],
  steps: [
    { t: 'rna-new', sel: '#rnaNewTitle', title: 'عنوان مورد جدید', html: p('عنوان کوتاه و روشن بنویسید.') },
    { t: 'rna-statuses', sel: '#rnaStatuses', title: 'فیلتر وضعیت', html: p('پیش‌نویس، منتشرشده و …') },
    { dyn: true, t: 'rna-areas', sel: '#rnaAreas', title: 'فیلتر بخش', html: p('بخش مربوط به یادداشت.') }
  ],
  examples: [{ title: 'انتشار یک یادداشت', html: p('تغییری را به کارکنان اطلاع می‌دهید.'), values: [{ field: 'عنوان', value: 'راهنمای جدید هر صفحه' }, { field: 'دسته', value: 'قابلیت جدید' }], result: 'پس از انتشار در صفحهٔ «به‌روزرسانی‌ها» دیده می‌شود.' }],
  faq: [{ question: 'منتشرشده را می‌شود ویرایش کرد؟', html: p('بله، اما بهتر است متن را شفاف و کوتاه نگه دارید.') }],
  errors: [{ message: 'دریافت اطلاعات انجام نشد', meaning: 'ارتباط با سرور برقرار نشد.', fix: '«تلاش دوباره» را بزنید.' }],
  nextSteps: [{ text: 'به‌روزرسانی‌ها (کارکنان)', linkPage: 'releasenotes' }]
};
