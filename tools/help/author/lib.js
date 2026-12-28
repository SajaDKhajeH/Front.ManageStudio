'use strict';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
module.exports = {
  p: s => `<p>${s}</p>`,
  ol: a => '<ol>' + a.map(x => `<li>${x}</li>`).join('') + '</ol>',
  ul: a => '<ul>' + a.map(x => `<li>${x}</li>`).join('') + '</ul>',
  tip: s => `<blockquote>${s}</blockquote>`,
  b: s => `<strong>${s}</strong>`,
  show: (t, text) => `<a href="#show-${t}">${text}</a>`,
  go: (page, text, section) => `<a href="${page}.aspx${section ? '?help=' + section : ''}">${text}</a>`,
  // The same FAQ item on every page whose forms have «ثبت سریع»; `lists` names the lists of that page.
  quickAdd: lists => ({ question: 'موردی که می‌خواهم در فهرست نیست؛ چه کنم؟', html: `<p>کنار فهرست ${lists} «ثبت سریع» را بزنید، عنوان را بنویسید و «ثبت و انتخاب» را بزنید. مورد تازه همان‌جا انتخاب می‌شود و بقیهٔ فرم دست نمی‌خورد. اگر این دکمه را نمی‌بینید، به صفحهٔ «اطلاعات پایه» دسترسی ندارید. <a href="basicdata.aspx?help=quick">بیشتر</a></p>` }),
  esc
};