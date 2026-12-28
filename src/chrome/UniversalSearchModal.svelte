<script lang="ts">
	export interface SearchResultItem {
		id: string;
		title: string;
		href: string;
		excerpt?: string;
		group: 'journal' | 'themes' | 'commons' | 'talks' | 'discussions' | string;
		meta?: string;
	}

	export interface PagefindSource {
		group: string;
		bundlePath: string;
		baseUrl?: string;
	}

	const GROUP_LABELS: Record<string, string> = {
		journal: 'Essays & Research',
		themes: 'Themes & Living Books',
		commons: 'Charts & Datasets',
		talks: 'Talks & Sessions',
		discussions: 'Member Discussions'
	};

	interface Props {
		open?: boolean;
		enableShortcut?: boolean;
		placeholder?: string;
		pagefindSources?: PagefindSource[];
		searchFn?: (query: string) => Promise<SearchResultItem[]>;
		memberSearchFn?: (query: string) => Promise<SearchResultItem[]>;
		onNavigate?: (href: string) => void;
	}

	let {
		open = $bindable(false),
		enableShortcut = true,
		placeholder = 'Search essays, theme guides, charts, talks, and your discussions…',
		pagefindSources = [],
		searchFn,
		memberSearchFn,
		onNavigate
	}: Props = $props();

	let dialogEl = $state<HTMLDialogElement | null>(null);
	let inputEl = $state<HTMLInputElement | null>(null);
	let query = $state('');
	let loading = $state(false);
	let results = $state<SearchResultItem[]>([]);
	let activeIndex = $state(0);
	let triggerEl: HTMLElement | null = null;
	const pagefindCache = new Map<string, any>();

	$effect(() => {
		if (!dialogEl) return;
		if (open && !dialogEl.open) {
			triggerEl = (typeof document !== 'undefined' && (document.activeElement as HTMLElement)) || null;
			dialogEl.showModal();
			queueMicrotask(() => inputEl?.focus());
		} else if (!open && dialogEl.open) {
			dialogEl.close();
			triggerEl?.focus?.();
		}
	});

	$effect(() => {
		if (!enableShortcut || typeof window === 'undefined') return;
		function onKey(e: KeyboardEvent) {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
				e.preventDefault();
				open = !open;
			}
		}
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});

	async function queryPagefind(q: string): Promise<SearchResultItem[]> {
		if (!pagefindSources.length) return [];
		const collected: SearchResultItem[] = [];
		for (const src of pagefindSources) {
			try {
				let pf = pagefindCache.get(src.bundlePath);
				if (!pf) {
					const modUrl = `${src.bundlePath.replace(/\/$/, '')}/pagefind.js`;
					pf = await import(/* @vite-ignore */ modUrl);
					if (src.baseUrl && pf.options) {
						await pf.options({ baseUrl: src.baseUrl });
					}
					pagefindCache.set(src.bundlePath, pf);
				}
				const res = await pf.search(q);
				const top = await Promise.all(
					(res?.results ?? []).slice(0, 5).map((r: any) => r.data())
				);
				for (const item of top) {
					collected.push({
						id: `${src.group}:${item.url}`,
						title: item.meta?.title ?? item.url,
						href: item.url,
						excerpt: item.excerpt?.replace(/<[^>]+>/g, ''),
						group: src.group,
						meta: item.meta?.kind ?? undefined
					});
				}
			} catch {
				// Graceful degradation if a public index bundle is unavailable offline
			}
		}
		return collected;
	}

	$effect(() => {
		const trimmed = query.trim();
		if (!open || trimmed.length < 2) {
			results = [];
			activeIndex = 0;
			loading = false;
			return;
		}
		let cancelled = false;
		loading = true;
		const timer = setTimeout(async () => {
			try {
				const [pubCustom, pfItems, memberItems] = await Promise.all([
					searchFn ? searchFn(trimmed) : Promise.resolve([]),
					queryPagefind(trimmed),
					memberSearchFn ? memberSearchFn(trimmed) : Promise.resolve([])
				]);
				if (!cancelled) {
					results = [...pubCustom, ...pfItems, ...memberItems];
					activeIndex = 0;
				}
			} finally {
				if (!cancelled) loading = false;
			}
		}, 150);
		return () => {
			cancelled = true;
			clearTimeout(timer);
		};
	});

	const grouped = $derived.by(() => {
		const map = new Map<string, Array<{ item: SearchResultItem; flatIndex: number }>>();
		results.forEach((item, idx) => {
			const list = map.get(item.group) ?? [];
			list.push({ item, flatIndex: idx });
			map.set(item.group, list);
		});
		return [...map.entries()];
	});

	function selectItem(item: SearchResultItem) {
		open = false;
		if (onNavigate) {
			onNavigate(item.href);
		} else if (typeof window !== 'undefined') {
			window.location.assign(item.href);
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (!results.length) return;
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			activeIndex = (activeIndex + 1) % results.length;
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			activeIndex = (activeIndex - 1 + results.length) % results.length;
		} else if (e.key === 'Enter' && results[activeIndex]) {
			e.preventDefault();
			selectItem(results[activeIndex]);
		}
	}
