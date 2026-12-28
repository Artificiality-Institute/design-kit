<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		id: string;
		label: string;
		hint?: string;
		error?: string;
		required?: boolean;
		children: Snippet<[{ describedBy: string | undefined }]>;
	}

	let { id, label, hint, error, required = false, children }: Props = $props();

	const describedBy = $derived.by(() => {
		const ids: string[] = [];
		if (hint) ids.push(`${id}-hint`);
		if (error) ids.push(`${id}-error`);
		return ids.length ? ids.join(' ') : undefined;
	});
</script>

<div class="dk-field">
	<label class="label dk-field-label" for={id}>
		{label}{#if required}<span aria-hidden="true" class="dk-req"> *</span>{/if}
	</label>
	{@render children({ describedBy })}
	{#if hint}
		<p id="{id}-hint" class="dk-field-hint">{hint}</p>
	{/if}
	{#if error}
		<p id="{id}-error" class="dk-field-error" role="alert">{error}</p>
	{/if}
</div>

<style>
	.dk-field {
		display: flex;
		flex-direction: column;
		gap: 0.38rem;
	}
	.dk-field-label {
		color: var(--fg-2);
	}
	.dk-req {
		color: var(--danger);
	}
	.dk-field-hint {
		margin: 0;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-muted);
	}
	.dk-field-error {
		margin: 0;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--danger);
	}
</style>
