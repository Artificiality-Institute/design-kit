<script lang="ts">
	import type { Snippet } from 'svelte';
	import WorkspaceSwitcher, { type StudioAppLink } from './WorkspaceSwitcher.svelte';
	import ToastStack from './ToastStack.svelte';
	import ShortcutSheet, { type ShortcutLegendItem } from './ShortcutSheet.svelte';

	export interface StudioNavItem {
		href: string;
		label: string;
		badge?: number;
		exact?: boolean;
		external?: boolean;
	}

	export interface StudioNavSection {
		id: string;
		label?: string;
		collapsible?: boolean;
		items: StudioNavItem[];
	}

	interface Props {
		appId: string;
		appTitle?: string;
		apps?: StudioAppLink[];
		currentPath: string;
		sections: StudioNavSection[];
		accountName?: string | null;
		accountRole?: string | null;
		logoutAction?: string | null;
		collapsed?: boolean;
		shortcutItems?: ShortcutLegendItem[];
		onOpenCommandPalette?: () => void;
		scopePicker?: Snippet;
		railFooter?: Snippet;
		topBar?: Snippet;
		children: Snippet;
	}

	let {
		appId,
		appTitle,
		apps,
		currentPath,
		sections,
		accountName = null,
		accountRole = null,
		logoutAction = '/auth/logout',
		collapsed = $bindable(false),
		shortcutItems,
		onOpenCommandPalette,
		scopePicker,
		railFooter,
		topBar,
		children
	}: Props = $props();

	let drawerEl = $state<HTMLDialogElement | null>(null);
	let shortcutsOpen = $state(false);
	let closedGroups = $state<Record<string, boolean>>({});

	function isActive(item: StudioNavItem): boolean {
		if (!item.href.startsWith('/')) return false;
		const cleanHref = item.href.split('?')[0];
		if (item.exact || cleanHref === '/') return currentPath === cleanHref;
		return currentPath === cleanHref || currentPath.startsWith(`${cleanHref}/`);
	}

	function toggleGroup(id: string) {
		closedGroups = { ...closedGroups, [id]: !closedGroups[id] };
	}

	function openMobileDrawer() {
		drawerEl?.showModal();
	}

	function closeMobileDrawer() {
		if (drawerEl?.open) drawerEl.close();
	}

	$effect(() => {
		if (typeof window === 'undefined') return;
		function onKey(e: KeyboardEvent) {
			if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
				e.preventDefault();
				collapsed = !collapsed;
			}
		}
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});
</script>

