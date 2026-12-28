<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		label: string;
		value: string;
		badge?: string;
		note?: string;
		actions?: Snippet;
	}

	let { label, value, badge, note, actions }: Props = $props();
</script>

<div class="dk-rel-row">
	<div class="dk-rel-left">
		<span class="label">{label}</span>
		<div class="dk-rel-val-line">
			<span class="dk-rel-val">{value}</span>
			{#if badge}
				<span class="dk-rel-badge">{badge}</span>
			{/if}
		</div>
		{#if note}
			<p class="dk-rel-note">{note}</p>
		{/if}
	</div>
	{#if actions}
		<div class="dk-rel-actions">
			{@render actions()}
		</div>
	{/if}
</div>

<style>
	.dk-rel-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem 1rem;
		padding-block: 0.85rem;
		border-bottom: 1px solid var(--border);
	}
	.dk-rel-left {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}
	.dk-rel-val-line {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.dk-rel-val {
		font-family: var(--font-serif);
		font-size: var(--text-base);
		color: var(--fg-1);
	}
	.dk-rel-badge {
		padding: 0.1rem 0.45rem;
		border-radius: var(--radius-pill);
		background: var(--paper-warm);
		font-family: var(--font-mono);
		font-size: 10.5px;
		text-transform: uppercase;
		letter-spacing: var(--tracking-label);
		color: var(--fg-2);
	}
	.dk-rel-note {
		margin: 0;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-muted);
	}
	.dk-rel-actions {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
</style>
