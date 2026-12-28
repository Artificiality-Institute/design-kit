<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		eyebrow?: string;
		title: string;
		subtitle?: string;
		meta?: string;
		href?: string;
		actions?: Snippet;
	}

	let { eyebrow, title, subtitle, meta, href, actions }: Props = $props();
</script>

<div class="dk-record-row">
	<div class="dk-record-main">
		{#if eyebrow}
			<div class="label">{eyebrow}</div>
		{/if}
		{#if href}
			<a {href} class="lf-quiet dk-record-title">{title}</a>
		{:else}
			<div class="dk-record-title">{title}</div>
		{/if}
		{#if subtitle}
			<p class="dk-record-sub">{subtitle}</p>
		{/if}
	</div>
	<div class="dk-record-side">
		{#if meta}
			<span class="dk-record-meta">{meta}</span>
		{/if}
		{#if actions}
			{@render actions()}
		{/if}
	</div>
</div>

<style>
	.dk-record-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem 1.25rem;
		padding-block: 0.9rem;
		border-bottom: 1px solid var(--border);
	}
	.dk-record-main {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		min-width: 0;
	}
	.dk-record-title {
		font-family: var(--font-serif);
		font-size: var(--text-base);
		font-weight: 600;
		color: var(--fg-1);
	}
	.dk-record-sub {
		margin: 0;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-2);
	}
	.dk-record-side {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.dk-record-meta {
		font-family: var(--font-mono);
		font-size: 11.5px;
		color: var(--fg-muted);
	}
</style>
