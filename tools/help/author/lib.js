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
  esc
};