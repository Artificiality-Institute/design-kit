<script lang="ts">
	import type { Snippet } from 'svelte';

	export type StatusTone = 'neutral' | 'positive' | 'caution' | 'danger' | 'primary' | 'warm';

	interface Props {
		label?: string;
		tone?: StatusTone;
		dot?: boolean;
		size?: 'sm' | 'md';
		children?: Snippet;
	}

	let {
		label,
		tone = 'neutral',
		dot = false,
		size = 'md',
		children
	}: Props = $props();
</script>

<span class="dk-status-pill dk-status-{tone} dk-status-{size}">
	{#if dot}
		<span class="dk-status-dot" aria-hidden="true"></span>
	{/if}
	{#if children}
		{@render children()}
	{:else}
		{label}
	{/if}
</span>

<style>
	.dk-status-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		font-family: var(--font-ui);
		font-weight: 500;
		line-height: 1.25;
		border-radius: var(--radius-pill);
		border: 1px solid var(--border);
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
	.dk-status-sm {
		font-size: 11.5px;
		padding: 0.12rem 0.48rem;
	}
	.dk-status-md {
		font-size: 12px;
		padding: 0.18rem 0.58rem;
	}
	.dk-status-dot {
		width: 6px;
		height: 6px;
		border-radius: var(--radius-circle);
		background: currentColor;
		flex: none;
	}
	.dk-status-neutral {
		background: var(--paper-soft);
		color: var(--fg-2);
		border-color: var(--border);
	}
	.dk-status-positive {
		background: color-mix(in oklab, var(--positive) 11%, var(--bg));
		color: var(--positive);
		border-color: color-mix(in oklab, var(--positive) 28%, var(--border));
	}
	.dk-status-caution {
		background: color-mix(in oklab, var(--caution) 13%, var(--bg));
		color: var(--warning-text);
		border-color: color-mix(in oklab, var(--caution) 32%, var(--border));
	}
	.dk-status-danger {
		background: color-mix(in oklab, var(--negative) 11%, var(--bg));
		color: var(--negative);
		border-color: color-mix(in oklab, var(--negative) 28%, var(--border));
	}
	.dk-status-primary {
		background: color-mix(in oklab, var(--primary) 10%, var(--bg));
		color: var(--primary);
		border-color: color-mix(in oklab, var(--primary) 26%, var(--border));
	}
	.dk-status-warm {
		background: color-mix(in oklab, var(--accent-warm-deep) 11%, var(--bg));
		color: var(--accent-warm-deep);
		border-color: color-mix(in oklab, var(--accent-warm-deep) 28%, var(--border));
	}
</style>
