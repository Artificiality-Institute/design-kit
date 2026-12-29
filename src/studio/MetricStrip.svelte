<script lang="ts">
	export interface MetricItem {
		label: string;
		value: string;
		sub?: string;
		/** Optional 0..1 completion fraction rendered as a calm hairline bar */
		progress?: number;
		tone?: 'default' | 'positive' | 'caution' | 'danger';
		href?: string;
	}

	interface Props {
		items: MetricItem[];
	}

	let { items }: Props = $props();
</script>

<div class="dk-metric-strip" role="region" aria-label="Summary metrics">
	{#each items as item, idx (item.label + idx)}
		{#if item.href}
			<a href={item.href} class="dk-metric-cell dk-metric-link">
				<span class="dk-metric-label">{item.label}</span>
				<span class="dk-metric-val dk-metric-{item.tone ?? 'default'}">{item.value}</span>
				{#if item.sub}<span class="dk-metric-sub">{item.sub}</span>{/if}
				{#if item.progress !== undefined}
					<span class="dk-metric-bar" aria-hidden="true">
						<span
							class="dk-metric-fill dk-fill-{item.tone ?? 'default'}"
							style="width: {Math.max(0, Math.min(100, Math.round(item.progress * 100)))}%"
						></span>
					</span>
				{/if}
			</a>
		{:else}
			<div class="dk-metric-cell">
				<span class="dk-metric-label">{item.label}</span>
				<span class="dk-metric-val dk-metric-{item.tone ?? 'default'}">{item.value}</span>
				{#if item.sub}<span class="dk-metric-sub">{item.sub}</span>{/if}
				{#if item.progress !== undefined}
					<span class="dk-metric-bar" aria-hidden="true">
						<span
							class="dk-metric-fill dk-fill-{item.tone ?? 'default'}"
							style="width: {Math.max(0, Math.min(100, Math.round(item.progress * 100)))}%"
						></span>
					</span>
				{/if}
			</div>
		{/if}
	{/each}
</div>

<style>
	.dk-metric-strip {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10.5rem, 1fr));
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--bg);
		overflow: hidden;
	}
	.dk-metric-cell {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		padding: 0.75rem 1rem;
		border-right: 1px solid var(--border);
		text-decoration: none;
		color: inherit;
	}
	.dk-metric-cell:last-child {
		border-right: 0;
	}
	.dk-metric-link:hover {
		background: var(--paper-soft);
	}
	.dk-metric-label {
		font-family: var(--font-mono);
		font-size: 11px;
		letter-spacing: var(--tracking-label);
		text-transform: uppercase;
		color: var(--fg-muted);
	}
	.dk-metric-val {
		font-family: var(--font-display);
		font-size: 1.4rem;
		line-height: 1.15;
		font-variant-numeric: tabular-nums lining-nums;
		color: var(--fg-1);
	}
	.dk-metric-positive {
		color: var(--positive);
	}
	.dk-metric-caution {
		color: var(--warning-text);
	}
	.dk-metric-danger {
		color: var(--negative);
	}
	.dk-metric-sub {
		font-family: var(--font-ui);
		font-size: 12px;
		color: var(--fg-muted);
		font-variant-numeric: tabular-nums;
	}
	.dk-metric-bar {
		margin-top: 0.25rem;
		height: 4px;
		width: 100%;
		border-radius: var(--radius-pill);
		background: var(--paper-warm);
		overflow: hidden;
	}
	.dk-metric-fill {
		display: block;
		height: 100%;
		border-radius: var(--radius-pill);
		background: var(--primary);
	}
	.dk-fill-positive {
		background: var(--positive);
	}
	.dk-fill-caution {
		background: var(--caution);
	}
	.dk-fill-danger {
		background: var(--negative);
	}
</style>
