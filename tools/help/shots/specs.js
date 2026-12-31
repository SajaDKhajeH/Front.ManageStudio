/* Per-page overrides for capture.js. Pages not listed here are captured with the defaults (load, wait, number the tour targets).
   spec = { query, wait, ready, width, height, prep(page), api(method,path,q,body), clip(clip,marks,vw,ph), extras:[{id,caption,section,step,prep,marks:[{sel,label}],frame,after}] } */
'use strict';
module.exports = {
  basicdata: { extras: [{ id: 'empty', caption: 'وقتی موردی پیدا نشود، این پیام نمایش داده می‌شود', prep: async page => { await page.fill('#filterInput', 'zzzzqq'); await page.waitForTimeout(1500); }, marks: [{ sel: '[data-help-target="bd-search"]' }, { sel: '#bdv3-empty' }] }] },
  customerprofile: { query: '?id=101' },
  projectrules: { query: '?t=demo' },
  cost: { height: 1300, extras: [{ id: 'project', section: 'project', caption: 'انتخاب پروژهٔ هزینه در فرم ثبت هزینه', wait: 900, frame: '#model_AddEditCost .modal-content',
    prep: async page => { await page.click('#btn_add'); await page.waitForTimeout(700); await page.click('#co_Project + .select2'); }, marks: [{ sel: '#co_Project', label: 'پروژهٔ مربوط' }] }] },
  managementreports: { height: 3200, prep: async page => { await page.selectOption('#rpPeriod', { label: 'آبان ۱۴۰۵' }); await page.waitForTimeout(900); }, extras: [
    { id: 'profit', section: 'profit', caption: 'سود هر پروژه و حساب آن', prep: async page => { await page.click('#rpTab-projects'); await page.waitForTimeout(900); }, marks: [{ sel: '[data-help-target=mr-types]', label: 'سود هر نوع پروژه' }, { sel: '[data-help-target=mr-projects]', label: 'روی پروژه بزنید' }, { sel: '#rpDetail', label: 'حساب همان پروژه' }] },
    { id: 'staff', section: 'staff', caption: 'کار هر نفر در این بازه', prep: async page => { await page.click('#rpTab-staff'); await page.waitForTimeout(900); }, marks: [{ sel: '[data-help-target=mr-staff]' }] }] },
  flows: { height: 3400, extras: [
    { id: 'edit', section: 'start', caption: 'ساخت روند: وقتی، اگر، آن‌وقت', prep: async page => { await page.click('#flRows [data-action=edit]'); await page.waitForTimeout(500); }, marks: [{ sel: '[data-help-target=fl-when]', label: 'چه اتفاقی' }, { sel: '[data-help-target=fl-if]', label: 'برای کدام پروژه‌ها' }, { sel: '[data-help-target=fl-then]', label: 'چه کاری' }, { sel: '[data-help-target=fl-save]', label: 'بخوانید و ذخیره کنید' }] },
    { id: 'history', section: 'history', caption: 'نتیجهٔ هر اجرا در تاریخچه', prep: async page => { await page.click('#flEditor [data-action=cancel]'); await page.click('#flTab-history'); await page.waitForTimeout(700); }, marks: [{ sel: '#flFilter', label: 'جستجو' }, { sel: '#flRuns .st-flow-run:nth-child(3)', label: 'دلیل انجام نشدن' }] }] },
  staffpay: { height: 2600, prep: async page => { await page.click('[data-action=person] >> nth=1'); } },
  staffpayrates: { height: 1700, query: '?role=7' }
};