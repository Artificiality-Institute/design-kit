<script lang="ts">
	export interface SuggestedFieldEdit {
		id: string;
		field: string;
		label: string;
		before: string;
		after: string;
		why?: string;
	}

	interface Props {
		title?: string;
		summary?: string;
		edits: SuggestedFieldEdit[];
		onAccept: (edit: SuggestedFieldEdit) => void;
		onDismiss: (edit: SuggestedFieldEdit) => void;
		onAcceptAll?: () => void;
		onDismissAll?: () => void;
	}

	let {
		title = 'Suggested Edits from Associate',
		summary = '',
		edits,
		onAccept,
		onDismiss,
		onAcceptAll,
		onDismissAll
	}: Props = $props();
</script>

{#if edits.length > 0}
	<section class="dk-suggested-card" aria-label={title}>
		<header class="dk-suggested-head">
			<div>
				<div class="dk-suggested-kicker">
					{title} · {edits.length} {edits.length === 1 ? 'change' : 'changes'}
				</div>
				{#if summary}
					<p class="dk-suggested-summary">{summary}</p>
				{/if}
			</div>
			<div class="dk-suggested-head-actions">
				{#if onAcceptAll && edits.length > 1}
					<button type="button" class="dk-suggested-btn-primary" onclick={onAcceptAll}>
						Accept all ({edits.length})
					</button>
				{/if}
				{#if onDismissAll && edits.length > 1}
					<button type="button" class="dk-suggested-btn-quiet" onclick={onDismissAll}>
						Dismiss all
					</button>
				{/if}
			</div>
		</header>

		<ul class="dk-suggested-list">
			{#each edits as edit (edit.id)}
				<li class="dk-suggested-item">
					<div class="dk-suggested-item-top">
						<span class="dk-suggested-field-label">{edit.label}</span>
						<div class="dk-suggested-item-btns">
							<button
								type="button"
								class="dk-suggested-btn-accept"
								onclick={() => onAccept(edit)}
							>
								Accept
							</button>
							<button
								type="button"
								class="dk-suggested-btn-quiet"
								onclick={() => onDismiss(edit)}
							>
								Dismiss
							</button>
						</div>
					</div>

					<div class="dk-suggested-diff">
						{#if edit.before.trim()}
							<div class="dk-suggested-before">
								<span class="dk-suggested-diff-tag">Current</span>
								<span>{edit.before}</span>
							</div>
						{/if}
						<div class="dk-suggested-after">
							<span class="dk-suggested-diff-tag">Suggested</span>
							<span>{edit.after || '(remove / clear field)'}</span>
						</div>
					</div>

					{#if edit.why}
						<p class="dk-suggested-why">{edit.why}</p>
					{/if}
				</li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	.dk-suggested-card {
		border: 1px solid color-mix(in oklab, var(--primary) 32%, var(--border));
		border-radius: var(--radius-md);
		background: var(--paper-soft);
		padding: 0.9rem 1rem;
		font-family: var(--font-ui);
	}
	.dk-suggested-head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.65rem;
		padding-bottom: 0.65rem;
		border-bottom: 1px solid var(--border);
	}
	.dk-suggested-kicker {
		font-family: var(--font-mono);
		font-size: 11px;
		letter-spacing: var(--tracking-label);
		text-transform: uppercase;
		color: var(--primary);
		font-weight: 600;
	}
	.dk-suggested-summary {
		margin: 0.3rem 0 0;
		font-family: var(--font-serif);
		font-size: 13.5px;
		line-height: 1.45;
		color: var(--fg-2);
	}
	.dk-suggested-head-actions,
	.dk-suggested-item-btns {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.dk-suggested-list {
		list-style: none;
		margin: 0.65rem 0 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}
	.dk-suggested-item {
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		background: var(--bg);
		padding: 0.7rem 0.8rem;
	}
	.dk-suggested-item-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		margin-bottom: 0.45rem;
	}
	.dk-suggested-field-label {
		font-family: var(--font-mono);
		font-size: 11px;
		letter-spacing: var(--tracking-label);
		text-transform: uppercase;
		color: var(--fg-2);
		font-weight: 600;
	}
	.dk-suggested-diff {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}
	.dk-suggested-before,
	.dk-suggested-after {
		display: grid;
		grid-template-columns: 4.6rem minmax(0, 1fr);
		gap: 0.5rem;
		align-items: baseline;
		font-family: var(--font-serif);
		font-size: 13.5px;
		line-height: 1.45;
		padding: 0.35rem 0.5rem;
		border-radius: var(--radius-xs);
	}
	.dk-suggested-before {
		background: var(--paper-soft);
		color: var(--fg-muted);
		text-decoration: line-through;
	}
	.dk-suggested-after {
		background: color-mix(in oklab, var(--primary) 8%, var(--bg));
		color: var(--fg-1);
		border: 1px solid color-mix(in oklab, var(--primary) 22%, var(--border));
	}
	.dk-suggested-diff-tag {
		font-family: var(--font-mono);
		font-size: 11px;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--fg-muted);
		text-decoration: none;
	}
	.dk-suggested-why {
		margin: 0.45rem 0 0;
		font-family: var(--font-ui);
		font-size: 12px;
		line-height: 1.4;
		color: var(--fg-2);
	}
	.dk-suggested-btn-primary,
	.dk-suggested-btn-accept {
		font-family: var(--font-ui);
		font-size: 12px;
		font-weight: 600;
		padding: 0.28rem 0.65rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--primary);
		background: var(--primary);
		color: var(--on-primary);
		cursor: pointer;
	}
	.dk-suggested-btn-primary:hover,
	.dk-suggested-btn-accept:hover {
		opacity: 0.92;
	}
	.dk-suggested-btn-quiet {
		font-family: var(--font-ui);
		font-size: 12px;
		padding: 0.28rem 0.6rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--border-strong);
		background: var(--bg);
		color: var(--fg-2);
		cursor: pointer;
	}
	.dk-suggested-btn-quiet:hover {
		color: var(--fg-1);
		background: var(--paper-soft);
	}
</style>
