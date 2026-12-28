<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		open?: boolean;
		title: string;
		description?: string;
		maxWidth?: string;
		onClose?: () => void;
		children: Snippet;
		footer?: Snippet;
	}

	let {
		open = $bindable(false),
		title,
		description,
		maxWidth = '32rem',
		onClose,
		children,
		footer
	}: Props = $props();

	let dialogEl = $state<HTMLDialogElement | null>(null);
	let openerEl: HTMLElement | null = null;
	const uid = $props.id();

	function requestClose() {
		open = false;
		onClose?.();
	}

	$effect(() => {
		if (!dialogEl) return;
		if (open && !dialogEl.open) {
			openerEl = (typeof document !== 'undefined' && (document.activeElement as HTMLElement)) || null;
			dialogEl.showModal();
		} else if (!open && dialogEl.open) {
			dialogEl.close();
			openerEl?.focus?.();
		}
	});
</script>

<dialog
	bind:this={dialogEl}
	class="dk-dialog"
	style="max-width: min({maxWidth}, calc(100vw - 24px))"
	aria-labelledby="{uid}-title"
	aria-describedby={description ? `${uid}-desc` : undefined}
	onclose={requestClose}
	onclick={(e) => {
		if (e.target === dialogEl) requestClose();
	}}
>
	<div class="dk-dialog-panel">
		<div class="dk-dialog-head">
			<div>
				<h2 id="{uid}-title" class="dk-dialog-title">{title}</h2>
				{#if description}
					<p id="{uid}-desc" class="dk-dialog-desc">{description}</p>
				{/if}
			</div>
			<button type="button" class="dk-dialog-close" aria-label="Close dialog" onclick={requestClose}>
				✕
			</button>
		</div>
		<div class="dk-dialog-body">
			{@render children()}
		</div>
		{#if footer}
			<div class="dk-dialog-foot">
				{@render footer()}
			</div>
		{/if}
	</div>
</dialog>

<style>
	.dk-dialog {
		width: 100%;
		margin: auto;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-lg);
		background: var(--bg);
		box-shadow: var(--shadow-xl);
		padding: 0;
	}
	.dk-dialog-panel {
		display: flex;
		flex-direction: column;
		max-height: 85dvh;
	}
	.dk-dialog-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
		padding: 1.25rem 1.35rem 0.9rem;
		border-bottom: 1px solid var(--border);
	}
	.dk-dialog-title {
		font-family: var(--font-display);
		font-size: var(--text-2xl);
		line-height: 1.2;
		margin: 0;
	}
	.dk-dialog-desc {
		margin: 0.3rem 0 0;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-2);
	}
	.dk-dialog-close {
		background: transparent;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		padding: 0.2rem 0.45rem;
		font-family: var(--font-ui);
		font-size: 13px;
		color: var(--fg-muted);
		cursor: pointer;
	}
	.dk-dialog-close:hover {
		color: var(--fg-1);
		border-color: var(--border-strong);
	}
	.dk-dialog-body {
		padding: 1.2rem 1.35rem;
		overflow-y: auto;
	}
	.dk-dialog-foot {
		display: flex;
		justify-content: flex-end;
		gap: 0.6rem;
		padding: 0.9rem 1.35rem;
		border-top: 1px solid var(--border);
		background: var(--paper-soft);
	}
</style>
