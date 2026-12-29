<script lang="ts">
	import { isTypingTarget } from './shortcuts.svelte.js';

	export interface ShortcutLegendItem {
		keys: string[];
		description: string;
		group?: string;
	}

	const DEFAULT_ITEMS: ShortcutLegendItem[] = [
		{ group: 'Global', keys: ['⌘', 'K'], description: 'Jump to anything or run an action' },
		{ group: 'Global', keys: ['⌘', '\\'], description: 'Collapse or expand the left sidebar' },
		{ group: 'Global', keys: ['⌘', 'Z'], description: 'Undo the last reversible action' },
		{ group: 'Global', keys: ['?'], description: 'Show or hide keyboard shortcuts' },
		{ group: 'Lists & Queues', keys: ['J'], description: 'Select next row' },
		{ group: 'Lists & Queues', keys: ['K'], description: 'Select previous row' },
		{ group: 'Lists & Queues', keys: ['↵'], description: 'Open selected item in inspector' },
		{ group: 'Lists & Queues', keys: ['Esc'], description: 'Close inspector or active sheet' },
		{ group: 'Triage', keys: ['A'], description: 'Approve current item' },
		{ group: 'Triage', keys: ['H'], description: 'Hold / defer current item' },
		{ group: 'Triage', keys: ['X'], description: 'Dismiss current item' }
	];

	interface Props {
		open?: boolean;
		items?: ShortcutLegendItem[];
		listenQuestionMark?: boolean;
	}

	let {
		open = $bindable(false),
		items = DEFAULT_ITEMS,
		listenQuestionMark = true
	}: Props = $props();

	let dialogEl = $state<HTMLDialogElement | null>(null);

	const groups = $derived.by(() => {
		const map = new Map<string, ShortcutLegendItem[]>();
		for (const item of items) {
			const g = item.group ?? 'Shortcuts';
			const arr = map.get(g) ?? [];
			arr.push(item);
			map.set(g, arr);
		}
		return [...map.entries()];
	});

	$effect(() => {
		if (!dialogEl) return;
		if (open && !dialogEl.open) dialogEl.showModal();
		else if (!open && dialogEl.open) dialogEl.close();
	});

	$effect(() => {
		if (!listenQuestionMark || typeof window === 'undefined') return;
		function onKey(e: KeyboardEvent) {
			if (e.metaKey || e.ctrlKey || e.altKey) return;
			if (isTypingTarget(e.target)) return;
			if (e.key === '?') {
				e.preventDefault();
				open = !open;
			}
		}
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});
</script>

<dialog
	bind:this={dialogEl}
	class="dk-shortcut-dialog"
	aria-label="Keyboard shortcuts"
	onclose={() => (open = false)}
	onclick={(e) => {
		if (e.target === dialogEl) open = false;
	}}
>
	<div class="dk-shortcut-head">
		<h2 class="dk-shortcut-title">Keyboard shortcuts</h2>
		<button type="button" class="dk-shortcut-close" onclick={() => (open = false)}>Esc</button>
	</div>
	<div class="dk-shortcut-grid">
		{#each groups as [groupName, list] (groupName)}
			<section class="dk-shortcut-section">
				<h3 class="dk-shortcut-group">{groupName}</h3>
				<ul class="dk-shortcut-list">
					{#each list as row (row.description)}
						<li class="dk-shortcut-row">
							<span class="dk-shortcut-desc">{row.description}</span>
							<span class="dk-shortcut-keys">
								{#each row.keys as k, idx (k + idx)}
									<kbd class="dk-kbd-chip">{k}</kbd>
								{/each}
							</span>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
</dialog>

<style>
	.dk-shortcut-dialog {
		width: min(34rem, 92vw);
		max-height: 84dvh;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-lg);
		background: var(--bg);
		box-shadow: var(--shadow-xl);
		padding: 0;
		font-family: var(--font-ui);
	}
	.dk-shortcut-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1rem 1.25rem;
		border-bottom: 1px solid var(--border);
	}
	.dk-shortcut-title {
		font-family: var(--font-display);
		font-size: 1.35rem;
	}
	.dk-shortcut-close {
		font-family: var(--font-mono);
		font-size: 11px;
		padding: 0.2rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-xs);
		background: var(--paper-soft);
		color: var(--fg-muted);
		cursor: pointer;
	}
	.dk-shortcut-grid {
		padding: 1.1rem 1.25rem 1.35rem;
		display: grid;
		gap: 1.15rem;
	}
	.dk-shortcut-group {
		font-family: var(--font-mono);
		font-size: 11px;
		letter-spacing: var(--tracking-label);
		text-transform: uppercase;
		color: var(--fg-muted);
		margin-bottom: 0.45rem;
	}
	.dk-shortcut-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}
	.dk-shortcut-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		font-size: 13px;
		color: var(--fg-1);
		padding-block: 0.18rem;
	}
	.dk-shortcut-keys {
		display: inline-flex;
		gap: 0.25rem;
	}
</style>
