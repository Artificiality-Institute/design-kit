<script lang="ts">
	import { safeDiscussionHref } from './safeFormat.js';

	export interface LinkPreviewData {
		kind?: 'journal' | 'commons' | 'video' | 'external';
		href: string;
		title: string;
		subtitle?: string;
		domain?: string;
		meta?: string;
		vintage?: string;
	}

	interface Props {
		preview: LinkPreviewData;
	}

	let { preview }: Props = $props();

	const safeHref = $derived(safeDiscussionHref(preview.href));
	const badge = $derived(
		preview.kind === 'journal'
			? 'The Journal'
			: preview.kind === 'commons'
				? 'Our Lives with AI · Chart'
				: preview.kind === 'video'
					? 'Session recording'
					: preview.domain ?? 'Referenced link'
	);
	const isInternal = $derived(
		preview.kind === 'journal' || preview.kind === 'commons' || preview.kind === 'video'
	);
</script>

{#if safeHref}
	<a
		href={safeHref}
		class="dk-link-card {isInternal ? 'dk-link-card-house' : ''}"
		rel={preview.kind === 'external' ? 'noopener noreferrer' : undefined}
	>
		<div class="dk-link-top">
			<span class="label">{badge}</span>
			{#if preview.vintage}
				<span class="dk-link-meta">@{preview.vintage}</span>
			{:else if preview.meta}
				<span class="dk-link-meta">{preview.meta}</span>
			{/if}
		</div>
		<div class="dk-link-title">{preview.title}</div>
		{#if preview.subtitle}
			<p class="dk-link-sub">{preview.subtitle}</p>
		{/if}
	</a>
{/if}

<style>
	.dk-link-card {
		display: flex;
		flex-direction: column;
		gap: 0.28rem;
		margin-top: 0.75rem;
		padding: 0.8rem 0.95rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--paper-soft);
		text-decoration: none;
		color: var(--fg-1);
		transition: border-color var(--duration-fast) var(--ease-out);
	}
	.dk-link-card:hover {
		border-color: var(--border-strong);
	}
	.dk-link-card-house {
		border-left: 3px solid var(--primary);
		background: var(--bg);
	}
	.dk-link-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}
	.dk-link-meta {
		font-family: var(--font-mono);
		font-size: 11px;
		color: var(--fg-muted);
	}
	.dk-link-title {
		font-family: var(--font-display);
		font-size: 1.05rem;
		line-height: 1.25;
		color: var(--fg-1);
	}
	.dk-link-sub {
		margin: 0;
		font-family: var(--font-serif);
		font-size: var(--text-xs);
		color: var(--fg-2);
	}
</style>
