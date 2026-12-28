<script lang="ts">
	// Sentence-based inline setting ("Course discussion replies are sent [right away ▾].")
	// Accessible WAI-ARIA listbox trigger with keyboard navigation and live helper line.

	export interface SentenceOption {
		value: string;
		label: string;
		helper?: string;
	}

	interface Props {
		prefix: string;
		value: string;
		options: SentenceOption[];
		suffix?: string;
		saving?: boolean;
		saved?: boolean;
		disabled?: boolean;
		onChange?: (value: string) => void;
	}

	let {
		prefix,
		value = $bindable(),
		options,
		suffix = '.',
		saving = false,
		saved = false,
		disabled = false,
		onChange
	}: Props = $props();

	let open = $state(false);
	let rootEl = $state<HTMLDivElement | null>(null);
	let btnEl = $state<HTMLButtonElement | null>(null);
	const uid = $props.id();

	const current = $derived(options.find((o) => o.value === value) ?? options[0]);

	function choose(nextVal: string) {
		open = false;
		btnEl?.focus();
		if (nextVal !== value) {
			value = nextVal;
			onChange?.(nextVal);
		}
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
				btnEl?.focus();
			}
		}
		document.addEventListener('mousedown', onDoc);
		document.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('mousedown', onDoc);
			document.removeEventListener('keydown', onKey);
		};
	});

	function handleOptionKeydown(e: KeyboardEvent, idx: number) {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			const next = rootEl?.querySelectorAll<HTMLButtonElement>('[role="option"]')[(idx + 1) % options.length];
			next?.focus();
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			const prev = rootEl?.querySelectorAll<HTMLButtonElement>('[role="option"]')[(idx - 1 + options.length) % options.length];
			prev?.focus();
		}
	}
</script>

<div bind:this={rootEl} class="dk-sentence">
	<div class="dk-sentence-line">
		<span>{prefix} </span>
		<span class="dk-sentence-anchor">
			<button
				bind:this={btnEl}
				type="button"
				class="dk-sentence-btn"
				aria-haspopup="listbox"
				aria-expanded={open}
				aria-describedby={current?.helper ? `${uid}-helper` : undefined}
				{disabled}
				onclick={() => (open = !open)}
			>
				<span>{current?.label ?? value}</span>
				<span aria-hidden="true" class="dk-sentence-caret">▾</span>
			</button>

			{#if open}
				<div role="listbox" aria-label={prefix} class="dk-sentence-menu">
					{#each options as opt, i (opt.value)}
						<button
							type="button"
							role="option"
							aria-selected={opt.value === value}
							class="dk-sentence-opt {opt.value === value ? 'dk-sentence-opt-active' : ''}"
							onclick={() => choose(opt.value)}
							onkeydown={(e) => handleOptionKeydown(e, i)}
						>
							<span class="dk-sentence-opt-label">
								{opt.value === value ? '✓ ' : ''}{opt.label}
							</span>
							{#if opt.helper}
								<span class="dk-sentence-opt-help">{opt.helper}</span>
							{/if}
						</button>
					{/each}
				</div>
			{/if}
		</span><span>{suffix}</span>

		{#if saving}
			<span class="dk-sentence-status" aria-live="polite">Saving…</span>
		{:else if saved}
			<span class="dk-sentence-saved" aria-live="polite">✓ Saved</span>
		{/if}
	</div>

	{#if current?.helper}
		<p id="{uid}-helper" class="dk-sentence-helper">{current.helper}</p>
	{/if}
</div>

<style>
	.dk-sentence {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.dk-sentence-line {
		margin: 0;
		font-family: var(--font-serif);
		font-size: var(--text-base);
		line-height: 1.5;
		color: var(--fg-1);
	}
	.dk-sentence-anchor {
		position: relative;
		display: inline-block;
	}
	.dk-sentence-btn {
		display: inline-flex;
		align-items: baseline;
		gap: 0.28rem;
		padding: 0.08rem 0.45rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-sm);
		background: var(--paper-soft);
		font-family: var(--font-serif);
		font-size: inherit;
		font-weight: 600;
		color: var(--primary);
		cursor: pointer;
	}
	.dk-sentence-btn:hover:not(:disabled) {
		background: var(--paper-warm);
		border-color: var(--primary);
	}
	.dk-sentence-caret {
		font-size: 12px;
		color: var(--fg-muted);
	}
	.dk-sentence-menu {
		position: absolute;
		left: 0;
		top: calc(100% + 0.35rem);
		z-index: 40;
		min-width: 17rem;
		max-width: min(24rem, 90vw);
		padding: 0.35rem;
		background: var(--bg);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-md);
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
	}
	.dk-sentence-opt {
		text-align: left;
		padding: 0.5rem 0.65rem;
		border: 0;
		border-radius: var(--radius-sm);
		background: transparent;
		cursor: pointer;
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
	}
	.dk-sentence-opt:hover,
	.dk-sentence-opt-active {
		background: var(--paper-soft);
	}
	.dk-sentence-opt-label {
		font-family: var(--font-serif);
		font-size: 15px;
		font-weight: 600;
		color: var(--fg-1);
	}
	.dk-sentence-opt-help {
		font-family: var(--font-ui);
		font-size: 12px;
		line-height: 1.35;
		color: var(--fg-muted);
	}
	.dk-sentence-helper {
		margin: 0;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-muted);
	}
	.dk-sentence-status {
		margin-left: 0.5rem;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-muted);
	}
	.dk-sentence-saved {
		margin-left: 0.5rem;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		font-weight: 500;
		color: var(--success);
	}
</style>
