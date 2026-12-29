<script lang="ts">
	import AutoSaveIndicator, { type SaveState } from './AutoSaveIndicator.svelte';

	interface Props {
		value: string;
		placeholder?: string;
		ariaLabel: string;
		font?: 'ui' | 'display' | 'mono';
		type?: 'text' | 'url' | 'email';
		disabled?: boolean;
		onSave?: (nextValue: string) => void | Promise<void>;
	}

	let {
		value = $bindable(),
		placeholder = 'Click to edit…',
		ariaLabel,
		font = 'ui',
		type = 'text',
		disabled = false,
		onSave
	}: Props = $props();

	let editing = $state(false);
	let draft = $state('');
	let saveState = $state<SaveState>('idle');
	let inputEl = $state<HTMLInputElement | null>(null);

	function beginEdit() {
		if (disabled) return;
		draft = value;
		editing = true;
		queueMicrotask(() => {
			inputEl?.focus();
			inputEl?.select();
		});
	}

	async function commit() {
		if (!editing) return;
		editing = false;
		const trimmed = draft.trim();
		if (trimmed === value) return;
		const prev = value;
		value = trimmed;
		if (!onSave) return;
		saveState = 'saving';
		try {
			await onSave(trimmed);
			saveState = 'saved';
			setTimeout(() => {
				if (saveState === 'saved') saveState = 'idle';
			}, 2200);
		} catch {
			value = prev;
			saveState = 'error';
		}
	}

	function cancel() {
		editing = false;
		draft = value;
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			e.preventDefault();
			commit();
		} else if (e.key === 'Escape') {
			e.preventDefault();
			cancel();
		}
	}
</script>

<span class="dk-inline-edit dk-inline-font-{font}">
	{#if editing}
		<input
			bind:this={inputEl}
			{type}
			aria-label={ariaLabel}
			class="dk-inline-input"
			bind:value={draft}
			{placeholder}
			onblur={commit}
			onkeydown={handleKeydown}
		/>
	{:else}
		<button
			type="button"
			class="dk-inline-trigger {value ? '' : 'dk-inline-placeholder'}"
			aria-label="{ariaLabel}: {value || placeholder}"
			{disabled}
			onclick={beginEdit}
		>
			{value || placeholder}
		</button>
	{/if}
	<AutoSaveIndicator state={saveState} />
</span>

<style>
	.dk-inline-edit {
		display: inline-flex;
		align-items: baseline;
		gap: 0.5rem;
		min-width: 0;
	}
	.dk-inline-font-ui {
		font-family: var(--font-ui);
		font-size: 14px;
	}
	.dk-inline-font-display {
		font-family: var(--font-display);
		font-size: var(--text-2xl);
		line-height: 1.15;
	}
	.dk-inline-font-mono {
		font-family: var(--font-mono);
		font-size: 12.5px;
	}
	.dk-inline-trigger {
		font: inherit;
		color: var(--fg-1);
		background: transparent;
		border: 1px solid transparent;
		border-radius: var(--radius-sm);
		padding: 0.12rem 0.35rem;
		margin-inline: -0.35rem;
		text-align: left;
		cursor: pointer;
		transition: background var(--duration-fast) var(--ease-out),
			border-color var(--duration-fast) var(--ease-out);
	}
	.dk-inline-trigger:hover:not(:disabled) {
		background: var(--paper-soft);
		border-color: var(--border);
	}
	.dk-inline-placeholder {
		color: var(--fg-muted);
	}
	.dk-inline-input {
		font: inherit;
		color: var(--fg-1);
		background: var(--bg);
		border: 1px solid var(--primary);
		border-radius: var(--radius-sm);
		padding: 0.12rem 0.4rem;
		margin-inline: -0.4rem;
		min-width: 10rem;
	}
</style>
