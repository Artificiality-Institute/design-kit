<script lang="ts">
	export interface SegmentOption {
		value: string;
		label: string;
		count?: number;
	}

	interface Props {
		options: SegmentOption[];
		value: string;
		ariaLabel?: string;
		size?: 'sm' | 'md';
		onChange?: (value: string) => void;
	}

	let {
		options,
		value = $bindable(),
		ariaLabel = 'View options',
		size = 'md',
		onChange
	}: Props = $props();

	let rootEl = $state<HTMLDivElement | null>(null);

	function select(next: string) {
		if (next === value) return;
		value = next;
		onChange?.(next);
	}

	function handleKeydown(e: KeyboardEvent, idx: number) {
		if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
		e.preventDefault();
		const delta = e.key === 'ArrowRight' ? 1 : -1;
		const nextIdx = (idx + delta + options.length) % options.length;
		const nextOpt = options[nextIdx];
		if (!nextOpt) return;
		select(nextOpt.value);
		const buttons = rootEl?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
		buttons?.[nextIdx]?.focus();
	}
</script>

<div bind:this={rootEl} role="tablist" aria-label={ariaLabel} class="dk-segmented dk-segmented-{size}">
	{#each options as opt, i (opt.value)}
		<button
			type="button"
			role="tab"
			aria-selected={opt.value === value}
			tabindex={opt.value === value ? 0 : -1}
			class="dk-seg-btn {opt.value === value ? 'dk-seg-active' : ''}"
			onclick={() => select(opt.value)}
			onkeydown={(e) => handleKeydown(e, i)}
		>
			<span>{opt.label}</span>
			{#if opt.count !== undefined}
				<span class="dk-seg-count">{opt.count}</span>
			{/if}
		</button>
	{/each}
</div>

<style>
	.dk-segmented {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2px;
		padding: 3px;
		background: var(--paper-soft);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		font-family: var(--font-ui);
	}
	.dk-seg-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.38rem;
		border: 0;
		border-radius: calc(var(--radius-md) - 3px);
		background: transparent;
		color: var(--fg-2);
		font-family: inherit;
		font-weight: 500;
		cursor: pointer;
		transition: background var(--duration-fast) var(--ease-out),
			color var(--duration-fast) var(--ease-out),
			box-shadow var(--duration-fast) var(--ease-out);
	}
	.dk-segmented-sm .dk-seg-btn {
		font-size: 12px;
		padding: 0.26rem 0.62rem;
	}
	.dk-segmented-md .dk-seg-btn {
		font-size: 13px;
		padding: 0.34rem 0.78rem;
	}
	.dk-seg-btn:hover:not(.dk-seg-active) {
		color: var(--fg-1);
	}
	.dk-seg-active {
		background: var(--bg);
		color: var(--fg-1);
		box-shadow: var(--shadow-xs, 0 1px 2px rgba(26, 26, 24, 0.06));
	}
	.dk-seg-count {
		font-family: var(--font-mono);
		font-size: 11px;
		font-variant-numeric: tabular-nums;
		padding: 0.04rem 0.36rem;
		border-radius: var(--radius-pill);
		background: var(--paper-warm);
		color: var(--fg-2);
	}
	.dk-seg-active .dk-seg-count {
		background: color-mix(in oklab, var(--primary) 12%, var(--bg));
		color: var(--primary);
	}
</style>
