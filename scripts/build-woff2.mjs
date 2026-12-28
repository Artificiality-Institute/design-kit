#!/usr/bin/env node
// Converts every .ttf font in fonts/ into a matching .woff2 file using Google's
// WOFF2 WebAssembly encoder (wawoff2), preserving the patched Hedvig files.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import wawoff2 from 'wawoff2';

const fontsDir = resolve(dirname(fileURLToPath(import.meta.url)), '../fonts');
const ttfFiles = readdirSync(fontsDir).filter((f) => f.endsWith('.ttf')).sort();

let totalIn = 0;
let totalOut = 0;
for (const file of ttfFiles) {
  const src = readFileSync(join(fontsDir, file));
  const compressed = await wawoff2.compress(src);
  const outName = file.replace(/\.ttf$/, '.woff2');
  writeFileSync(join(fontsDir, outName), Buffer.from(compressed));
  totalIn += src.byteLength;
  totalOut += compressed.byteLength;
  console.log(`woff2 ${outName} (${Math.round(src.byteLength / 1024)} KB -> ${Math.round(compressed.byteLength / 1024)} KB)`);
}
console.log(`Done: ${ttfFiles.length} fonts, ${Math.round(totalIn / 1024)} KB -> ${Math.round(totalOut / 1024)} KB (${Math.round((1 - totalOut / totalIn) * 100)}% smaller)`);
