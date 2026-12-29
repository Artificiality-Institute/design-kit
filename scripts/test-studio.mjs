import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

assert.ok(pkg.exports['./studio'], 'package.json must export ./studio');
assert.equal(pkg.exports['./studio.css'], './css/studio.css', 'package.json must export ./studio.css');
assert.ok(fs.existsSync(path.join(root, 'css/studio.css')), 'css/studio.css must exist');

const indexJs = fs.readFileSync(path.join(root, 'src/studio/index.js'), 'utf8');
const indexDts = fs.readFileSync(path.join(root, 'src/studio/index.d.ts'), 'utf8');

const exportedNames = [
	...indexJs.matchAll(/default as (\w+)/g),
	...indexJs.matchAll(/^\s*(\w+),?$/gm)
]
	.map((m) => m[1])
	.filter((n) => !['export', 'from'].includes(n));

assert.ok(exportedNames.length >= 18, `expected >= 18 studio exports, got ${exportedNames.length}`);
for (const sym of exportedNames) {
	assert.ok(indexDts.includes(sym), `src/studio/index.d.ts missing exported symbol: ${sym}`);
}

const studioDir = path.join(root, 'src/studio');
const studioFiles = [
	path.join(root, 'css/studio.css'),
	...fs.readdirSync(studioDir).map((f) => path.join(studioDir, f))
];

for (const file of studioFiles) {
	const src = fs.readFileSync(file, 'utf8');
	const rel = path.relative(root, file);
	assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(src), `${rel} contains a hardcoded hex color`);
	assert.ok(!/\bexport\s+let\b/.test(src), `${rel} contains legacy Svelte 4 export let`);
	assert.ok(!/<slot[\s>]/.test(src), `${rel} contains legacy Svelte 4 <slot>`);

	for (const match of src.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g)) {
		const px = Number(match[1]);
		assert.ok(px >= 11, `${rel} uses font-size ${px}px (< 11px floor)`);
	}
}

console.log('ok   studio primitives & studio.css: exports, tokens, and 11px floor verified');
