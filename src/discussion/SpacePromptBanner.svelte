<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		promptTitle?: string | null;
		promptBody?: string | null;
		updatedLabel?: string | null;
		canCurate?: boolean;
		onStartReply?: () => void;
		editorSlot?: Snippet;
	}

	let {
		promptTitle = null,
		promptBody = null,
		updatedLabel = null,
		canCurate = false,
		onStartReply,
		editorSlot
	}: Props = $props();

	let editing = $state(false);
	const hasPrompt = $derived(Boolean(promptTitle?.trim() || promptBody?.trim()));
</script>

{#if hasPrompt || canCurate}
	<section class="dk-prompt" aria-label="On the table">
		<div class="dk-prompt-top">
			<span class="label dk-prompt-label">On the table</span>
			<div class="dk-prompt-top-right">
				{#if updatedLabel && hasPrompt}
					<span class="dk-prompt-updated">{updatedLabel}</span>
				{/if}
				{#if canCurate && editorSlot}
					<button
						type="button"
						class="dk-prompt-edit-btn"
						onclick={() => (editing = !editing)}
					>
						{editing ? 'Close' : hasPrompt ? 'Edit prompt' : 'Set a host prompt'}
					</button>
				{/if}
			</div>
		</div>

		{#if editing && editorSlot}
			<div class="dk-prompt-editor">
				{@render editorSlot()}
			</div>
		{:else if hasPrompt}
			{#if promptTitle?.trim()}
				<h2 class="dk-prompt-title">{promptTitle}</h2>
			{/if}
			{#if promptBody?.trim()}
				<p class="dk-prompt-body">{promptBody}</p>
			{/if}
			{#if onStartReply}
				<button type="button" class="dk-prompt-cta" onclick={onStartReply}>
					Start a conversation on this →
				</button>
			{/if}
		{:else if canCurate}
			<p class="dk-prompt-empty">
				No host prompt is pinned right now. Add a calm question or theme to orient this space.
			</p>
		{/if}
	</section>
{/if}

<style>
	.dk-prompt {
		margin: 0 0 1.35rem;
		padding: 0.95rem 1.1rem;
		border: 1px solid var(--border-strong);
		border-left: 3px solid var(--primary);
		border-radius: var(--radius-md);
		background: var(--paper-soft);
	}
	.dk-prompt-top {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.35rem 0.85rem;
	}
	.dk-prompt-label {
		color: var(--primary);
	}
	.dk-prompt-top-right {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.45rem 0.75rem;
	}
	.dk-prompt-updated {
		font-family: var(--font-ui);
		font-size: 11.5px;
		color: var(--fg-muted);
	}
	.dk-prompt-edit-btn {
		background: none;
		border: 0;
		padding: 0;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-2);
		text-decoration: underline;
		cursor: pointer;
	}
	.dk-prompt-edit-btn:hover {
		color: var(--primary);
	}
	.dk-prompt-title {
		font-family: var(--font-display);
		font-size: 1.2rem;
		line-height: 1.25;
		color: var(--fg-1);
		margin: 0.35rem 0 0.25rem;
	}
	.dk-prompt-body,
	.dk-prompt-empty {
		margin: 0.25rem 0 0;
		font-family: var(--font-serif);
		font-size: var(--text-sm);
		line-height: 1.5;
		color: var(--fg-2);
		white-space: pre-wrap;
	}
	.dk-prompt-empty {
		font-style: italic;
		color: var(--fg-muted);
	}
	.dk-prompt-cta {
		margin-top: 0.55rem;
		background: none;
		border: 0;
		padding: 0;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		font-weight: 600;
		color: var(--primary);
		cursor: pointer;
	}
	.dk-prompt-cta:hover {
		text-decoration: underline;
	}
	.dk-prompt-editor {
		margin-top: 0.65rem;
	}
</style>
