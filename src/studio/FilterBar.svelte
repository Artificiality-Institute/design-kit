<script lang="ts">
	import type { Snippet } from 'svelte';
	import SegmentedControl, { type SegmentOption } from './SegmentedControl.svelte';

	interface Props {
		query?: string;
		searchPlaceholder?: string;
		showSearch?: boolean;
		segments?: SegmentOption[];
		activeSegment?: string;
		onSegmentChange?: (value: string) => void;
		filters?: Snippet;
		actions?: Snippet;
	}

	let {
		query = $bindable(''),
		searchPlaceholder = 'Filter…',
		showSearch = true,
		segments = [],
		activeSegment = $bindable(''),
		onSegmentChange,
		filters,
		actions
	}: Props = $props();
</script>

<div class="dk-filter-bar">
	{#if segments.length > 0}
		<SegmentedControl
			options={segments}
			bind:value={activeSegment}
			size="sm"
			onChange={onSegmentChange}
		/>
	{/if}

	{#if showSearch}
		<div class="dk-filter-search">
			<input
				type="search"
				aria-label={searchPlaceholder}
				placeholder={searchPlaceholder}
				class="dk-filter-input"
				bind:value={query}
			/>
			{#if query}
				<button
					type="button"
					class="dk-filter-clear"
					aria-label="Clear filter"
					onclick={() => (query = '')}
				>
					×
				</button>
			{/if}
		</div>
	{/if}

	{#if filters}
		<div class="dk-filter-slot">
			{@render filters()}
		</div>
	{/if}

	{#if actions}
		<div class="dk-filter-actions">
			{@render actions()}
		</div>
	{/if}
</div>

<style>
	.dk-filter-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem;
		padding: 0.65rem 1rem;
		background: var(--bg);
		border-bottom: 1px solid var(--border);
		font-family: var(--font-ui);
	}
	.dk-filter-search {
		position: relative;
		display: flex;
		align-items: center;
		flex: 1 1 11rem;
		max-width: 20rem;
	}
	.dk-filter-input {
		width: 100%;
		padding: 0.36rem 1.8rem 0.36rem 0.68rem;
		font-family: var(--font-ui);
		font-size: 13px;
		color: var(--fg-1);
		background: var(--paper-soft);
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
	}
	.dk-filter-input:focus {
		background: var(--bg);
		border-color: var(--primary);
	}
	.dk-filter-clear {
		position: absolute;
		right: 0.35rem;
		border: 0;
		background: transparent;
		color: var(--fg-muted);
		font-size: 15px;
		line-height: 1;
		padding: 0.15rem 0.3rem;
		cursor: pointer;
	}
	.dk-filter-slot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.45rem;
	}
	.dk-filter-actions {
		margin-left: auto;
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
</style>
