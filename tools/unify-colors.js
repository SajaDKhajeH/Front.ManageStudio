#!/usr/bin/env node
/*
 * Keeps every staff page on the one palette of DESIGN_SYSTEM.md (the --st-* tokens in assets/css/studio-v3/studio-theme.css).
 *
 *     node tools/unify-colors.js --check     lists hard-coded colours that have a token (exit code 1 when there are any)
 *     node tools/unify-colors.js             replaces them by the nearest token, by the property they are used in
 *
 * Sources: the app stylesheets and the <style> blocks of the staff pages and MasPage.Master. After a run, rebuild the dark
 * theme (node tools/build-dark-theme.js) and bump Constants.Version.
 * Left alone on purpose: translucent colours, white text, dark surfaces (side menu, overlays), printing, and any rule that is
 * marked with a "keep-color" comment inside it.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const CHECK = process.argv.includes('--check'), VERBOSE = process.argv.includes('--verbose');

const CSS_DIRS = ['assets/css/studio-v3', 'assets/css/components', 'assets/css/studio-v2', 'Panels/Admin/TenantCRM'];
const CSS_FILES = ['assets/css/dashboard-new.css', 'assets/css/fullcalendar-custom.css', 'assets/css/loyalty-bridge.css', 'assets/css/loyalty-club-v1.css',
  'assets/css/loyalty-shared-v2.css', 'assets/css/studio-settings.css', 'assets/css/studio-survey.css', 'assets/css/project-registration.css'];
// The token file itself, the generated file, and the two overlays that are drawn on their own dark/striped surface.
const EXCLUDE = new Set(['studio-theme.css', 'studio-ui.css', 'studio-dark.generated.css', 'studio-maintenance.css', 'demo-mode-v1.css', 'invoice-template-editor.css']);
const PAGE_EXCLUDE = new Set(['Login.aspx', 'r.aspx', 'PayResult.aspx', 'Survey.aspx', 'Logout.aspx']);
const DARK_CONTEXT = /#menu_div|\.aside|#kt_aside|backdrop|hero|banner|\bdark\b/i;

const HEX = /#[0-9a-fA-F]{6}\b(?![0-9a-fA-F])|#[0-9a-fA-F]{3}\b(?![0-9a-fA-F])|\bwhite\b/g;
function parse(tok) {
  if (tok === 'white') return [255, 255, 255];
  let h = tok.slice(1);
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
}
function hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l, 0];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l, d * 255];
}
/* hue -> tone. Sky blues of the old Metronic theme (#009ef7) are "primary" when saturated and "info" when they are a tint. */
function tone(h, tint) {
  if (h < 14 || h >= 330) return 'danger';
  if (h < 66) return 'warning';
  if (h < 178) return 'success';
  if (h < (tint ? 212 : 196)) return 'info';
  if (h < 252) return 'primary';
  return 'violet';
}
const T = (t, part) => `var(--st-${t}${part ? '-' + part : ''})`;

function token(rgb, kind, sel) {
  const [h, s, l, c] = hsl(rgb);
  const dark = DARK_CONTEXT.test(sel);
  if (kind === 'bg') {
    if (dark) return null;
    if (l > 0.995) return T('surface');
    if (l >= 0.88) {
      const warmOrGreen = h < 190 || h >= 250;
      if (c >= (warmOrGreen ? 9 : 13) && s > 0.45) return T(tone(h, true), 'soft');
      if (l >= 0.968) return T('surface-soft');
      return T('surface-2');
    }
    if (l >= 0.72) return c > 45 ? T(tone(h, true), 'line') : T('border-strong');
    if (s < 0.42 || c < 60) return null;
    if (l < 0.2) return null;
    const hover = /:hover|:active|:focus/.test(sel);
    const t = tone(h, false);
    return T(t, hover && t === 'primary' ? 'fill-hover' : 'fill');
  }
  if (kind === 'border') {
    if (dark || l > 0.995) return null;
    if (l >= 0.72) {
      if (c >= (h < 190 || h >= 250 ? 14 : 24) && s > 0.45) return T(tone(h, true), 'line');
      return l >= 0.945 ? T('border-soft') : l >= 0.86 ? T('border') : T('border-strong');
    }
    if (s < 0.4 || c < 60) return l < 0.35 ? null : T('border-strong');
    return T(tone(h, false));
  }
  if (kind === 'text') {
    if (l >= 0.9) return null;
    if (dark) return null;
    if (c >= 88 && s > 0.38 && l > 0.16 || c >= 60 && s > 0.6) return T(tone(h, false));
    if (l < 0.29) return T('ink');
    if (l < 0.47) return T('ink-2');
    return T('muted');
  }
  return null;
}

function kindOf(prop, rgb) {
  const p = prop.toLowerCase();
  if (p.startsWith('--bs-') || p.startsWith('--kt-') || p.startsWith('--st-')) return null;
  if (/^background(-color|-image)?$/.test(p)) return 'bg';
  if (p.startsWith('border') || p.startsWith('outline') || p === 'column-rule') return 'border';
  if (/^(color|fill|stroke|-webkit-text-fill-color|text-decoration-color|accent-color|caret-color)$/.test(p)) return 'text';
  if (p.startsWith('--')) {
    const n = p.slice(2);
    if (/shadow/.test(n)) return null;
    if (/(border|line|divider|ring|rule)/.test(n)) return 'border';
    const [, s, l, c] = hsl(rgb);
    if (l >= 0.85) return 'bg';
    if (c >= 60 || /(ink|text|muted|fg|label|heading|title|sub)/.test(n) || (l <= 0.6 && s < 0.5)) return 'text';
  }
  return null;
}