{#snippet railContent(isMobile: boolean)}
	<div class="dk-rail-top">
		<WorkspaceSwitcher currentAppId={appId} currentAppTitle={appTitle} {apps} />

		{#if onOpenCommandPalette}
			<button
				type="button"
				class="dk-rail-cmd"
				onclick={() => {
					if (isMobile) closeMobileDrawer();
					onOpenCommandPalette();
				}}
			>
				<span>Jump or act…</span>
				<kbd class="dk-kbd-chip">⌘K</kbd>
			</button>
		{/if}

		{#if scopePicker}
			<div class="dk-rail-scope">
				{@render scopePicker()}
			</div>
		{/if}
	</div>

	<nav class="dk-rail-nav" aria-label="Workspace navigation">
		{#each sections as section (section.id)}
			<div class="dk-rail-section">
				{#if section.label}
					{#if section.collapsible}
						<button
							type="button"
							class="dk-rail-section-btn"
							aria-expanded={!closedGroups[section.id]}
							onclick={() => toggleGroup(section.id)}
						>
							<span>{section.label}</span>
							<span aria-hidden="true">{closedGroups[section.id] ? '▸' : '▾'}</span>
						</button>
					{:else}
						<div class="dk-rail-section-title">{section.label}</div>
					{/if}
				{/if}

				{#if !(section.collapsible && closedGroups[section.id])}
					<ul class="dk-rail-list">
						{#each section.items as item (item.href + item.label)}
							<li>
								<a
									href={item.href}
									class="dk-rail-link {isActive(item) ? 'dk-rail-link-active' : ''}"
									aria-current={isActive(item) ? 'page' : undefined}
									rel={item.external ? 'noopener' : undefined}
									onclick={() => {
										if (isMobile) closeMobileDrawer();
									}}
								>
									<span class="dk-rail-link-label">
										{item.label}{item.external ? ' ↗' : ''}
									</span>
									{#if item.badge && item.badge > 0}
										<span class="dk-rail-badge">{item.badge}</span>
									{/if}
								</a>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		{/each}
	</nav>

	<div class="dk-rail-foot">
		{#if railFooter}
			{@render railFooter()}
		{/if}

		<div class="dk-rail-account">
			{#if accountName}
				<div class="dk-rail-who">
					<span class="dk-rail-who-name">{accountName}</span>
					{#if accountRole}
						<span class="dk-rail-who-role">{accountRole}</span>
					{/if}
				</div>
			{/if}
			<div class="dk-rail-foot-btns">
				<button
					type="button"
					class="dk-rail-icon-btn"
					title="Keyboard shortcuts (?)"
					onclick={() => (shortcutsOpen = true)}
				>
					?
				</button>
				{#if logoutAction}
					<form method="POST" action={logoutAction} class="dk-inline-form">
						<button type="submit" class="dk-rail-signout">Sign out</button>
					</form>
				{/if}
			</div>
		</div>
	</div>
{/snippet}

<div class="dk-studio-shell dk-studio-app {collapsed ? 'dk-studio-collapsed' : ''}">
	{#if !collapsed}
		<aside class="dk-studio-rail" aria-label="Studio sidebar">
			{@render railContent(false)}
		</aside>
	{/if}

	<div class="dk-studio-viewport">
		<header class="dk-studio-mobile-bar pt-safe">
			<button type="button" class="dk-mobile-menu-btn" onclick={openMobileDrawer}>
				Menu
			</button>
			<span class="dk-mobile-title">{appTitle ?? 'Studio'}</span>
			{#if onOpenCommandPalette}
				<button type="button" class="dk-mobile-menu-btn" onclick={onOpenCommandPalette}>
					⌘K
				</button>
			{/if}
		</header>

		{#if collapsed}
			<button
				type="button"
				class="dk-expand-rail-btn"
				aria-label="Expand sidebar (⌘\)"
				title="Expand sidebar (⌘\)"
				onclick={() => (collapsed = false)}
			>
				⇥
			</button>
		{/if}

		{#if topBar}
			<div class="dk-studio-topbar">
				{@render topBar()}
			</div>
		{/if}

		<main class="dk-studio-main">
			{@render children()}
		</main>
	</div>

	<dialog
		bind:this={drawerEl}
		class="dk-mobile-rail-dialog"
		aria-label="Studio navigation"
		onclick={(e) => {
			if (e.target === drawerEl) closeMobileDrawer();
		}}
	>
		<div class="dk-mobile-rail-inner pt-safe pb-safe">
			{@render railContent(true)}
		</div>
	</dialog>

	<ToastStack />
	<ShortcutSheet bind:open={shortcutsOpen} items={shortcutItems} />
</div>

<style>
	.dk-studio-shell {
		display: grid;
		grid-template-columns: 1fr;
		height: 100dvh;
		width: 100%;
		overflow: hidden;
		background: var(--bg);
	}
	@media (min-width: 64rem) {
		.dk-studio-shell:not(.dk-studio-collapsed) {
			grid-template-columns: 15.25rem minmax(0, 1fr);
		}
	}
	.dk-studio-rail {
		display: none;
		flex-direction: column;
		min-height: 0;
		background: var(--paper-soft);
		border-right: 1px solid var(--border);
	}
	@media (min-width: 64rem) {
		.dk-studio-rail {
			display: flex;
		}
	}
	.dk-rail-top {
		padding: 0.65rem 0.65rem 0.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		border-bottom: 1px solid var(--border);
	}
	.dk-rail-cmd {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.36rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		background: var(--bg);
		color: var(--fg-muted);
		font-family: var(--font-ui);
		font-size: 12.5px;
		cursor: pointer;
	}
	.dk-rail-cmd:hover {
		border-color: var(--border-strong);
		color: var(--fg-1);
	}
	.dk-rail-scope {
		padding-top: 0.1rem;
	}
	.dk-rail-nav {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding: 0.65rem 0.55rem;
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}
	.dk-rail-section {
		display: flex;
		flex-direction: column;
		gap: 0.18rem;
	}
	.dk-rail-section-title,
	.dk-rail-section-btn {
		padding: 0.15rem 0.5rem;
		font-family: var(--font-mono);
		font-size: 11px;
		letter-spacing: var(--tracking-label);
		text-transform: uppercase;
		color: var(--fg-muted);
	}
	.dk-rail-section-btn {
		display: flex;
		align-items: center;
		justify-content: space-between;
		border: 0;
		background: transparent;
		cursor: pointer;
		text-align: left;
	}
	.dk-rail-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 1px;
	}
	.dk-rail-link {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.4rem;
		padding: 0.38rem 0.55rem;
		border-radius: var(--radius-sm);
		color: var(--fg-2);
		text-decoration: none;
		font-size: 13.5px;
		font-weight: 450;
		transition: background var(--duration-fast) var(--ease-out),
			color var(--duration-fast) var(--ease-out);
	}
	.dk-rail-link:hover {
		background: color-mix(in oklab, var(--ink-900) 4%, transparent);
		color: var(--fg-1);
	}
	.dk-rail-link-active {
		background: var(--bg);
		color: var(--fg-1);
		font-weight: 600;
		box-shadow: 0 1px 2px rgba(26, 26, 24, 0.05);
	}
	.dk-rail-badge {
		font-family: var(--font-mono);
		font-size: 11px;
		font-variant-numeric: tabular-nums;
		padding: 0.04rem 0.42rem;
		border-radius: var(--radius-pill);
		background: color-mix(in oklab, var(--primary) 14%, var(--bg));
		color: var(--primary);
		font-weight: 600;
	}
	.dk-rail-foot {
		padding: 0.65rem 0.7rem;
		border-top: 1px solid var(--border);
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.dk-rail-account {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}
	.dk-rail-who {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.dk-rail-who-name {
		font-size: 12.5px;
		font-weight: 600;
		color: var(--fg-1);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.dk-rail-who-role {
		font-family: var(--font-mono);
		font-size: 11px;
		color: var(--fg-muted);
	}
	.dk-rail-foot-btns {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		flex: none;
	}
	.dk-rail-icon-btn,
	.dk-rail-signout {
		font-family: var(--font-ui);
		font-size: 12px;
		padding: 0.22rem 0.48rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-xs);
		background: var(--bg);
		color: var(--fg-2);
		cursor: pointer;
	}
	.dk-inline-form {
		margin: 0;
	}
	.dk-studio-viewport {
		position: relative;
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 0;
		height: 100%;
	}
	.dk-studio-mobile-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.55rem 0.9rem;
		background: var(--paper-soft);
		border-bottom: 1px solid var(--border);
	}
	@media (min-width: 64rem) {
		.dk-studio-mobile-bar {
			display: none;
		}
	}
	.dk-mobile-title {
		font-family: var(--font-display);
		font-size: 1rem;
		color: var(--fg-1);
	}
	.dk-mobile-menu-btn {
		font-family: var(--font-ui);
		font-size: 12.5px;
		padding: 0.32rem 0.65rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-sm);
		background: var(--bg);
		color: var(--fg-1);
		cursor: pointer;
	}
	.dk-expand-rail-btn {
		display: none;
		position: fixed;
		left: 0.65rem;
		bottom: 0.85rem;
		z-index: 40;
		padding: 0.3rem 0.5rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-sm);
		background: var(--paper-soft);
		color: var(--fg-2);
		cursor: pointer;
	}
	@media (min-width: 64rem) {
		.dk-expand-rail-btn {
			display: inline-flex;
		}
	}
	.dk-studio-topbar {
		flex: none;
		border-bottom: 1px solid var(--border);
		background: var(--bg);
	}
	.dk-studio-main {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
	}
	.dk-mobile-rail-dialog {
		margin: 0 auto 0 0;
		width: min(17.5rem, 88vw);
		max-width: none;
		height: 100dvh;
		max-height: none;
		padding: 0;
		border: 0;
		border-right: 1px solid var(--border-strong);
		border-radius: 0;
		background: var(--paper-soft);
	}
	.dk-mobile-rail-inner {
		display: flex;
		flex-direction: column;
		height: 100%;
	}
</style>
