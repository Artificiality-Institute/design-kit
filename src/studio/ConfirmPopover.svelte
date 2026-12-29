<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		label: string;
		title: string;
		description?: string;
		confirmLabel?: string;
		cancelLabel?: string;
		tone?: 'danger' | 'primary';
		disabled?: boolean;
		busy?: boolean;
		align?: 'left' | 'right';
		onConfirm: () => void | Promise<void>;
		trigger?: Snippet<[{ open: boolean; toggle: () => void }]>;
	}

	let {
		label,
		title,
		description,
		confirmLabel = 'Confirm',
		cancelLabel = 'Cancel',
		tone = 'danger',
		disabled = false,
		busy = false,
		align = 'right',
		onConfirm,
		trigger
	}: Props = $props();

	let open = $state(false);
	let rootEl = $state<HTMLSpanElement | null>(null);

	function toggle() {
		if (!disabled) open = !open;
	}

	async function runConfirm() {
		await onConfirm();
		open = false;
	}

	$effect(() => {
		if (!open || typeof document === 'undefined') return;
		function onDoc(e: MouseEvent) {
			if (rootEl && !rootEl.contains(e.target as Node)) open = false;
		}
		function onKey(e: KeyboardEvent) {
			if (e.key === 'Escape') {
				e.preventDefault();
				open = false;
			}
		}
		document.addEventListener('mousedown', onDoc);
		document.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('mousedown', onDoc);
			document.removeEventListener('keydown', onKey);
		};
	});
</script>

<span bind:this={rootEl} class="dk-confirm-wrap">
	{#if trigger}
		{@render trigger({ open, toggle })}
	{:else}
		<button
			type="button"
			class="dk-confirm-trigger dk-confirm-trigger-{tone}"
			aria-expanded={open}
			{disabled}
			onclick={toggle}
		>
			{label}
		</button>
	{/if}

	{#if open}
		<div
			role="dialog"
			aria-label={title}
			class="dk-confirm-popover dk-confirm-align-{align}"
		>
			<div class="dk-confirm-title">{title}</div>
			{#if description}
				<p class="dk-confirm-desc">{description}</p>
			{/if}
			<div class="dk-confirm-btns">
				<button
					type="button"
					class="dk-confirm-cancel"
					disabled={busy}
					onclick={() => (open = false)}
				>
					{cancelLabel}
				</button>
				<button
					type="button"
					class="dk-confirm-go dk-confirm-go-{tone}"
					disabled={busy}
					onclick={runConfirm}
				>
					{busy ? 'Working…' : confirmLabel}
				</button>
			</div>
		</div>
	{/if}
</span>

<style>
	.dk-confirm-wrap {
		position: relative;
		display: inline-flex;
	}
	.dk-confirm-trigger {
		font-family: var(--font-ui);
		font-size: 12.5px;
		font-weight: 500;
		padding: 0.34rem 0.7rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--border-strong);
		background: var(--bg);
		color: var(--fg-1);
		cursor: pointer;
	}
	.dk-confirm-trigger-danger {
		color: var(--negative);
		border-color: color-mix(in oklab, var(--negative) 35%, var(--border));
	}
	.dk-confirm-trigger:hover:not(:disabled) {
		background: var(--paper-soft);
	}
	.dk-confirm-popover {
		position: absolute;
		top: calc(100% + 0.4rem);
		z-index: 60;
		width: min(19.5rem, 88vw);
		padding: 0.85rem 0.95rem;
		background: var(--bg);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-lg);
		font-family: var(--font-ui);
		text-align: left;
	}
	.dk-confirm-align-right {
		right: 0;
	}
	.dk-confirm-align-left {
		left: 0;
	}
	.dk-confirm-title {
		font-size: 13.5px;
		font-weight: 600;
		color: var(--fg-1);
	}
	.dk-confirm-desc {
		margin: 0.35rem 0 0;
		font-size: 12.5px;
		line-height: 1.45;
		color: var(--fg-2);
	}
	.dk-confirm-btns {
		margin-top: 0.75rem;
		display: flex;
		justify-content: flex-end;
		gap: 0.45rem;
	}
	.dk-confirm-cancel {
		font-family: var(--font-ui);
		font-size: 12px;
		padding: 0.32rem 0.68rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--border);
		background: var(--paper-soft);
		color: var(--fg-2);
		cursor: pointer;
	}
	.dk-confirm-go {
		font-family: var(--font-ui);
		font-size: 12px;
		font-weight: 600;
		padding: 0.32rem 0.75rem;
		border-radius: var(--radius-sm);
		border: 1px solid transparent;
		cursor: pointer;
	}
	.dk-confirm-go-danger {
		background: var(--negative);
		color: var(--on-danger);
	}
	.dk-confirm-go-primary {
		background: var(--primary);
		color: var(--on-primary);
	}
</style>
