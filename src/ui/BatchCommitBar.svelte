<script lang="ts">
	interface Props {
		stagedCount: number;
		busy?: boolean;
		enableShortcuts?: boolean;
		commitLabel?: string;
		onCommit: () => void;
		onClear?: () => void;
		onNext?: () => void;
		onPrev?: () => void;
		onShortcutDecide?: (decision: 'approve' | 'hold' | 'dismiss') => void;
	}

	let {
		stagedCount,
		busy = false,
		enableShortcuts = true,
		commitLabel = 'Apply decisions',
		onCommit,
		onClear,
		onNext,
		onPrev,
		onShortcutDecide
	}: Props = $props();

	$effect(() => {
		if (!enableShortcuts || typeof window === 'undefined') return;
		function onKey(e: KeyboardEvent) {
			if (e.metaKey || e.ctrlKey || e.altKey) return;
			const el = e.target as HTMLElement | null;
			if (
				el &&
				(el.tagName === 'INPUT' ||
					el.tagName === 'TEXTAREA' ||
					el.tagName === 'SELECT' ||
					el.isContentEditable)
			) {
				return;
			}
			const k = e.key.toLowerCase();
			if (k === 'j' && onNext) {
				e.preventDefault();
				onNext();
			} else if (k === 'k' && onPrev) {
				e.preventDefault();
				onPrev();
			} else if (k === 'a' && onShortcutDecide) {
				e.preventDefault();
				onShortcutDecide('approve');
			} else if (k === 'h' && onShortcutDecide) {
				e.preventDefault();
				onShortcutDecide('hold');
			} else if (k === 'x' && onShortcutDecide) {
				e.preventDefault();
				onShortcutDecide('dismiss');
			}
		}
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});
</script>

{#if stagedCount > 0}
	<div class="dk-batch-bar pb-safe" role="region" aria-label="Staged review decisions">
		<div class="dk-batch-inner">
			<span class="dk-batch-count">
				<strong>{stagedCount}</strong> {stagedCount === 1 ? 'decision' : 'decisions'} ready
			</span>
			<div class="dk-batch-actions">
				{#if onClear}
					<button type="button" class="dk-batch-clear" disabled={busy} onclick={onClear}>
						Reset
					</button>
				{/if}
				<button type="button" class="dk-batch-commit" disabled={busy} onclick={onCommit}>
					{busy ? 'Applying…' : commitLabel}
				</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.dk-batch-bar {
		position: sticky;
		bottom: 0;
		z-index: 30;
		background: var(--ink-900);
		color: var(--paper);
		border-top: 1px solid var(--ink-700);
		box-shadow: var(--shadow-lg);
	}
	.dk-batch-inner {
		max-width: var(--container);
		margin-inline: auto;
		padding: 0.75rem 18px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.dk-batch-count {
		font-family: var(--font-ui);
		font-size: var(--text-sm);
	}
	.dk-batch-actions {
		display: flex;
		align-items: center;
		gap: 0.65rem;
	}
	.dk-batch-clear {
		background: transparent;
		border: 1px solid var(--ink-500);
		color: var(--paper);
		border-radius: var(--radius-sm);
		padding: 0.42rem 0.75rem;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		cursor: pointer;
	}
	.dk-batch-commit {
		background: var(--paper);
		border: 1px solid var(--paper);
		color: var(--ink-1000);
		border-radius: var(--radius-sm);
		padding: 0.45rem 0.95rem;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		font-weight: 600;
		cursor: pointer;
	}
	.dk-batch-commit:disabled,
	.dk-batch-clear:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}
</style>
