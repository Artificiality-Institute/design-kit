<script module lang="ts">
	export interface StudioColumn {
		key: string;
		label: string;
		align?: 'left' | 'right';
		width?: string;
	}
</script>

<script lang="ts" generics="T extends { id: string }">
	import type { Snippet } from 'svelte';
	import { attachShortcuts } from './shortcuts.svelte.js';

	interface Props {
		items: T[];
		columns?: StudioColumn[];
		selectedId?: string | null;
		enableKeyboard?: boolean;
		emptyMessage?: string;
		onSelect?: (item: T) => void;
		onOpen?: (item: T) => void;
		cells?: Snippet<[T]>;
		mobileCard?: Snippet<[T, boolean]>;
	}

	let {
		items,
		columns = [],
		selectedId = $bindable<string | null>(null),
		enableKeyboard = true,
		emptyMessage = 'Nothing here right now.',
		onSelect,
		onOpen,
		cells,
		mobileCard
	}: Props = $props();

	function moveSelection(delta: number) {
		if (!items.length) return;
		const curIdx = items.findIndex((i) => i.id === selectedId);
		const nextIdx =
			curIdx < 0
				? delta > 0
					? 0
					: items.length - 1
				: Math.max(0, Math.min(items.length - 1, curIdx + delta));
		const next = items[nextIdx];
		if (next) {
			selectedId = next.id;
			onSelect?.(next);
		}
	}

	$effect(() => {
		if (!enableKeyboard) return;
		return attachShortcuts(() => [
			{ key: 'j', description: 'Select next row', handler: () => moveSelection(1) },
			{ key: 'ArrowDown', description: 'Select next row', handler: () => moveSelection(1) },
			{ key: 'k', description: 'Select previous row', handler: () => moveSelection(-1) },
			{ key: 'ArrowUp', description: 'Select previous row', handler: () => moveSelection(-1) },
			{
				key: 'Enter',
				description: 'Open selected item',
				handler: () => {
					const found = items.find((i) => i.id === selectedId);
					if (found) (onOpen ?? onSelect)?.(found);
				}
			}
		]);
	});
</script>

{#if items.length === 0}
	<div class="dk-list-empty">{emptyMessage}</div>
{:else}
	{#if columns.length > 0 && cells}
		<div class="dk-list-desktop">
			<table class="dk-studio-table">
				<thead>
					<tr>
						{#each columns as col (col.key)}
							<th
								style={col.width ? `width: ${col.width}` : undefined}
								class={col.align === 'right' ? 'dk-align-right' : ''}
							>
								{col.label}
							</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each items as item (item.id)}
						<tr
							class="dk-studio-row {item.id === selectedId ? 'dk-studio-row-active' : ''}"
							aria-selected={item.id === selectedId}
							tabindex="0"
							onclick={() => {
								selectedId = item.id;
								onSelect?.(item);
							}}
							onkeydown={(e) => {
								if (e.key === 'Enter' || e.key === ' ') {
									e.preventDefault();
									selectedId = item.id;
									(onOpen ?? onSelect)?.(item);
								}
							}}
						>
							{@render cells(item)}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}

	{#if mobileCard}
		<ul class="dk-list-cards {columns.length > 0 && cells ? 'dk-cards-mobile-only' : ''}">
			{#each items as item (item.id)}
				<li>
					<button
						type="button"
						class="dk-card-row {item.id === selectedId ? 'dk-card-row-active' : ''}"
						onclick={() => {
							selectedId = item.id;
							onSelect?.(item);
						}}
					>
						{@render mobileCard(item, item.id === selectedId)}
					</button>
				</li>
			{/each}
		</ul>
	{/if}
{/if}

<style>
	.dk-list-empty {
		padding: 2.5rem 1.25rem;
		text-align: center;
		font-family: var(--font-ui);
		font-size: 13.5px;
		color: var(--fg-muted);
	}
	.dk-studio-table {
		width: 100%;
		border-collapse: collapse;
		font-family: var(--font-ui);
		font-size: 13.5px;
		font-variant-numeric: tabular-nums;
	}
	.dk-studio-table th {
		position: sticky;
		top: 0;
		z-index: 5;
		padding: 0.55rem 0.9rem;
		text-align: left;
		font-family: var(--font-mono);
		font-size: 11px;
		font-weight: 500;
		letter-spacing: var(--tracking-label);
		text-transform: uppercase;
		color: var(--fg-muted);
		background: var(--paper-soft);
		border-bottom: 1px solid var(--border);
	}
	.dk-align-right {
		text-align: right !important;
	}
	.dk-studio-row {
		border-bottom: 1px solid var(--border);
		cursor: pointer;
		transition: background var(--duration-fast) var(--ease-out);
	}
	.dk-studio-row :global(td) {
		padding: 0.68rem 0.9rem;
		vertical-align: middle;
	}
	.dk-studio-row:hover {
		background: var(--paper-soft);
	}
	.dk-studio-row-active {
		background: color-mix(in oklab, var(--primary) 8%, var(--bg));
	}
	.dk-list-cards {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
	}
	.dk-card-row {
		width: 100%;
		min-height: 48px;
		padding: 0.8rem 1rem;
		border: 0;
		border-bottom: 1px solid var(--border);
		background: var(--bg);
		color: var(--fg-1);
		font-family: var(--font-ui);
		font-size: 13.5px;
		text-align: left;
		cursor: pointer;
	}
	.dk-card-row:hover {
		background: var(--paper-soft);
	}
	.dk-card-row-active {
		background: color-mix(in oklab, var(--primary) 9%, var(--bg));
		box-shadow: inset 3px 0 0 var(--primary);
	}
	@media (max-width: 47.99rem) {
		.dk-list-desktop:has(+ .dk-cards-mobile-only) {
			display: none;
		}
	}
	@media (min-width: 48rem) {
		.dk-cards-mobile-only {
			display: none;
		}
	}
</style>
