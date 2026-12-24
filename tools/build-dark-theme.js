#!/usr/bin/env node
/*
 * Builds assets/css/studio-v3/studio-dark.generated.css
 *
 * The studio pages hard-code their light colours per page (see CLAUDE.md "Theme & UI Conventions"). Rather than
 * rewriting ~400 KB of CSS, this script reads every app stylesheet (plus the <style> blocks of the staff pages) and,
 * for each declaration that contains a colour, emits the same rule scoped under html[data-theme="dark"] with the colour
 * remapped (backgrounds darkened, text lightened, borders softened, shadows made black).
 *
 * Run from the frontend folder after changing any source stylesheet or <style> block:
 *     node tools/build-dark-theme.js
 * Then bump Constants.Version. Hand-written exceptions belong in studio-theme.css, not in the generated file.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets/css/studio-v3/studio-dark.generated.css');
const SCOPE = 'html[data-theme="dark"]';

// ---------- sources ----------
const CSS_DIRS = ['assets/css/studio-v3', 'assets/css/components', 'assets/css/studio-v2'];
const CSS_FILES = [
  'assets/css/dashboard-new.css', 'assets/css/fullcalendar-custom.css', 'assets/css/loyalty-bridge.css',
  'assets/css/loyalty-club-v1.css', 'assets/css/loyalty-shared-v2.css', 'assets/css/studio-settings.css',
  'assets/css/studio-survey.css', 'assets/css/project-registration.css', 'assets/css/progress.threedot.css'
];
const CSS_EXCLUDE = new Set(['studio-dark.generated.css', 'studio-theme.css', 'auth-password-v3.css', 'studio-maintenance.css', 'demo-mode-v1.css']); // studio-maintenance.css and demo-mode-v1.css set their own dark colours
// Pages that stay light (public / printable / own shell).
const PAGE_EXCLUDE = new Set(['Login.aspx', 'r.aspx', 'PayResult.aspx']);

// ---------- colour maths ----------
function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}
function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s, hp = h / 60, x = c * (1 - Math.abs(hp % 2 - 1));
  let r = 0, g = 0, b = 0;
  if (hp < 1) [r, g, b] = [c, x, 0]; else if (hp < 2) [r, g, b] = [x, c, 0]; else if (hp < 3) [r, g, b] = [0, c, x];
  else if (hp < 4) [r, g, b] = [0, x, c]; else if (hp < 5) [r, g, b] = [x, 0, c]; else [r, g, b] = [c, 0, x];
  const m = l - c / 2;
  return [r + m, g + m, b + m].map(v => Math.round(clamp(v, 0, 1) * 255));
}
const hex2 = n => n.toString(16).padStart(2, '0');
function fmt(rgb, a) {
  if (a === undefined || a >= 1) return '#' + rgb.map(hex2).join('');
  return 'rgba(' + rgb.join(',') + ',' + (+a.toFixed(3)) + ')';
}

const NAMED = { white: [255, 255, 255, 1], black: [0, 0, 0, 1] };
// Matches colour tokens inside a value.
const COLOR_RE = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b|rgba?\(\s*[\d.\s,%\/-]+\)|\b(?:white|black)\b/gi;

function parseColor(tok) {
  const t = tok.toLowerCase();
  if (NAMED[t]) return NAMED[t].slice();
  if (t[0] === '#') {
    let h = t.slice(1);
    if (h.length === 3 || h.length === 4) h = h.split('').map(c => c + c).join('');
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return [r, g, b, a];
  }
  const m = t.match(/rgba?\(([^)]*)\)/);
  if (!m) return null;
  const parts = m[1].split(/[\s,\/]+/).filter(Boolean);
  if (parts.length < 3) return null;
  const nums = parts.map(p => p.endsWith('%') ? parseFloat(p) * 2.55 : parseFloat(p));
  let a = parts[3] !== undefined ? (parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3])) : 1;
  if ([nums[0], nums[1], nums[2], a].some(isNaN)) return null;
  return [nums[0], nums[1], nums[2], a];
}

// kind: 'bg' | 'text' | 'border' | 'shadow'
function mapColor(tok, kind) {
  const c = parseColor(tok);
  if (!c) return tok;
  const [r, g, b, a] = c;
  let [h, s, l] = rgbToHsl(r, g, b);
  if (a === 0) return tok;
  if (kind === 'bg') {
    if (l < 0.62) return tok;                       // saturated / dark fills (buttons, chips, aside) stay
    let nl = l >= 0.9 ? 0.16 - (1 - l) * 1.1 : 0.05 + (l - 0.62) * 0.04;
    nl = clamp(nl, 0.045, 0.17);
    if (s < 0.1) { h = 224; s = 0.22; } else s = clamp(s * 0.55, 0.12, 0.55);
    return fmt(hslToRgb(h, s, nl), a);
  }
  if (kind === 'border') {
    if (l < 0.7) return tok;
    const nl = clamp(0.17 + (1 - l) * 0.55, 0.17, 0.34);
    if (s < 0.1) { h = 224; s = 0.2; } else s = clamp(s * 0.5, 0.12, 0.45);
    return fmt(hslToRgb(h, s, nl), a);
  }
  if (kind === 'text') {
    if (l >= 0.82) return tok;                      // white / near-white text stays
    let nl;
    if (l < 0.4 && s < 0.65) { nl = clamp(0.93 - l * 0.45, 0.72, 0.93); s = s * 0.35; }  // ink -> near-white
    else if (s < 0.35) { nl = clamp(1 - l * 0.54, 0.64, 0.93); if (s < 0.1) { h = 224; s = 0.2; } }
    else { nl = clamp(l * 0.5 + 0.42, 0.62, 0.8); s = clamp(s * 0.95, 0, 0.85); }
    return fmt(hslToRgb(h, s, nl), a);
  }
  if (kind === 'shadow') {
    if (l > 0.55 && s > 0.3) return tok;            // coloured glow / focus ring: keep
    if (l > 0.8) return tok;
    return fmt([0, 0, 0], clamp(a * 2.6, 0.18, 0.7));
  }
  return tok;
}
const mapValue = (value, kind) => value.replace(COLOR_RE, tok => mapColor(tok, kind));

// ---------- property classification ----------
function kindOf(prop, value) {
  const p = prop.toLowerCase();
  if (p.startsWith('--bs-') || p.startsWith('--kt-')) return null; // framework vars: dark bundle owns them
  if (p === 'background' || p === 'background-color' || p === 'background-image') return 'bg';
  if (p.startsWith('border') || p.startsWith('outline') || p === 'column-rule') return 'border';
  if (p === 'color' || p === 'fill' || p === 'stroke' || p === '-webkit-text-fill-color' || p === 'text-decoration-color') return 'text';
  if (p === 'box-shadow' || p === 'text-shadow' || p === 'filter') return p === 'filter' ? null : 'shadow';
  if (p.startsWith('--')) {
    const n = p.slice(2);
    if (/(^|-)(shadow)(-|$)/.test(n)) return 'shadow';
    if (/(border|line|divider|stroke|ring|rule)/.test(n)) return 'border';
    if (/(^|-)(bg|surface|card|panel|soft|tile|tint|canvas|background|zebra|head|hover|wash|fill|paper)(-|$)/.test(n)) return 'bg';
    if (/(ink|text|muted|fg|font|label|heading|title|sub)/.test(n)) return 'text';
    // unknown name: decide by the colour itself
    const m = value.match(COLOR_RE);
    if (m && m.length === 1) {
      const c = parseColor(m[0]);
      if (c) { const [, s, l] = rgbToHsl(c[0], c[1], c[2]); if (l >= 0.85) return 'bg'; if (l <= 0.4 && s < 0.5) return 'text'; }
    }
  }
  return null;
}

// ---------- tiny CSS parser ----------
function stripComments(css) { return css.replace(/\/\*[\s\S]*?\*\//g, ''); }

// Split top-level by a delimiter, ignoring (), [], strings.
function splitTop(str, delim) {
  const out = []; let depth = 0, q = null, cur = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (q) { cur += ch; if (ch === '\\') { cur += str[++i] || ''; } else if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (ch === delim && depth === 0) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  return out;
}

// Parses into nodes: {type:'rule', selector, decls:[{prop,value,important}]} | {type:'at', name, prelude, children}
function parseBlock(css, i, end) {
  const nodes = [];
  while (i < end) {
    while (i < end && /\s/.test(css[i])) i++;
    if (i >= end) break;
    // read prelude up to { or ;
    let depth = 0, q = null, j = i;
    for (; j < end; j++) {
      const ch = css[j];
      if (q) { if (ch === '\\') j++; else if (ch === q) q = null; continue; }
      if (ch === '"' || ch === "'") { q = ch; continue; }
      if (ch === '(' || ch === '[') depth++;
      else if (ch === ')' || ch === ']') depth--;
      else if ((ch === '{' || ch === ';') && depth === 0) break;
    }
    const prelude = css.slice(i, j).trim();
    if (j >= end || css[j] === ';') { i = j + 1; continue; } // @import / @charset / stray
    // find matching }
    let d = 1, k = j + 1, q2 = null;
    for (; k < end && d > 0; k++) {
      const ch = css[k];
      if (q2) { if (ch === '\\') k++; else if (ch === q2) q2 = null; continue; }
      if (ch === '"' || ch === "'") { q2 = ch; continue; }
      if (ch === '(') { let pd = 1; k++; while (k < end && pd) { if (css[k] === '(') pd++; else if (css[k] === ')') pd--; k++; } k--; continue; }
      if (ch === '{') d++; else if (ch === '}') d--;
    }
    const inner = css.slice(j + 1, k - 1);
    if (prelude[0] === '@') {
      const m = prelude.match(/^@([a-zA-Z-]+)\s*([\s\S]*)$/);
      const name = m[1].toLowerCase();
      if (['media', 'supports', 'container', 'layer'].includes(name)) nodes.push({ type: 'at', name, prelude: m[2], children: parseBlock(inner, 0, inner.length) });
      // @keyframes / @font-face / @page: skipped (no scoping needed / possible)
    } else {
      nodes.push({ type: 'rule', selector: prelude, decls: parseDecls(inner) });
    }
    i = k;
  }
  return nodes;
}

function parseDecls(body) {
  const out = [];
  for (const part of splitTop(body, ';')) {
    const idx = part.indexOf(':');
    if (idx < 0) continue;
    const prop = part.slice(0, idx).trim();
    let value = part.slice(idx + 1).trim();
    if (!prop || prop.includes('{') || /^url\(/i.test(value) && !/#/.test(value)) continue;
    const imp = /!\s*important\s*$/i.test(value);
    if (imp) value = value.replace(/!\s*important\s*$/i, '').trim();
    out.push({ prop, value, important: imp });
  }
  return out;
}

function scopeSelector(sel) {
  return splitTop(sel, ',').map(s => s.trim()).filter(Boolean).map(s => {
    if (/^:root\b/.test(s)) return null;                         // handled by the vars in studio-theme.css
    if (/^html\b/.test(s)) return s.replace(/^html/, SCOPE);
    return SCOPE + ' ' + s;
  }).filter(Boolean).join(',');
}

function emit(nodes, indent) {
  let out = '';
  for (const n of nodes) {
    if (n.type === 'at') {
      const inner = emit(n.children, indent + '  ');
      if (inner) out += `${indent}@${n.name} ${n.prelude}{\n${inner}${indent}}\n`;
      continue;
    }
    const sel = scopeSelector(n.selector);
    if (!sel) continue;
    const lines = [];
    for (const d of n.decls) {
      if (/\bvar\(/.test(d.value) && !/#|rgba?\(/.test(d.value)) continue;
      if (!COLOR_RE.test(d.value)) { COLOR_RE.lastIndex = 0; continue; }
      COLOR_RE.lastIndex = 0;
      const kind = kindOf(d.prop, d.value);
      if (!kind) continue;
      // a url("...#hash") must not be recoloured
      if (/url\(/i.test(d.value) && kind === 'bg' && !/gradient/i.test(d.value)) continue;
      const nv = mapValue(d.value, kind);
      if (nv !== d.value) lines.push(`${d.prop}:${nv}${d.important ? '!important' : ''}`);
    }
    if (lines.length) out += `${indent}${sel}{${lines.join(';')}}\n`;
  }
  return out;
}

// ---------- gather ----------
function listCss() {
  const files = [];
  for (const d of CSS_DIRS) {
    const abs = path.join(ROOT, d);
    if (!fs.existsSync(abs)) continue;
    for (const f of fs.readdirSync(abs)) if (f.endsWith('.css') && !f.endsWith('.min.css') && !CSS_EXCLUDE.has(f)) files.push(path.join(d, f));
  }
  for (const f of CSS_FILES) if (fs.existsSync(path.join(ROOT, f))) files.push(f);
  return files;
}
function styleBlocks(file) {
  const txt = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const blocks = [];
  txt.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_, css) => { blocks.push(css.replace(/<%[\s\S]*?%>/g, '')); return ''; });
  return blocks;
}

let total = 0;
let result = '/* GENERATED by tools/build-dark-theme.js — do not edit by hand. Hand-written dark fixes: studio-theme.css */\n';
const sources = [];
for (const f of listCss()) sources.push([f, [fs.readFileSync(path.join(ROOT, f), 'utf8')]]);
const pages = fs.readdirSync(ROOT).filter(f => /\.(aspx|Master)$/.test(f) && !PAGE_EXCLUDE.has(f));
for (const f of pages) { const b = styleBlocks(f); if (b.length) sources.push([f + ' <style>', b]); }

for (const [name, blocks] of sources) {
  let chunk = '';
  for (const css of blocks) {
    const clean = stripComments(css);
    chunk += emit(parseBlock(clean, 0, clean.length), '');
  }
  if (chunk) { result += `\n/* ${name} */\n${chunk}`; total += chunk.length; }
}
fs.writeFileSync(OUT, result.replace('*/\n', '*/\n@media screen{\n') + '\n}\n');
console.log(`Wrote ${path.relative(ROOT, OUT)} (${(result.length / 1024).toFixed(0)} KB) from ${sources.length} sources`);
