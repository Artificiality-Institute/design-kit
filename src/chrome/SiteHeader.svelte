<script lang="ts">
	import type { Snippet } from 'svelte';
	import Wordmark from './Wordmark.svelte';

	export interface NavItem {
		href: string;
		title: string;
		external?: boolean;
		badge?: number;
	}

	export interface EcosystemLink {
		id: 'institute' | 'journal' | 'commons' | 'community' | string;
		title: string;
		href: string;
	}

	const DEFAULT_ECOSYSTEM: EcosystemLink[] = [
		{ id: 'institute', title: 'Institute', href: 'https://www.artificialityinstitute.org/' },
		{ id: 'journal', title: 'Journal', href: 'https://journal.artificialityinstitute.org/' },
		{ id: 'commons', title: 'The Commons', href: 'https://commons.artificialityinstitute.org/' },
		{ id: 'community', title: 'Community', href: 'https://community.artificialityinstitute.org/' }
	];

	interface Props {
		property?: string;
		propertyId?: string;
		propertyHref?: string;
		currentPath?: string;
		sections?: NavItem[];
		ecosystemLinks?: EcosystemLink[];
		showEcosystemStrip?: boolean;
		searchHref?: string;
		onOpenSearch?: () => void;
		accountName?: string | null;
		accountHref?: string;
		signInHref?: string | null;
		actions?: Snippet;
	}

	let {
		property,
		propertyId,
		propertyHref = '/',
		currentPath = '/',
		sections = [],
		ecosystemLinks = DEFAULT_ECOSYSTEM,
		showEcosystemStrip = true,
		searchHref = '/search',
		onOpenSearch,
		accountName = null,
		accountHref = 'https://community.artificialityinstitute.org/account',
		signInHref = null,
		actions
	}: Props = $props();

	let drawerEl = $state<HTMLDialogElement | null>(null);
	let drawerOpen = $state(false);

	function isHere(href: string): boolean {
		if (!href.startsWith('/')) return false;
		if (href === '/') return currentPath === '/';
		return currentPath === href || currentPath.startsWith(`${href}/`);
	}

	function openDrawer() {
		if (!drawerEl) return;
		drawerEl.showModal();
		drawerOpen = true;
	}

	function closeDrawer() {
		if (drawerEl?.open) drawerEl.close();
		drawerOpen = false;
	}

	function handleSearchClick(e: MouseEvent) {
		if (onOpenSearch) {
			e.preventDefault();
			onOpenSearch();
		}
	}
</script>