</script>

<dialog
	bind:this={dialogEl}
	class="dk-search-dialog"
	aria-label="Search across the Artificiality Institute"
	onclose={() => (open = false)}
	onclick={(e) => {
		if (e.target === dialogEl) open = false;
	}}
>
	<div class="dk-search-box">
		<div class="dk-search-bar">
			<input
				bind:this={inputEl}
				type="search"
				class="dk-search-input"
				bind:value={query}
				{placeholder}
				aria-label="Search query"
				onkeydown={handleKeydown}
			/>
			<button type="button" class="dk-search-esc" onclick={() => (open = false)}>Esc</button>
		</div>

		<div class="dk-search-body" role="listbox" aria-label="Search results">
			{#if query.trim().length < 2}
				<p class="dk-search-empty">
					Type at least two letters to search across the Journal, the Commons, and any member
					discussions you belong to.
				</p>
			{:else if loading && results.length === 0}
				<p class="dk-search-empty">Searching…</p>
			{:else if results.length === 0}
				<p class="dk-search-empty">Nothing matched “{query.trim()}”.</p>
			{:else}
				{#each grouped as [groupKey, entries] (groupKey)}
					<div class="dk-search-group">
						<div class="label dk-search-group-label">{GROUP_LABELS[groupKey] ?? groupKey}</div>
						<ul class="dk-search-list">
							{#each entries as { item, flatIndex } (item.id)}
								<li>
									<a
										href={item.href}
										role="option"
										aria-selected={flatIndex === activeIndex}
										class="dk-search-item {flatIndex === activeIndex ? 'dk-search-item-active' : ''}"
										onmouseenter={() => (activeIndex = flatIndex)}
										onclick={(e) => {
											if (onNavigate) {
												e.preventDefault();
												selectItem(item);
											} else {
												open = false;
											}
										}}
									>
										<div class="dk-search-item-top">
											<span class="dk-search-item-title">{item.title}</span>
											{#if item.meta}
												<span class="dk-search-item-meta">{item.meta}</span>
											{/if}
										</div>
										{#if item.excerpt}
											<p class="dk-search-item-excerpt">{item.excerpt}</p>
										{/if}
									</a>
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			{/if}
		</div>
	</div>
</dialog>

<style>
	.dk-search-dialog {
		margin: 8vh auto auto;
		width: min(40rem, calc(100vw - 24px));
		max-height: 80vh;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-lg);
		background: var(--bg);
		box-shadow: var(--shadow-xl);
		overflow: hidden;
	}
	.dk-search-box {
		display: flex;
		flex-direction: column;
		max-height: 80vh;
	}
	.dk-search-bar {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.85rem 1rem;
		border-bottom: 1px solid var(--border);
		background: var(--paper-pure);
	}
	.dk-search-input {
		flex: 1;
		border: 0;
		background: transparent;
		font-family: var(--font-serif);
		font-size: var(--text-base);
		color: var(--fg-1);
		outline: none;
	}
	.dk-search-esc {
		padding: 0.2rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-xs);
		background: var(--paper-soft);
		font-family: var(--font-mono);
		font-size: 11px;
		color: var(--fg-muted);
		cursor: pointer;
	}
	.dk-search-body {
		overflow-y: auto;
		padding: 0.75rem 1rem 1rem;
	}
	.dk-search-empty {
		margin: 0.75rem 0;
		font-family: var(--font-ui);
		font-size: var(--text-sm);
		color: var(--fg-muted);
	}
	.dk-search-group + .dk-search-group {
		margin-top: 1rem;
	}
	.dk-search-group-label {
		margin-bottom: 0.35rem;
	}
	.dk-search-list {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.dk-search-item {
		display: block;
		padding: 0.55rem 0.65rem;
		border-radius: var(--radius-sm);
		text-decoration: none;
		color: var(--fg-1);
	}
	.dk-search-item-active,
	.dk-search-item:hover {
		background: var(--paper-warm);
	}
	.dk-search-item-top {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.75rem;
	}
	.dk-search-item-title {
		font-family: var(--font-serif);
		font-size: 15.5px;
		font-weight: 600;
		color: var(--fg-1);
	}
	.dk-search-item-meta {
		font-family: var(--font-mono);
		font-size: 10.5px;
		text-transform: uppercase;
		letter-spacing: var(--tracking-label);
		color: var(--fg-muted);
	}
	.dk-search-item-excerpt {
		margin: 0.2rem 0 0;
		font-family: var(--font-ui);
		font-size: 13px;
		line-height: 1.4;
		color: var(--fg-2);
		display: -webkit-box;
		line-clamp: 2;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
</style>
