<script lang="ts">
	export interface CommandItem {
		id: string;
		title: string;
		subtitle?: string;
		group?: string;
		shortcut?: string[];
		href?: string;
		keywords?: string;
		onSelect?: () => void | Promise<void>;
	}

	interface Props {
		open?: boolean;
		items?: CommandItem[];
		placeholder?: string;
		listenGlobalShortcut?: boolean;
		onSearch?: (query: string) => Promise<CommandItem[]>;
	}

	let {
		open = $bindable(false),
		items = [],
		placeholder = 'Jump to a person, chart, draft, or run an action…',
		listenGlobalShortcut = true,
		onSearch
	}: Props = $props();

	let dialogEl = $state<HTMLDialogElement | null>(null);
	let inputEl = $state<HTMLInputElement | null>(null);
	let query = $state('');
	let remoteItems = $state<CommandItem[]>([]);
	let loading = $state(false);
	let activeIndex = $state(0);

	const filteredLocal = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return items;
		const terms = q.split(/\s+/);
		return items.filter((item) => {
			const hay = `${item.title} ${item.subtitle ?? ''} ${item.group ?? ''} ${item.keywords ?? ''}`.toLowerCase();
			return terms.every((t) => hay.includes(t));
		});
	});

	const combined = $derived.by(() => {
		const seen = new Set<string>();
		const out: CommandItem[] = [];
		for (const item of [...filteredLocal, ...remoteItems]) {
			if (seen.has(item.id)) continue;
			seen.add(item.id);
			out.push(item);
		}
		return out;
	});

	const grouped = $derived.by(() => {
		const map = new Map<string, { item: CommandItem; flatIndex: number }[]>();
		combined.forEach((item, flatIndex) => {
			const g = item.group ?? 'Actions & Navigation';
			const arr = map.get(g) ?? [];
			arr.push({ item, flatIndex });
			map.set(g, arr);
		});
		return [...map.entries()];
	});

	$effect(() => {
		if (!dialogEl) return;
		if (open && !dialogEl.open) {
			dialogEl.showModal();
			activeIndex = 0;
			queueMicrotask(() => inputEl?.focus());
		} else if (!open && dialogEl.open) {
			dialogEl.close();
		}
	});

	$effect(() => {
		if (!listenGlobalShortcut || typeof window === 'undefined') return;
		function onKey(e: KeyboardEvent) {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
				e.preventDefault();
				open = !open;
			}
		}
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});

	$effect(() => {
		const q = query.trim();
		if (!open || !onSearch || q.length < 2) {
			remoteItems = [];
			loading = false;
			return;
		}
		let cancelled = false;
		loading = true;
		const t = setTimeout(async () => {
			try {
				const found = await onSearch(q);
				if (!cancelled) remoteItems = found;
			} catch {
				if (!cancelled) remoteItems = [];
			} finally {
				if (!cancelled) loading = false;
			}
		}, 120);
		return () => {
			cancelled = true;
			clearTimeout(t);
		};
	});

	async function activate(item: CommandItem | undefined) {
		if (!item) return;
		open = false;
		query = '';
		if (item.onSelect) {
			await item.onSelect();
			return;
		}
		if (item.href && typeof window !== 'undefined') {
			window.location.assign(item.href);
		}
	}

	function handleInputKeydown(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			if (combined.length) activeIndex = (activeIndex + 1) % combined.length;
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			if (combined.length) activeIndex = (activeIndex - 1 + combined.length) % combined.length;
		} else if (e.key === 'Enter') {
			e.preventDefault();
			activate(combined[activeIndex]);
		}
	}
</script>

<dialog
	bind:this={dialogEl}
	class="dk-cmd-dialog"
	aria-label="Command palette"
	onclose={() => {
		open = false;
		query = '';
	}}
	onclick={(e) => {
		if (e.target === dialogEl) open = false;
	}}
