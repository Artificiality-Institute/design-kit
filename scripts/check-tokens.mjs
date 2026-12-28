#!/usr/bin/env node
// Generates (--write) or verifies tokens.json against the CSS layers and verifies
// that every self-hosted .ttf webfont has a matching .woff2 file in fonts/.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const writeMode = process.argv.includes('--write');

function parseVars(relPath) {
  const css = readFileSync(join(root, relPath), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const out = {};
  for (const m of css.matchAll(/--([a-z0-9_-]+)\s*:\s*([^;{}]+);/gi)) {
    out[m[1]] = m[2].trim();
  }
  return out;
}

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const foundations = parseVars('css/foundations.css');
const colors = parseVars('css/colors.css');
const institute = parseVars('css/palettes/institute.css');

const tokens = {
  $schema: 'https://artificialityinstitute.org/schemas/design-tokens-v2.json',
  version: pkg.version,
  foundations,
  colors,
  palettes: {
    institute
  }
};

const expectedJson = `${JSON.stringify(tokens, null, 2)}\n`;
const tokensPath = join(root, 'tokens.json');

if (writeMode) {
  writeFileSync(tokensPath, expectedJson);
  console.log(`wrote tokens.json (${Object.keys(foundations).length} foundation + ${Object.keys(colors).length} color + ${Object.keys(institute).length} institute slots)`);
} else {
  if (!existsSync(tokensPath)) {
    console.error('FAIL tokens.json is missing (run npm run build:tokens)');
    process.exit(1);
  }
  const actual = readFileSync(tokensPath, 'utf8');
  if (actual !== expectedJson) {
    console.error('FAIL tokens.json is out of sync with CSS layers (run npm run build:tokens)');
    process.exit(1);
  }
  console.log('ok   tokens.json matches CSS layers');
}

const fontsDir = join(root, 'fonts');
const ttfFiles = readdirSync(fontsDir).filter((f) => f.endsWith('.ttf'));
const missingWoff2 = ttfFiles.filter((f) => !existsSync(join(fontsDir, f.replace(/\.ttf$/, '.woff2'))));
if (missingWoff2.length) {
  console.error(`FAIL missing .woff2 files in fonts/: ${missingWoff2.join(', ')}`);
  process.exit(1);
}
console.log(`ok   fonts/: all ${ttfFiles.length} .woff2 files present`);