<header class="dk-site-header">
	{#if showEcosystemStrip}
		<div class="dk-eyebrow-strip">
			<div class="dk-header-inner dk-strip-inner">
				<nav aria-label="Artificiality Institute properties" class="dk-strip-links">
					{#each ecosystemLinks as item (item.id)}
						<a
							href={item.href}
							class="dk-strip-link"
							aria-current={propertyId === item.id ? 'true' : undefined}
						>
							{item.title}
						</a>
					{/each}
				</nav>
				<div class="dk-strip-account">
					{#if accountName}
						<a href={accountHref} class="dk-strip-link dk-account-pill">
							<span class="dk-account-dot" aria-hidden="true"></span>
							<span>{accountName} · Your account</span>
						</a>
					{:else if signInHref}
						<a href={signInHref} class="dk-strip-link">Sign in</a>
					{/if}
				</div>
			</div>
		</div>
	{/if}

	<div class="dk-header-inner dk-main-bar">
		<a href={propertyHref} class="dk-brand-link">
			<Wordmark {property} />
		</a>

		<nav aria-label="Primary navigation" class="dk-desktop-nav">
			{#each sections as s (s.href)}
				<a
					href={s.href}
					class="dk-nav-link {isHere(s.href) ? 'dk-nav-link-active' : ''}"
					aria-current={isHere(s.href) ? 'page' : undefined}
					rel={s.external ? 'noopener' : undefined}
				>
					<span>{s.title}{s.external ? ' ↗' : ''}</span>
					{#if s.badge && s.badge > 0}
						<span class="dk-nav-badge">{s.badge}</span>
					{/if}
				</a>
			{/each}

			{#if searchHref || onOpenSearch}
				<a href={searchHref} class="dk-search-trigger" onclick={handleSearchClick}>
					<span>Search</span>
					<kbd class="dk-kbd">⌘K</kbd>
				</a>
			{/if}

			{#if actions}
				{@render actions()}
			{/if}
		</nav>

		<div class="dk-mobile-controls">
			{#if searchHref || onOpenSearch}
				<a href={searchHref} class="dk-mobile-btn" onclick={handleSearchClick}>Search</a>
			{/if}
			{#if sections.length > 0}
				<button
					type="button"
					class="dk-mobile-btn"
					aria-expanded={drawerOpen}
					aria-controls="dk-mobile-nav-dialog"
					onclick={openDrawer}
				>
					Menu
				</button>
			{/if}
		</div>
	</div>

	<dialog
		id="dk-mobile-nav-dialog"
		bind:this={drawerEl}
		class="dk-mobile-drawer"
		aria-label="{property ?? 'Site'} navigation"
		onclose={() => (drawerOpen = false)}
		onclick={(e) => {
			if (e.target === drawerEl) closeDrawer();
		}}
	>
		<div class="dk-drawer-body pt-safe pb-safe">
			<div class="dk-drawer-top">
				<Wordmark {property} />
				<button type="button" class="dk-mobile-btn" onclick={closeDrawer}>Close</button>
			</div>
			<nav aria-label="Mobile sections" class="dk-drawer-links">
				{#each sections as s (s.href)}
					<a
						href={s.href}
						class="dk-drawer-link"
						aria-current={isHere(s.href) ? 'page' : undefined}
						onclick={closeDrawer}
					>
						<span>{s.title}{s.external ? ' ↗' : ''}</span>
						{#if s.badge && s.badge > 0}
							<span class="dk-nav-badge">{s.badge}</span>
						{/if}
					</a>
				{/each}
			</nav>
			{#if actions}
				<div class="dk-drawer-actions">
					{@render actions()}
				</div>
			{/if}
		</div>
	</dialog>
</header>

<style>
	.dk-site-header {
		background: var(--bg);
		border-bottom: 1px solid var(--border);
	}
	.dk-eyebrow-strip {
		background: var(--paper-soft);
		border-bottom: 1px solid var(--border);
		font-family: var(--font-ui);
		font-size: 12px;
	}
	.dk-header-inner {
		max-width: var(--container);
		margin-inline: auto;
		padding-inline: 18px;
	}
	@media (min-width: 40rem) {
		.dk-header-inner {
			padding-inline: 2rem;
		}
	}
	.dk-strip-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding-block: 0.35rem;
		overflow-x: auto;
	}
	.dk-strip-links {
		display: flex;
		align-items: center;
		gap: 1rem;
		white-space: nowrap;
	}
	.dk-strip-link {
		color: var(--fg-muted);
		text-decoration: none;
		transition: color var(--duration-fast) var(--ease-out);
	}
	.dk-strip-link:hover,
	.dk-strip-link[aria-current='true'] {
		color: var(--fg-1);
	}
	.dk-strip-link[aria-current='true'] {
		font-weight: 600;
	}
	.dk-strip-account {
		white-space: nowrap;
	}
	.dk-account-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.38rem;
		color: var(--fg-2);
	}
	.dk-account-dot {
		width: 6px;
		height: 6px;
		border-radius: var(--radius-circle);
		background: var(--positive);
	}
	.dk-main-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
		padding-block: 0.85rem;
	}
	.dk-brand-link {
		color: inherit;
		text-decoration: none;
	}
	.dk-desktop-nav {
		display: none;
		align-items: center;
		gap: 1.35rem;
		font-family: var(--font-serif);
		font-size: 16px;
	}
	@media (min-width: 56rem) {
		.dk-desktop-nav {
			display: flex;
		}
		.dk-mobile-controls {
			display: none !important;
		}
	}
	.dk-nav-link {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		color: var(--fg-2);
		text-decoration: none;
		padding-block: 0.2rem;
	}
	.dk-nav-link:hover {
		color: var(--fg-1);
	}
	.dk-nav-link-active {
		color: var(--fg-1);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 6px;
	}
	.dk-nav-badge {
		padding: 0.08rem 0.45rem;
		border-radius: var(--radius-pill);
		background: var(--primary);
		color: var(--on-primary);
		font-family: var(--font-ui);
		font-size: 11px;
		font-weight: 600;
		line-height: 1.4;
	}
	.dk-search-trigger {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.3rem 0.65rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-pill);
		background: var(--paper-soft);
		color: var(--fg-2);
		font-family: var(--font-ui);
		font-size: 13px;
		text-decoration: none;
	}
	.dk-search-trigger:hover {
		border-color: var(--border-strong);
		color: var(--fg-1);
	}
	.dk-kbd {
		font-family: var(--font-mono);
		font-size: 10.5px;
		padding: 0.05rem 0.3rem;
		background: var(--bg);
		border: 1px solid var(--border);
		border-radius: var(--radius-xs);
		color: var(--fg-muted);
	}
	.dk-mobile-controls {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.dk-mobile-btn {
		padding: 0.38rem 0.72rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-pill);
		background: var(--bg);
		color: var(--fg-1);
		font-family: var(--font-ui);
		font-size: 13px;
		text-decoration: none;
		cursor: pointer;
	}
	.dk-mobile-drawer {
		margin: 0 0 0 auto;
		width: min(22rem, 92vw);
		max-width: none;
		height: 100dvh;
		max-height: none;
		border: 0;
		border-left: 1px solid var(--border-strong);
		border-radius: 0;
		background: var(--bg);
		box-shadow: var(--shadow-xl);
	}
	.dk-drawer-body {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		padding: 1rem 1.25rem 2rem;
	}
	.dk-drawer-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding-bottom: 0.85rem;
		border-bottom: 1px solid var(--border);
	}
	.dk-drawer-links {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.dk-drawer-link {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.65rem 0.5rem;
		border-radius: var(--radius-sm);
		font-family: var(--font-serif);
		font-size: 17px;
		color: var(--fg-1);
		text-decoration: none;
	}
	.dk-drawer-link[aria-current='page'] {
		background: var(--paper-warm);
	}
	.dk-drawer-actions {
		padding-top: 0.75rem;
		border-top: 1px solid var(--border);
	}
</style>
