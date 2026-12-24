'use strict';
const { p, ol, ul, tip, b, go } = require('./lib');
module.exports = {
  key: 'manageinvoice', file: 'ManageInvoice.aspx', title: 'مدیریت فاکتورها', category: 'مالی و پرداخت', order: 10,
  summary: 'فاکتورهای صادرشده را جستجو و فیلتر کنید، فهرست را خروجی بگیرید و وضعیت پرداخت هر فاکتور را دنبال کنید.',
  prerequisites: [
    { text: 'فاکتور از داخل پروژه ساخته می‌شود؛ ابتدا پروژه ثبت شده باشد.', linkPage: 'addeditproject', linkSection: 'invoice-payment' },
    { text: 'مالیات و قالب فاکتور در تنظیمات مشخص باشد.', linkPage: 'settings', linkSection: 'finance' }
  ],
  sections: [
    { key: 'how', title: 'چطور کار می‌کند؟', html: p('این صفحه فاکتورها را فقط مرور و پیگیری می‌کند. فاکتور جدید از «ثبت و ویرایش پروژه» ساخته می‌شود و جمع آن را سرور از روی اقلام حساب می‌کند.') },
    { key: 'filters', title: 'فیلترها', html: ul(['جستجو (شماره، مشتری)', 'از تاریخ / تا تاریخ', 'ثبت‌کننده', 'مشتری (جستجو با نام یا موبایل)']) + p('فیلترهای فعال به‌صورت چیپ زیر فرم دیده می‌شوند و با «پاک‌کردن همه» برمی‌گردند.') },
    { key: 'export', title: 'خروجی', html: p('دکمهٔ خروجی همان فهرستِ فیلترشده را به‌صورت فایل اکسل می‌دهد.') }
  ],
  steps: [
    { t: 'inv-search', sel: '#filterInput', title: 'جستجو', html: p('شمارهٔ فاکتور یا نام مشتری را بنویسید.') },
    { t: 'inv-dates', sel: '#filter_From_Date', title: 'بازهٔ تاریخ', html: p('بازهٔ تاریخ صدور را مشخص کنید.') },
    { t: 'inv-customer', sel: '#selector_familyDisplay', title: 'مشتری', html: p('با نام یا موبایل مشتری، فقط فاکتورهای او را ببینید.') },
    { t: 'inv-apply', sel: '#filterBtn', title: 'اعمال فیلتر', html: p('نتیجه را به‌روز می‌کند.') },
    { t: 'inv-chips', sel: '#invoiceV3FilterChips', title: 'فیلترهای فعال', html: p('هر فیلتر فعال اینجا دیده می‌شود.') },
    { t: 'inv-export', sel: '#invoiceV3ExportBtn', title: 'خروجی', html: p('فهرست فیلترشده را دانلود کنید.') },
    { t: 'inv-paging', sel: '#s_pageSize', title: 'تعداد در صفحه', html: p('تعداد ردیف‌های هر صفحه را تغییر دهید.') }
  ],
  examples: [{ title: 'فاکتورهای یک مشتری', html: p('می‌خواهید همهٔ فاکتورهای خانم احمدی را ببینید.'), values: [{ field: 'مشتری', value: 'سارا احمدی' }, { field: 'از تاریخ', value: '1405/01/01' }], result: 'فقط فاکتورهای او از ابتدای سال نمایش داده می‌شود.' }],
  faq: [
    { question: 'فاکتور جدید کجا ساخته می‌شود؟', html: p('در صفحهٔ ' + go('addeditproject', 'ثبت و ویرایش پروژه') + '، مرحلهٔ «فاکتور و پرداخت».') },
    { question: 'چرا فاکتوری پیدا نشد؟', html: p('فیلترها را پاک کنید؛ «فاکتوری پیدا نشد» یعنی هیچ فاکتوری با این فیلترها نیست.') }
  ],
  errors: [{ message: 'فاکتوری پیدا نشد', meaning: 'با فیلتر فعلی نتیجه‌ای نیست.', fix: '«پاک‌کردن همه» را بزنید یا بازهٔ تاریخ را بازتر کنید.' }],
  nextSteps: [{ text: 'پرداخت‌های ثبت‌شده', linkPage: 'factorpaids' }, { text: 'چک‌ها', linkPage: 'managecheque' }]
};