>
	<div class="dk-cmd-head">
		<input
			bind:this={inputEl}
			type="search"
			class="dk-cmd-input"
			{placeholder}
			aria-label={placeholder}
			bind:value={query}
			oninput={() => (activeIndex = 0)}
			onkeydown={handleInputKeydown}
		/>
		<button type="button" class="dk-cmd-esc" onclick={() => (open = false)}>Esc</button>
	</div>

	<div class="dk-cmd-results" role="listbox" aria-label="Matching commands and records">
		{#if combined.length === 0 && !loading}
			<div class="dk-cmd-empty">No matching actions or records for “{query}”.</div>
		{/if}

		{#each grouped as [groupTitle, entries] (groupTitle)}
			<div class="dk-cmd-group">
				<div class="dk-studio-section-label dk-cmd-group-label">{groupTitle}</div>
				{#each entries as { item, flatIndex } (item.id)}
					<button
						type="button"
						role="option"
						aria-selected={flatIndex === activeIndex}
						class="dk-cmd-item {flatIndex === activeIndex ? 'dk-cmd-item-active' : ''}"
						onmouseenter={() => (activeIndex = flatIndex)}
						onclick={() => activate(item)}
					>
						<span class="dk-cmd-item-main">
							<span class="dk-cmd-item-title">{item.title}</span>
							{#if item.subtitle}
								<span class="dk-cmd-item-sub">{item.subtitle}</span>
							{/if}
						</span>
						{#if item.shortcut?.length}
							<span class="dk-cmd-item-keys">
								{#each item.shortcut as k, idx (k + idx)}
									<kbd class="dk-kbd-chip">{k}</kbd>
								{/each}
							</span>
						{/if}
					</button>
				{/each}
			</div>
		{/each}

		{#if loading}
			<div class="dk-cmd-loading">Searching…</div>
		{/if}
	</div>
</dialog>

<style>
	.dk-cmd-dialog {
		margin: min(12vh, 6rem) auto auto;
		width: min(38rem, 94vw);
		max-height: 74dvh;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-lg);
		background: var(--bg);
		box-shadow: var(--shadow-xl);
		padding: 0;
		font-family: var(--font-ui);
		overflow: hidden;
	}
	.dk-cmd-head {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		padding: 0.85rem 1rem;
		border-bottom: 1px solid var(--border);
		background: var(--paper-soft);
	}
	.dk-cmd-input {
		flex: 1;
		border: 0;
		background: transparent;
		font-family: var(--font-ui);
		font-size: 15px;
		color: var(--fg-1);
		outline: none;
	}
	.dk-cmd-esc {
		font-family: var(--font-mono);
		font-size: 11px;
		padding: 0.18rem 0.45rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-xs);
		background: var(--bg);
		color: var(--fg-muted);
		cursor: pointer;
	}
	.dk-cmd-results {
		max-height: calc(74dvh - 3.6rem);
		overflow-y: auto;
		padding: 0.55rem;
	}
	.dk-cmd-group {
		margin-bottom: 0.55rem;
	}
	.dk-cmd-group-label {
		padding: 0.35rem 0.6rem 0.25rem;
	}
	.dk-cmd-item {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.8rem;
		padding: 0.55rem 0.65rem;
		border: 0;
		border-radius: var(--radius-sm);
		background: transparent;
		text-align: left;
		cursor: pointer;
		font-family: var(--font-ui);
	}
	.dk-cmd-item-active {
		background: color-mix(in oklab, var(--primary) 10%, var(--bg));
	}
	.dk-cmd-item-main {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		min-width: 0;
	}
	.dk-cmd-item-title {
		font-size: 13.5px;
		font-weight: 500;
		color: var(--fg-1);
	}
	.dk-cmd-item-sub {
		font-size: 12px;
		color: var(--fg-muted);
	}
	.dk-cmd-item-keys {
		display: inline-flex;
		gap: 0.22rem;
		flex: none;
	}
	.dk-cmd-empty,
	.dk-cmd-loading {
		padding: 1.5rem 1rem;
		text-align: center;
		font-size: 13px;
		color: var(--fg-muted);
	}
</style>
