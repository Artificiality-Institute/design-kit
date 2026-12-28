<script lang="ts">
	import type { Snippet } from 'svelte';

	export type TriageDecision = 'pending' | 'approve' | 'hold' | 'dismiss';

	interface Props {
		title: string;
		eyebrow?: string;
		summary?: string;
		decision?: TriageDecision;
		focused?: boolean;
		onDecide?: (decision: TriageDecision) => void;
		onFocus?: () => void;
		children?: Snippet;
	}

	let {
		title,
		eyebrow,
		summary,
		decision = 'pending',
		focused = false,
		onDecide,
		onFocus,
		children
	}: Props = $props();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<article
	class="dk-decision-card {focused ? 'dk-decision-focused' : ''}"
	data-decision={decision}
	tabindex="0"
	onfocus={onFocus}
>
	<div class="dk-decision-head">
		<div>
			{#if eyebrow}
				<div class="label">{eyebrow}</div>
			{/if}
			<h3 class="dk-decision-title">{title}</h3>
		</div>
		<span class="dk-decision-pill" data-decision={decision}>{decision}</span>
	</div>

	{#if summary}
		<p class="dk-decision-summary">{summary}</p>
	{/if}

	{#if children}
		<div class="dk-decision-body">
			{@render children()}
		</div>
	{/if}

	{#if onDecide}
		<div class="dk-decision-actions">
			<button
				type="button"
				class="dk-triage-btn {decision === 'approve' ? 'dk-triage-active-approve' : ''}"
				onclick={() => onDecide('approve')}
			>
				Approve <kbd>A</kbd>
			</button>
			<button
				type="button"
				class="dk-triage-btn {decision === 'hold' ? 'dk-triage-active-hold' : ''}"
				onclick={() => onDecide('hold')}
			>
				Hold <kbd>H</kbd>
			</button>
			<button
				type="button"
				class="dk-triage-btn {decision === 'dismiss' ? 'dk-triage-active-dismiss' : ''}"
				onclick={() => onDecide('dismiss')}
			>
				Dismiss <kbd>X</kbd>
			</button>
		</div>
	{/if}
</article>

<style>
	.dk-decision-card {
		padding: 1.1rem 1.25rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--bg);
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
		transition: border-color var(--duration-fast) var(--ease-out),
			box-shadow var(--duration-fast) var(--ease-out);
	}
	.dk-decision-focused {
		border-color: var(--primary);
		box-shadow: 0 0 0 1px var(--primary);
	}
	.dk-decision-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
	}
	.dk-decision-title {
		font-family: var(--font-display);
		font-size: var(--text-xl);
		line-height: 1.25;
		margin: 0.15rem 0 0;
	}
	.dk-decision-pill {
		padding: 0.15rem 0.5rem;
		border-radius: var(--radius-pill);
		font-family: var(--font-mono);
		font-size: 10.5px;
		text-transform: uppercase;
		letter-spacing: var(--tracking-label);
		background: var(--paper-soft);
		color: var(--fg-muted);
	}
	.dk-decision-pill[data-decision='approve'] {
		background: var(--positive);
		color: var(--on-positive);
	}
	.dk-decision-pill[data-decision='hold'] {
		background: var(--caution);
		color: var(--on-caution);
	}
	.dk-decision-pill[data-decision='dismiss'] {
		background: var(--negative);
		color: var(--on-negative);
	}
	.dk-decision-summary {
		margin: 0;
		font-family: var(--font-serif);
		font-size: var(--text-sm);
		color: var(--fg-2);
	}
	.dk-decision-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
		padding-top: 0.35rem;
	}
	.dk-triage-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.32rem 0.65rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-sm);
		background: var(--bg);
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-1);
		cursor: pointer;
	}
	.dk-triage-btn kbd {
		font-size: 10px;
		padding: 0.05rem 0.25rem;
	}
	.dk-triage-active-approve {
		border-color: var(--positive);
		background: color-mix(in oklab, var(--positive) 12%, var(--paper));
	}
	.dk-triage-active-hold {
		border-color: var(--caution-deep);
		background: color-mix(in oklab, var(--caution) 18%, var(--paper));
	}
	.dk-triage-active-dismiss {
		border-color: var(--negative);
		background: color-mix(in oklab, var(--negative) 12%, var(--paper));
	}
</style>
