<script lang="ts">
	export type SaveState = 'idle' | 'dirty' | 'saving' | 'saved' | 'error';

	interface Props {
		state: SaveState;
		savedLabel?: string;
		errorMessage?: string;
	}

	let {
		state,
		savedLabel = 'Saved',
		errorMessage = 'Could not save'
	}: Props = $props();
</script>

{#if state !== 'idle'}
	<span class="dk-autosave dk-autosave-{state}" aria-live="polite">
		{#if state === 'saving'}
			Saving…
		{:else if state === 'saved'}
			✓ {savedLabel}
		{:else if state === 'dirty'}
			Unsaved changes
		{:else if state === 'error'}
			{errorMessage}
		{/if}
	</span>
{/if}

<style>
	.dk-autosave {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		font-family: var(--font-ui);
		font-size: 12px;
		line-height: 1.3;
	}
	.dk-autosave-saving,
	.dk-autosave-dirty {
		color: var(--fg-muted);
	}
	.dk-autosave-saved {
		color: var(--positive);
		font-weight: 500;
	}
	.dk-autosave-error {
		color: var(--negative);
		font-weight: 500;
	}
</style>
