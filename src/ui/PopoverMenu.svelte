<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		label: string;
		align?: 'left' | 'right';
		open?: boolean;
		trigger?: Snippet<[{ open: boolean }]>;
		children: Snippet<[{ close: () => void }]>;
	}

	let {
		label,
		align = 'left',
		open = $bindable(false),
		trigger,
		children
	}: Props = $props();

	let rootEl = $state<HTMLDivElement | null>(null);
	let menuEl = $state<HTMLDivElement | null>(null);
	let btnEl = $state<HTMLButtonElement | null>(null);

	function close() {
		open = false;
		btnEl?.focus();
	}

	$effect(() => {
		if (!open || typeof document === 'undefined') return;
		function onDocClick(e: MouseEvent) {
			if (rootEl && !rootEl.contains(e.target as Node)) {
				open = false;
			}
		}
		function onKey(e: KeyboardEvent) {
			if (e.key === 'Escape') {
				e.preventDefault();
				close();
			}
		}
		document.addEventListener('mousedown', onDocClick);
		document.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('mousedown', onDocClick);
			document.removeEventListener('keydown', onKey);
		};
	});

	function handleMenuKeydown(e: KeyboardEvent) {
		if (!menuEl) return;
		const items = Array.from(
			menuEl.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], [role="menuitem"]')
		);
		if (!items.length) return;
		const idx = items.indexOf(document.activeElement as HTMLElement);
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			items[(idx + 1) % items.length]?.focus();
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			items[(idx - 1 + items.length) % items.length]?.focus();
		}
	}
</script>

<div bind:this={rootEl} class="dk-pop">
	<button
		bind:this={btnEl}
		type="button"
		class="dk-pop-trigger"
		aria-haspopup="menu"
		aria-expanded={open}
		onclick={() => (open = !open)}
	>
		{#if trigger}
			{@render trigger({ open })}
		{:else}
			<span>{label}</span>
			<span class="dk-pop-caret" aria-hidden="true">▾</span>
		{/if}
	</button>

	{#if open}
		<div
			bind:this={menuEl}
			role="menu"
			tabindex="-1"
			aria-label={label}
			class="dk-pop-panel {align === 'right' ? 'dk-pop-right' : 'dk-pop-left'}"
			onkeydown={handleMenuKeydown}
		>
			{@render children({ close })}
		</div>
	{/if}
</div>

<style>
	.dk-pop {
		position: relative;
		display: inline-block;
	}
	.dk-pop-trigger {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.38rem 0.72rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-pill);
		background: var(--bg);
		color: var(--fg-1);
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		cursor: pointer;
	}
	.dk-pop-trigger:hover {
		background: var(--paper-soft);
	}
	.dk-pop-caret {
		font-size: 11px;
		color: var(--fg-muted);
	}
	.dk-pop-panel {
		position: absolute;
		top: calc(100% + 0.35rem);
		z-index: 40;
		min-width: 14rem;
		padding: 0.35rem;
		background: var(--bg);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-md);
	}
	.dk-pop-left {
		left: 0;
	}
	.dk-pop-right {
		right: 0;
	}
</style>
