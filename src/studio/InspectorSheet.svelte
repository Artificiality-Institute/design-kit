<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		open: boolean;
		title: string;
		subtitle?: string;
		eyebrow?: string;
		width?: string;
		onClose: () => void;
		headerActions?: Snippet;
		children: Snippet;
		footer?: Snippet;
	}

	let {
		open = $bindable(false),
		title,
		subtitle,
		eyebrow,
		width = '30rem',
		onClose,
		headerActions,
		children,
		footer
	}: Props = $props();

	let dialogEl = $state<HTMLDialogElement | null>(null);

	function close() {
		open = false;
		onClose();
	}

	$effect(() => {
		if (!dialogEl) return;
		if (open && !dialogEl.open) dialogEl.showModal();
		else if (!open && dialogEl.open) dialogEl.close();
	});
</script>

<dialog
	bind:this={dialogEl}
	class="dk-inspector-sheet"
	style="--dk-sheet-width: {width}"
	aria-label={title}
	onclose={close}
	onclick={(e) => {
		if (e.target === dialogEl) close();
	}}
>
	<div class="dk-sheet-frame pt-safe pb-safe">
		<header class="dk-sheet-head">
			<div class="dk-sheet-titles">
				{#if eyebrow}<div class="dk-studio-section-label">{eyebrow}</div>{/if}
				<h2 class="dk-sheet-title">{title}</h2>
				{#if subtitle}<p class="dk-sheet-sub">{subtitle}</p>{/if}
			</div>
			<div class="dk-sheet-head-actions">
				{#if headerActions}
					{@render headerActions()}
				{/if}
				<button type="button" class="dk-sheet-close" aria-label="Close inspector" onclick={close}>
					Close <kbd class="dk-kbd-chip">Esc</kbd>
				</button>
			</div>
		</header>

		<div class="dk-sheet-body">
			{@render children()}
		</div>

		{#if footer}
			<footer class="dk-sheet-foot">
				{@render footer()}
			</footer>
		{/if}
	</div>
</dialog>

<style>
	.dk-inspector-sheet {
		margin: 0 0 0 auto;
		width: min(var(--dk-sheet-width, 30rem), 95vw);
		max-width: none;
		height: 100dvh;
		max-height: none;
		padding: 0;
		border: 0;
		border-left: 1px solid var(--border-strong);
		border-radius: 0;
		background: var(--bg);
		box-shadow: var(--shadow-xl);
		font-family: var(--font-ui);
	}
	.dk-sheet-frame {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}
	.dk-sheet-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
		padding: 1rem 1.25rem;
		border-bottom: 1px solid var(--border);
		background: var(--paper-soft);
	}
	.dk-sheet-titles {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}
	.dk-sheet-title {
		font-family: var(--font-display);
		font-size: 1.4rem;
		line-height: 1.15;
	}
	.dk-sheet-sub {
		margin: 0;
		font-size: 12.5px;
		color: var(--fg-muted);
	}
	.dk-sheet-head-actions {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		flex: none;
	}
	.dk-sheet-close {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		font-family: var(--font-ui);
		font-size: 12px;
		padding: 0.28rem 0.55rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-sm);
		background: var(--bg);
		color: var(--fg-2);
		cursor: pointer;
	}
	.dk-sheet-body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding: 1.25rem;
	}
	.dk-sheet-foot {
		padding: 0.85rem 1.25rem;
		border-top: 1px solid var(--border);
		background: var(--paper-soft);
	}
</style>
