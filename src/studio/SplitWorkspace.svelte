<script lang="ts">
	import type { Snippet } from 'svelte';
	import InspectorSheet from './InspectorSheet.svelte';

	interface Props {
		/** Whether an item is currently selected for the right-hand detail pane */
		hasSelection?: boolean;
		/** Title shown on the mobile/tablet slide-over sheet when `hasSelection` is true */
		detailTitle?: string;
		detailSubtitle?: string;
		/** Width of the pinned master pane on desktop (`>= 64rem`) */
		masterWidth?: string;
		emptyTitle?: string;
		emptyDescription?: string;
		onClearSelection?: () => void;
		masterHeader?: Snippet;
		master: Snippet;
		detail: Snippet;
		empty?: Snippet;
	}

	let {
		hasSelection = false,
		detailTitle = 'Details',
		detailSubtitle,
		masterWidth = '25rem',
		emptyTitle = 'Select an item to inspect',
		emptyDescription = 'Use ↑ / ↓ or J / K to step through the list without losing your place.',
		onClearSelection,
		masterHeader,
		master,
		detail,
		empty
	}: Props = $props();

	let innerWidth = $state(1280);
	const isCompact = $derived(innerWidth < 1024);
	let mobileSheetOpen = $derived(isCompact && hasSelection);
</script>

<svelte:window bind:innerWidth />

<div class="dk-split-workspace" style="--dk-master-width: {masterWidth}">
	<section class="dk-split-master" aria-label="Items list">
		{#if masterHeader}
			<div class="dk-split-master-head">
				{@render masterHeader()}
			</div>
		{/if}
		<div class="dk-split-master-body">
			{@render master()}
		</div>
	</section>

	{#if !isCompact}
		<section class="dk-split-detail" aria-label="Selected item details">
			{#if hasSelection}
				{@render detail()}
			{:else if empty}
				{@render empty()}
			{:else}
				<div class="dk-split-empty">
					<p class="dk-split-empty-title">{emptyTitle}</p>
					<p class="dk-split-empty-desc">{emptyDescription}</p>
				</div>
			{/if}
		</section>
	{:else if hasSelection}
		<InspectorSheet
			open={mobileSheetOpen}
			title={detailTitle}
			subtitle={detailSubtitle}
			onClose={() => onClearSelection?.()}
		>
			{@render detail()}
		</InspectorSheet>
	{/if}
</div>

<style>
	.dk-split-workspace {
		display: grid;
		grid-template-columns: 1fr;
		height: 100%;
		min-height: 0;
		background: var(--bg);
	}
	@media (min-width: 64rem) {
		.dk-split-workspace {
			grid-template-columns: var(--dk-master-width, 25rem) minmax(0, 1fr);
		}
	}
	.dk-split-master {
		display: flex;
		flex-direction: column;
		min-height: 0;
		border-right: 1px solid var(--border);
		background: var(--bg);
	}
	.dk-split-master-head {
		flex: none;
	}
	.dk-split-master-body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
	}
	.dk-split-detail {
		min-height: 0;
		overflow-y: auto;
		background: var(--bg);
	}
	.dk-split-empty {
		height: 100%;
		min-height: 18rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.35rem;
		padding: 2rem;
		text-align: center;
		font-family: var(--font-ui);
	}
	.dk-split-empty-title {
		margin: 0;
		font-family: var(--font-display);
		font-size: 1.25rem;
		color: var(--fg-2);
	}
	.dk-split-empty-desc {
		margin: 0;
		max-width: 22rem;
		font-size: 13px;
		color: var(--fg-muted);
	}
</style>
