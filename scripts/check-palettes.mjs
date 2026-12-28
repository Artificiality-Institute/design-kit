#!/usr/bin/env node
// Checks every palette in css/palettes/ against the template AND verifies
// WCAG 2.1 contrast ratios across required semantic & status pairings.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'css/palettes');
const slotsIn = (css) => [...css.matchAll(/--([a-z0-9-]+)\s*:/g)].map((m) => m[1]);

function varsMap(css, rootOnly = false) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let target = clean;
  if (rootOnly) {
    const blocks = [...clean.matchAll(/:root\s*\{([^}]*)\}/g)].map((m) => m[1]);
    target = blocks.join('\n');
  }
  const map = new Map();
  for (const m of target.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    map.set(m[1], m[2].trim());
  }
  return map;
}

const baseVars = new Map([
  ...varsMap(readFileSync(join(root, 'css/foundations.css'), 'utf8'), true),
  ...varsMap(readFileSync(join(root, 'css/colors.css'), 'utf8'), true)
]);
const semanticVars = varsMap(readFileSync(join(root, 'css/semantic.css'), 'utf8'), true);

function resolveHex(name, scopes, depth = 0) {
  if (depth > 12) return null;
  let raw = null;
  for (const s of scopes) {
    if (s.has(name)) {
      raw = s.get(name);
      break;
    }
  }
  if (!raw) return null;
  if (/^#[0-9a-f]{6}$/i.test(raw)) return raw.toUpperCase();
  const ref = raw.match(/^var\(--([a-z0-9-]+)\)$/i);
  if (ref) return resolveHex(ref[1], scopes, depth + 1);
  return null;
}

function luminance(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(hexA, hexB) {
  const l1 = luminance(hexA);
  const l2 = luminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const CONTRAST_RULES = [
  { fg: 'fg-1', bg: 'paper', min: 4.5, label: 'body text on paper' },
  { fg: 'fg-2', bg: 'paper', min: 4.5, label: 'secondary text on paper' },
  { fg: 'fg-muted', bg: 'paper', min: 4.5, label: 'fg-muted on paper' },
  { fg: 'fg-muted', bg: 'paper-soft', min: 4.5, label: 'fg-muted on paper-soft' },
  { fg: 'on-primary', bg: 'primary', min: 4.5, label: 'on-primary on primary' },
  { fg: 'accent-warm-deep', bg: 'paper', min: 4.5, label: 'accent-warm-deep on paper' },
  { fg: 'on-accent-warm', bg: 'accent-warm-deep', min: 4.5, label: 'on-accent-warm on accent-warm-deep' },
  { fg: 'on-accent-warm', bg: 'accent-warm', min: 3.0, label: 'on-accent-warm display on accent-warm' },
  { fg: 'on-accent-second', bg: 'accent-second', min: 4.5, label: 'on-accent-second on accent-second' },
  { fg: 'accent-calm-deep', bg: 'paper', min: 4.5, label: 'accent-calm-deep on paper' },
  { fg: 'on-accent-calm', bg: 'accent-calm-deep', min: 4.5, label: 'on-accent-calm on accent-calm-deep' },
  { fg: 'on-accent-calm', bg: 'accent-calm', min: 3.0, label: 'on-accent-calm large text on accent-calm' },
  { fg: 'on-accent-rare', bg: 'accent-rare', min: 4.5, label: 'on-accent-rare on accent-rare' },
  { fg: 'positive', bg: 'paper', min: 4.5, label: 'positive on paper' },
  { fg: 'on-positive', bg: 'positive', min: 4.5, label: 'on-positive on positive' },
  { fg: 'caution-deep', bg: 'paper', min: 4.5, label: 'caution-deep on paper' },
  { fg: 'on-caution', bg: 'caution', min: 4.5, label: 'on-caution on caution' },
  { fg: 'negative', bg: 'paper', min: 4.5, label: 'negative on paper' },
  { fg: 'on-negative', bg: 'negative', min: 4.5, label: 'on-negative on negative' }
];

const required = new Set(slotsIn(readFileSync(join(dir, '_template.css'), 'utf8')));

let failed = false;
for (const file of readdirSync(dir).filter((f) => f.endsWith('.css') && !f.startsWith('_'))) {
  const css = readFileSync(join(dir, file), 'utf8');
  const found = new Set(slotsIn(css));
  const paletteVars = varsMap(css);
  const scopes = [semanticVars, paletteVars, baseVars];

  const missing = [...required].filter((s) => !found.has(s));
  const extra = [...found].filter((s) => !required.has(s));
  const empty = [...css.matchAll(/--([a-z0-9-]+)\s*:\s*;/g)].map((m) => m[1]);
  const contrastFailures = [];

  for (const rule of CONTRAST_RULES) {
    const fgHex = resolveHex(rule.fg, scopes);
    const bgHex = resolveHex(rule.bg, scopes);
    if (!fgHex || !bgHex) continue;
    const ratio = contrast(fgHex, bgHex);
    if (ratio < rule.min) {
      contrastFailures.push(`${rule.label} (${fgHex} on ${bgHex}) = ${ratio.toFixed(2)}:1 < ${rule.min}:1`);
    }
  }

  const ok = !missing.length && !extra.length && !empty.length && !contrastFailures.length;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${file}: ${found.size} slots, ${CONTRAST_RULES.length - contrastFailures.length}/${CONTRAST_RULES.length} contrast checks`);
  if (missing.length) console.log(`     missing: ${missing.join(', ')}`);
  if (extra.length) console.log(`     not in template: ${extra.join(', ')}`);
  if (empty.length) console.log(`     empty: ${empty.join(', ')}`);
  for (const cf of contrastFailures) console.log(`     contrast: ${cf}`);
  failed ||= !ok;
}
process.exit(failed ? 1 : 0);