/* Walks the CSS text and hands every declaration to edit(prop, value, selector); keeps formatting and comments. */
function walk(css, edit) {
  let out = '', i = 0; const stack = [];
  let seg = '';
  const flush = end => {
    const sel = stack.map(x => x).join(' ');
    if (/@media\s+print|@keyframes|@font-face|@page/i.test(sel) || !stack.length) { out += seg + end; seg = ''; return; }
    const m = seg.match(/^((?:\s|\/\*[\s\S]*?\*\/)*)([-\w]+)(\s*:\s*)([\s\S]*)$/);
    out += (m && !/keep-color/.test(seg) ? m[1] + m[2] + m[3] + edit(m[2], m[4], sel, m) : seg) + end; seg = '';
  };
  while (i < css.length) {
    const ch = css[i];
    if (ch === '/' && css[i + 1] === '*') { const e = css.indexOf('*/', i + 2); const c = css.slice(i, e < 0 ? css.length : e + 2); seg += c; i += c.length; continue; }
    if (ch === '"' || ch === "'") { let j = i + 1; while (j < css.length && css[j] !== ch) { if (css[j] === '\\') j++; j++; } seg += css.slice(i, j + 1); i = j + 1; continue; }
    if (ch === '(') { let d = 1, j = i + 1; while (j < css.length && d) { if (css[j] === '(') d++; else if (css[j] === ')') d--; j++; } seg += css.slice(i, j); i = j; continue; }
    if (ch === '{') { stack.push(seg.replace(/\/\*[\s\S]*?\*\//g, '').trim()); out += seg + ch; seg = ''; i++; continue; }
    if (ch === '}') { flush(''); out += ch; stack.pop(); i++; continue; }
    if (ch === ';') { flush(ch); i++; continue; }
    seg += ch; i++;
  }
  return out + seg;
}

let count = 0; const left = {};
function convert(css, file) {
  // Custom properties that hold a tone, so "background: var(--p-blue)" can use the solid fill (readable with white text in dark).
  const tones = {};
  const note = css.replace(/(--[\w-]+)\s*:\s*([^;}]+)/g, (m, n, v) => {
    const t = v.match(/^\s*var\(--st-(primary|danger|success|warning|info|violet)\b(?!-)/); const hx = v.trim().match(/^#[0-9a-f]{3,6}$/i);
    if (t) tones[n] = t[1];
    else if (hx) { const rgb = parse(hx[0]), [h, s, l, c] = hsl(rgb); if (c >= 60 && l > 0.2 && l < 0.72 && s > 0.38) tones[n] = tone(h, false); }
    return m;
  });
  void note;
  return walk(css, (prop, value, sel) => {
    const p = prop.toLowerCase();
    if (p === 'box-shadow') {
      return value.replace(/0 0 0 (\d(?:\.\d+)?)(?:px)? (#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\))/g, (m, w, c) => {
        const rgb = c[0] === '#' ? parse(c.length > 7 ? c.slice(0, 7) : c.length === 5 ? c.slice(0, 4) : c) : c.match(/[\d.]+/g).slice(0, 3).map(Number);
        const [h, , l, ch] = hsl(rgb);
        if (h < 196 || h > 252 || l < 0.4 || ch < 10) return m;
        count++; return `0 0 0 ${w}px var(--st-ring)`;
      });
    }
    let v = value;
    if (/^background(-color)?$/.test(p)) v = v.replace(/var\((--[\w-]+)\)/g, (m, n) => {
      const t = (n.match(/^--st-(primary|danger|success|warning)$/) || [])[1] || tones[n];
      if (!t || DARK_CONTEXT.test(sel)) return m;
      count++; return T(t, 'fill');
    });
    // Leave fallbacks (var(--x, #hex)) and url(#id) alone.
    const parts = v.split(/(var\([^()]*\)|url\([^)]*\)|color-mix\((?:[^()]|\([^()]*\))*\))/);
    return parts.map((part, k) => k % 2 ? part : part.replace(HEX, tok => {
      const rgb = parse(tok), kind = kindOf(p, rgb);
      if (!kind) return tok;
      if (tok === 'white' && kind !== 'bg') return tok;
      const t = token(rgb, kind, sel);
      if (!t) { (left[file] = left[file] || []).push(`${prop}:${tok}  ${sel.slice(-70)}`); return tok; }
      count++;
      if (CHECK) console.log(`${file}: ${prop}: ${tok} -> ${t}   [${sel.replace(/\s+/g, ' ').slice(-80)}]`);
      return t;
    })).join('');
  });
}

const files = [];
for (const d of CSS_DIRS) for (const f of fs.readdirSync(path.join(ROOT, d))) if (f.endsWith('.css') && !f.endsWith('.min.css') && !EXCLUDE.has(f)) files.push(path.join(d, f));
for (const f of CSS_FILES) if (fs.existsSync(path.join(ROOT, f))) files.push(f);
for (const f of fs.readdirSync(ROOT)) if (/\.(aspx|Master)$/.test(f) && !PAGE_EXCLUDE.has(f)) files.push(f);
for (const f of files) {
  const abs = path.join(ROOT, f), src = fs.readFileSync(abs, 'utf8');
  const res = f.endsWith('.css') ? convert(src, f) : src.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (_, a, css, z) => a + convert(css, f) + z);
  if (!CHECK && res !== src) fs.writeFileSync(abs, res);
}
console.log(`${CHECK ? 'Colours with a token' : 'Replaced'}: ${count}`);
if (VERBOSE) for (const f in left) console.log(f + '\n   ' + left[f].join('\n   '));
if (CHECK && count) process.exit(1);
