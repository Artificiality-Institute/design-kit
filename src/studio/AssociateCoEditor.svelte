<script lang="ts">
	export interface CoEditMessage {
		id: string;
		role: 'user' | 'associate';
		text: string;
		editCount?: number;
		timestamp?: string;
	}

	export interface CoEditPromptChip {
		label: string;
		prompt: string;
	}

	interface Props {
		title?: string;
		subtitle?: string;
		messages: CoEditMessage[];
		chips?: CoEditPromptChip[];
		busy?: boolean;
		error?: string;
		placeholder?: string;
		onSend: (prompt: string) => void | Promise<void>;
	}

	let {
		title = 'Associate Co-Editor',
		subtitle = 'Converse with the Associate here; proposed edits appear separately for you to accept or dismiss.',
		messages,
		chips = [],
		busy = false,
		error = '',
		placeholder = 'Ask for changes—e.g. "Shorten the title and move the survey caveats into the footnote"…',
		onSend
	}: Props = $props();

	let draftPrompt = $state('');

	async function submitPrompt(raw?: string) {
		const text = (raw ?? draftPrompt).trim();
		if (!text || busy) return;
		if (raw === undefined) draftPrompt = '';
		await onSend(text);
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			void submitPrompt();
		}
	}
</script>

<aside class="dk-coeditor" aria-label={title}>
	<div class="dk-coeditor-head">
		<div class="dk-coeditor-title">{title}</div>
		{#if subtitle}
			<p class="dk-coeditor-sub">{subtitle}</p>
		{/if}
	</div>

	{#if chips.length > 0}
		<div class="dk-coeditor-chips" role="group" aria-label="Quick revision prompts">
			{#each chips as chip (chip.label)}
				<button
					type="button"
					disabled={busy}
					class="dk-coeditor-chip"
					onclick={() => void submitPrompt(chip.prompt)}
				>
					{chip.label}
				</button>
			{/each}
		</div>
	{/if}

	<div class="dk-coeditor-thread">
		{#if messages.length === 0}
			<p class="dk-coeditor-empty">
				Pick a quick prompt above or describe what to adjust. Your draft is never changed until you accept a suggested edit.
			</p>
		{:else}
			{#each messages as msg (msg.id)}
				<div class="dk-coeditor-msg {msg.role === 'user' ? 'dk-coeditor-user' : 'dk-coeditor-ai'}">
					<div class="dk-coeditor-who">
						<span>{msg.role === 'user' ? 'You' : 'Associate'}</span>
						{#if msg.editCount && msg.editCount > 0}
							<span class="dk-coeditor-badge">
								{msg.editCount} {msg.editCount === 1 ? 'edit proposed' : 'edits proposed'}
							</span>
						{/if}
					</div>
					<p class="dk-coeditor-body">{msg.text}</p>
				</div>
			{/each}
		{/if}

		{#if busy}
			<div class="dk-coeditor-msg dk-coeditor-ai" role="status">
				<div class="dk-coeditor-who">Associate</div>
				<p class="dk-coeditor-body dk-coeditor-thinking">Drafting suggested edits…</p>
			</div>
		{/if}
	</div>

	{#if error}
		<div class="dk-coeditor-error" role="alert">{error}</div>
	{/if}

	<form
		class="dk-coeditor-composer"
		onsubmit={(e) => {
			e.preventDefault();
			void submitPrompt();
		}}
	>
		<textarea
			rows="2"
			bind:value={draftPrompt}
			onkeydown={handleKeydown}
			disabled={busy}
			{placeholder}
			class="dk-coeditor-input"
		></textarea>
		<div class="dk-coeditor-actions">
			<span class="dk-coeditor-hint">Enter to send · Shift+Enter for new line</span>
			<button
				type="submit"
				disabled={busy || !draftPrompt.trim()}
				class="dk-coeditor-send"
			>
				{busy ? 'Working…' : 'Ask Associate'}
			</button>
		</div>
	</form>
</aside>

<style>
	.dk-coeditor {
		display: flex;
		flex-direction: column;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--bg);
		font-family: var(--font-ui);
		overflow: hidden;
	}
	.dk-coeditor-head {
		padding: 0.75rem 0.9rem;
		background: var(--paper-soft);
		border-bottom: 1px solid var(--border);
	}
	.dk-coeditor-title {
		font-family: var(--font-mono);
		font-size: 11px;
		letter-spacing: var(--tracking-label);
		text-transform: uppercase;
		font-weight: 600;
		color: var(--fg-1);
	}
	.dk-coeditor-sub {
		margin: 0.25rem 0 0;
		font-size: 12px;
		line-height: 1.4;
		color: var(--fg-2);
	}
	.dk-coeditor-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		padding: 0.6rem 0.85rem;
		border-bottom: 1px solid var(--border);
		background: var(--bg);
	}
	.dk-coeditor-chip {
		font-family: var(--font-ui);
		font-size: 11.5px;
		padding: 0.24rem 0.58rem;
		border-radius: var(--radius-pill);
		border: 1px solid var(--border-strong);
		background: var(--paper-soft);
		color: var(--fg-2);
		cursor: pointer;
	}
	.dk-coeditor-chip:hover:not(:disabled) {
		border-color: var(--primary);
		color: var(--primary);
	}
	.dk-coeditor-chip:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	.dk-coeditor-thread {
		padding: 0.75rem 0.85rem;
		max-height: 19rem;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}
	.dk-coeditor-empty {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 13px;
		line-height: 1.45;
		color: var(--fg-muted);
	}
	.dk-coeditor-msg {
		padding: 0.55rem 0.7rem;
		border-radius: var(--radius-sm);
		max-width: 94%;
	}
	.dk-coeditor-user {
		margin-left: auto;
		background: color-mix(in oklab, var(--primary) 10%, var(--bg));
		border: 1px solid color-mix(in oklab, var(--primary) 24%, var(--border));
	}
	.dk-coeditor-ai {
		margin-right: auto;
		background: var(--paper-soft);
		border: 1px solid var(--border);
	}
	.dk-coeditor-who {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		font-family: var(--font-mono);
		font-size: 11px;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--fg-muted);
		margin-bottom: 0.22rem;
	}
	.dk-coeditor-badge {
		padding: 0.05rem 0.4rem;
		border-radius: var(--radius-pill);
		background: color-mix(in oklab, var(--primary) 15%, var(--bg));
		color: var(--primary);
		font-weight: 600;
	}
	.dk-coeditor-body {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 13.5px;
		line-height: 1.45;
		color: var(--fg-1);
		white-space: pre-wrap;
	}
	.dk-coeditor-thinking {
		color: var(--fg-muted);
		font-style: italic;
	}
	.dk-coeditor-error {
		margin: 0 0.85rem 0.5rem;
		padding: 0.45rem 0.65rem;
		border-radius: var(--radius-xs);
		border: 1px solid var(--danger);
		background: var(--paper-soft);
		color: var(--danger);
		font-size: 12px;
	}
	.dk-coeditor-composer {
		padding: 0.65rem 0.85rem;
		border-top: 1px solid var(--border);
		background: var(--paper-soft);
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}
	.dk-coeditor-input {
		width: 100%;
		box-sizing: border-box;
		resize: vertical;
		padding: 0.5rem 0.65rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-sm);
		background: var(--bg);
		color: var(--fg-1);
		font-family: var(--font-ui);
		font-size: 13px;
		line-height: 1.4;
	}
	.dk-coeditor-actions {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}
	.dk-coeditor-hint {
		font-family: var(--font-mono);
		font-size: 11px;
		color: var(--fg-muted);
	}
	.dk-coeditor-send {
		font-family: var(--font-ui);
		font-size: 12.5px;
		font-weight: 600;
		padding: 0.34rem 0.8rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--primary);
		background: var(--primary);
		color: var(--on-primary);
		cursor: pointer;
	}
	.dk-coeditor-send:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}
</style>
