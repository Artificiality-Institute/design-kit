<script lang="ts">
	import type { Snippet } from 'svelte';
	import Wordmark from './Wordmark.svelte';

	interface Props {
		property?: string;
		href?: string;
		contextLabel?: string;
		right?: Snippet;
	}

	let { property, href = '/', contextLabel, right }: Props = $props();
</script>

<header class="dk-min-header pt-safe">
	<div class="dk-min-inner">
		<div class="dk-min-left">
			<a {href} class="dk-min-brand">
				<Wordmark {property} />
			</a>
			{#if contextLabel}
				<span class="label dk-min-context">{contextLabel}</span>
			{/if}
		</div>
		{#if right}
			<div class="dk-min-right">
				{@render right()}
			</div>
		{/if}
	</div>
</header>

<style>
	.dk-min-header {
		background: var(--bg);
		border-bottom: 1px solid var(--border);
	}
	.dk-min-inner {
		max-width: var(--container);
		margin-inline: auto;
		padding: 0.85rem 18px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem 1.25rem;
	}
	@media (min-width: 40rem) {
		.dk-min-inner {
			padding-inline: 2rem;
		}
	}
	.dk-min-left {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.5rem 0.9rem;
	}
	.dk-min-brand {
		color: inherit;
		text-decoration: none;
	}
	.dk-min-right {
		display: flex;
		align-items: center;
		gap: 0.85rem;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-2);
	}
</style>
