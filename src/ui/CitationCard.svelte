<script lang="ts">
	interface Props {
		kind?: 'chart' | 'guide' | 'piece';
		title: string;
		claim?: string;
		source?: string;
		vintage?: string;
		stage?: string;
		href: string;
		ctaLabel?: string;
	}

	let {
		kind = 'chart',
		title,
		claim,
		source,
		vintage,
		stage,
		href,
		ctaLabel
	}: Props = $props();

	const badge = $derived(
		kind === 'chart'
			? 'Commons chart'
			: kind === 'guide'
				? stage ?? 'Theme guide'
				: 'Journal'
	);
	const resolvedCta = $derived(
		ctaLabel ?? (kind === 'chart' ? 'Open interactive chart ↗' : 'Read in the Journal →')
	);
</script>

<aside class="dk-cite-card" aria-label="{badge}: {title}">
	<div class="dk-cite-top">
		<span class="label">{badge}</span>
		{#if vintage}
			<span class="dk-cite-vintage">@{vintage}</span>
		{/if}
	</div>
	<div class="dk-cite-title">{claim ?? title}</div>
	{#if claim && title && claim !== title}
		<p class="dk-cite-sub">{title}</p>
	{/if}
	{#if source}
		<p class="dk-cite-source">Source: {source}</p>
	{/if}
	<a {href} class="dk-cite-link">{resolvedCta}</a>
</aside>

<style>
	.dk-cite-card {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		padding: 0.85rem 1rem;
		max-width: 22rem;
		background: var(--bg);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-md);
	}
	.dk-cite-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}
	.dk-cite-vintage {
		font-family: var(--font-mono);
		font-size: 11px;
		color: var(--fg-muted);
	}
	.dk-cite-title {
		font-family: var(--font-display);
		font-size: 1.05rem;
		line-height: 1.25;
		color: var(--fg-1);
	}
	.dk-cite-sub {
		margin: 0;
		font-family: var(--font-serif);
		font-size: var(--text-xs);
		color: var(--fg-2);
	}
	.dk-cite-source {
		margin: 0;
		font-family: var(--font-mono);
		font-size: 11px;
		color: var(--fg-muted);
	}
	.dk-cite-link {
		margin-top: 0.2rem;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		font-weight: 500;
		color: var(--link);
		text-decoration: none;
	}
	.dk-cite-link:hover {
		text-decoration: underline;
	}
</style>
