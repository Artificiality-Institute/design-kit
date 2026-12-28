<script lang="ts">
	// Deterministic, pure-SVG geometric specimen plate driven by a numeric or string seed.
	// Zero raster images, zero AI art; adapts cleanly to the active theme palette and mood.

	interface Props {
		seed: number | string;
		aspect?: 'square' | 'landscape' | 'card';
		mood?: 'paper' | 'ink' | 'primary' | 'warm';
		label?: string;
		class?: string;
	}

	let {
		seed,
		aspect = 'landscape',
		mood,
		label,
		class: className = ''
	}: Props = $props();

	function hashSeed(input: number | string): number {
		if (typeof input === 'number' && Number.isFinite(input)) {
			return (Math.abs(Math.trunc(input)) + 0x9e3779b9) >>> 0;
		}
		let h = 2166136261 >>> 0;
		const s = String(input);
		for (let i = 0; i < s.length; i++) {
			h ^= s.charCodeAt(i);
			h = Math.imul(h, 16777619) >>> 0;
		}
		return h >>> 0;
	}

	function mulberry32(a: number) {
		let state = a >>> 0;
		return () => {
			state = (state + 0x6d2b79f5) >>> 0;
			let t = Math.imul(state ^ (state >>> 15), 1 | state);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}

	const dims = $derived(
		aspect === 'square'
			? { w: 240, h: 240 }
			: aspect === 'card'
				? { w: 480, h: 252 }
				: { w: 360, h: 220 }
	);

	const geometry = $derived.by(() => {
		const rand = mulberry32(hashSeed(seed));
		const { w, h } = dims;
		const pad = Math.round(Math.min(w, h) * 0.1);
		const innerW = w - pad * 2;
		const innerH = h - pad * 2;

		const cols = 3 + Math.floor(rand() * 4);
		const rows = 2 + Math.floor(rand() * 3);
		const vLines: number[] = [];
		const hLines: number[] = [];
		for (let c = 0; c <= cols; c++) vLines.push(+(pad + (innerW * c) / cols).toFixed(1));
		for (let r = 0; r <= rows; r++) hLines.push(+(pad + (innerH * r) / rows).toFixed(1));

		const cx = +(pad + innerW * (0.25 + rand() * 0.5)).toFixed(1);
		const cy = +(pad + innerH * (0.25 + rand() * 0.5)).toFixed(1);
		const radius = +(Math.min(innerW, innerH) * (0.22 + rand() * 0.24)).toFixed(1);

		const barCol = Math.floor(rand() * cols);
		const barRow = Math.floor(rand() * rows);
		const bx = vLines[barCol];
		const by = hLines[barRow];
		const bw = +(innerW / cols).toFixed(1);
		const bh = +(innerH / rows).toFixed(1);

		const ticks = Array.from({ length: 7 }, (_, i) => ({
			x: +(pad + (innerW * i) / 6).toFixed(1),
			len: i % 3 === 0 ? 7 : 4
		}));

		const diagFlip = rand() > 0.5;
		return { w, h, pad, vLines, hLines, cx, cy, radius, bx, by, bw, bh, ticks, diagFlip };
	});
</script>

<svg
	viewBox="0 0 {geometry.w} {geometry.h}"
	data-mood={mood}
	class="dk-plate {className}"
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : 'true'}
>
	<rect width={geometry.w} height={geometry.h} fill="var(--bg-elevated, var(--paper-soft))" />

	{#each geometry.vLines as x (x)}
		<line
			x1={x}
			y1={geometry.pad}
			x2={x}
			y2={geometry.h - geometry.pad}
			stroke="var(--border)"
			stroke-width="1"
		/>
	{/each}
	{#each geometry.hLines as y (y)}
		<line
			x1={geometry.pad}
			y1={y}
			x2={geometry.w - geometry.pad}
			y2={y}
			stroke="var(--border)"
			stroke-width="1"
		/>
	{/each}

	<rect
		x={geometry.bx}
		y={geometry.by}
		width={geometry.bw}
		height={geometry.bh}
		fill="var(--accent-fill, var(--sand))"
		opacity="0.85"
	/>

	<circle
		cx={geometry.cx}
		cy={geometry.cy}
		r={geometry.radius}
		fill="none"
		stroke="var(--primary)"
		stroke-width="1.5"
	/>
	<circle cx={geometry.cx} cy={geometry.cy} r="3.5" fill="var(--accent-warm-deep)" />

	{#if geometry.diagFlip}
		<line
			x1={geometry.bx}
			y1={geometry.by + geometry.bh}
			x2={geometry.bx + geometry.bw}
			y2={geometry.by}
			stroke="var(--accent-calm-deep)"
			stroke-width="1.5"
		/>
	{:else}
		<line
			x1={geometry.bx}
			y1={geometry.by}
			x2={geometry.bx + geometry.bw}
			y2={geometry.by + geometry.bh}
			stroke="var(--accent-calm-deep)"
			stroke-width="1.5"
		/>
	{/if}

	{#each geometry.ticks as t (t.x)}
		<line
			x1={t.x}
			y1={geometry.h - geometry.pad}
			x2={t.x}
			y2={geometry.h - geometry.pad + t.len}
			stroke="var(--ink-400)"
			stroke-width="1"
		/>
	{/each}
</svg>

<style>
	.dk-plate {
		display: block;
		width: 100%;
		height: auto;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
	}
</style>
