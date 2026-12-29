<script lang="ts">
	import { dismissToast, getToasts, triggerToastUndo } from './toasts.svelte.js';
	import { isTypingTarget } from './shortcuts.svelte.js';

	const list = $derived(getToasts());

	$effect(() => {
		if (typeof window === 'undefined') return;
		function onKey(e: KeyboardEvent) {
			if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
				if (isTypingTarget(e.target)) return;
				const hasUndo = list.some((t) => Boolean(t.onUndo));
				if (!hasUndo) return;
				e.preventDefault();
				triggerToastUndo();
			}
		}
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});
</script>

{#if list.length > 0}
	<div class="dk-toast-stack pb-safe pr-safe" aria-live="polite" aria-atomic="false">
		{#each list as item (item.id)}
			<div class="dk-toast dk-toast-{item.tone}" role="status">
				<div class="dk-toast-copy">
					<span class="dk-toast-msg">{item.message}</span>
					{#if item.detail}
						<span class="dk-toast-detail">{item.detail}</span>
					{/if}
				</div>
				<div class="dk-toast-actions">
					{#if item.onUndo}
						<button
							type="button"
							class="dk-toast-undo"
							onclick={() => triggerToastUndo(item.id)}
						>
							<span>{item.undoLabel ?? 'Undo'}</span>
							<kbd class="dk-toast-kbd">⌘Z</kbd>
						</button>
					{/if}
					<button
						type="button"
						class="dk-toast-close"
						aria-label="Dismiss notification"
						onclick={() => dismissToast(item.id)}
					>
						×
					</button>
				</div>
			</div>
		{/each}
	</div>
{/if}

<style>
	.dk-toast-stack {
		position: fixed;
		right: 1.25rem;
		bottom: 1.25rem;
		z-index: 80;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		max-width: min(26rem, calc(100vw - 2rem));
		pointer-events: none;
	}
	.dk-toast {
		pointer-events: auto;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.85rem;
		padding: 0.68rem 0.85rem;
		background: var(--ink-900);
		color: var(--paper);
		border: 1px solid var(--ink-700);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-lg);
		font-family: var(--font-ui);
		font-size: 13px;
	}
	.dk-toast-danger {
		border-left: 3px solid var(--negative);
	}
	.dk-toast-positive {
		border-left: 3px solid var(--positive);
	}
	.dk-toast-caution {
		border-left: 3px solid var(--caution);
	}
	.dk-toast-copy {
		display: flex;
		flex-direction: column;
		gap: 0.12rem;
		min-width: 0;
	}
	.dk-toast-msg {
		font-weight: 500;
	}
	.dk-toast-detail {
		font-size: 12px;
		color: var(--ink-200);
	}
	.dk-toast-actions {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex: none;
	}
	.dk-toast-undo {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.25rem 0.55rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--ink-500);
		background: color-mix(in oklab, var(--ink-900) 80%, var(--ink-700));
		color: var(--paper);
		font-family: var(--font-ui);
		font-size: 12px;
		font-weight: 600;
		cursor: pointer;
	}
	.dk-toast-undo:hover {
		background: var(--ink-700);
	}
	.dk-toast-kbd {
		font-family: var(--font-mono);
		font-size: 11px;
		padding: 0 0.2rem;
		background: transparent;
		color: var(--ink-200);
	}
	.dk-toast-close {
		border: 0;
		background: transparent;
		color: var(--ink-300);
		font-size: 16px;
		line-height: 1;
		padding: 0.2rem;
		cursor: pointer;
	}
	.dk-toast-close:hover {
		color: var(--paper);
	}
</style>
