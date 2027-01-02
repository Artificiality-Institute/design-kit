<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		currentLabel: string;
		unreadCount?: number;
		sidebarLabel?: string;
		sidebar: Snippet;
		children: Snippet;
	}

	let {
		currentLabel,
		unreadCount = 0,
		sidebarLabel = 'Space',
		sidebar,
		children
	}: Props = $props();

	let isDesktop = $state(true);
	let drawerOpen = $state(false);
	let dialogEl = $state<HTMLDialogElement | null>(null);

	$effect(() => {
		const mql = window.matchMedia('(min-width: 56rem)');
		const update = () => {
			isDesktop = mql.matches;
			if (mql.matches && dialogEl?.open) {
				dialogEl.close();
				drawerOpen = false;
			}
		};
		update();
		mql.addEventListener('change', update);
		return () => mql.removeEventListener('change', update);
	});

	function openDrawer() {
		if (!dialogEl) return;
		dialogEl.showModal();
		drawerOpen = true;
	}

	function closeDrawer() {
		if (dialogEl?.open) dialogEl.close();
		drawerOpen = false;
	}

	function handleDrawerClick(e: MouseEvent) {
		if (e.target === dialogEl) {
			closeDrawer();
			return;
		}
		const target = e.target as HTMLElement | null;
		if (target?.closest('a')) {
			closeDrawer();
		}
	}
</script>

<div class="shell">
	{#if isDesktop}
		<aside class="shell-side">{@render sidebar()}</aside>
	{:else}
		<div class="dk-shell-mobile-bar">
			<button
				type="button"
				class="dk-shell-trigger"
				aria-expanded={drawerOpen}
				aria-controls="dk-shell-drawer"
				onclick={openDrawer}
			>
				<span class="shell-menu-label">{sidebarLabel}</span>
				<span class="shell-menu-here">{currentLabel}</span>
				{#if unreadCount > 0}
					<span class="nav-n">{unreadCount}</span>
				{/if}
				<span class="dk-shell-caret" aria-hidden="true"></span>
			</button>
		</div>

		<dialog
			id="dk-shell-drawer"
			bind:this={dialogEl}
			class="dk-shell-drawer"
			aria-label="{sidebarLabel} navigation"
			onclose={() => (drawerOpen = false)}
			onclick={handleDrawerClick}
		>
			<div class="dk-shell-drawer-body pt-safe pb-safe">
				<div class="dk-shell-drawer-top">
					<span class="shell-menu-label">{sidebarLabel}</span>
					<button type="button" class="dk-shell-close" onclick={closeDrawer}>Close</button>
				</div>
				{@render sidebar()}
			</div>
		</dialog>
	{/if}

	<div class="shell-main">{@render children()}</div>
</div>

<style>
	.dk-shell-mobile-bar {
		position: sticky;
		top: 0;
		z-index: 20;
		margin-inline: -18px;
		background: var(--bg);
		border-bottom: 1px solid var(--border);
	}
	.dk-shell-trigger {
		width: 100%;
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.8rem 18px;
		border: 0;
		background: transparent;
		text-align: left;
		cursor: pointer;
		font-family: var(--font-serif);
		font-size: 15.5px;
		line-height: 1.3;
		color: var(--fg-1);
	}
	.dk-shell-trigger:focus-visible {
		outline: 2px solid var(--primary);
		outline-offset: -2px;
	}
	.dk-shell-caret {
		flex: none;
		width: 0.45em;
		height: 0.45em;
		border-right: 1.5px solid var(--fg-3);
		border-bottom: 1.5px solid var(--fg-3);
		transform: translateY(-0.15em) rotate(45deg);
		transition: transform var(--duration-fast) var(--ease-out);
	}
	.dk-shell-trigger[aria-expanded='true'] .dk-shell-caret {
		transform: translateY(0.1em) rotate(-135deg);
	}
	.dk-shell-drawer {
		margin: 0 auto 0 0;
		width: min(22rem, 92vw);
		max-width: none;
		height: 100dvh;
		max-height: none;
		padding: 0;
		border: 0;
		border-right: 1px solid var(--border-strong);
		border-radius: 0;
		background: var(--bg);
		box-shadow: var(--shadow-xl);
	}
	.dk-shell-drawer::backdrop {
		background: rgb(26 26 24 / 0.35);
	}
	.dk-shell-drawer-body {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		padding: 1rem 0.9rem 2rem;
	}
	.dk-shell-drawer-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0 0.55rem 0.75rem;
		border-bottom: 1px solid var(--border);
	}
	.dk-shell-close {
		padding: 0.32rem 0.72rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-pill);
		background: var(--bg);
		color: var(--fg-1);
		font-family: var(--font-ui);
		font-size: 13px;
		cursor: pointer;
	}
	.dk-shell-close:focus-visible {
		outline: 2px solid var(--primary);
		outline-offset: 1px;
	}
</style>
