<script lang="ts">
	import { onMount } from 'svelte';
	import { extractMentionedIds } from './safeFormat.js';

	export interface MentionMember {
		userId: string;
		name: string;
		context?: string | null;
		role?: string | null;
	}

	interface Props {
		id?: string;
		name?: string;
		value?: string;
		rows?: number;
		maxlength?: number;
		placeholder?: string;
		required?: boolean;
		ariaLabel?: string;
		class?: string;
		members?: MentionMember[];
		draftKey?: string;
		textareaEl?: HTMLTextAreaElement | null;
	}

	let {
		id,
		name = 'body',
		value = $bindable(''),
		rows = 4,
		maxlength = 8000,
		placeholder = 'Write plainly. **bold**, *italic*, > quotes, - lists, links, and @mentions.',
		required = false,
		ariaLabel,
		class: className = 'field',
		members = [],
		draftKey,
		textareaEl = $bindable(null)
	}: Props = $props();

	let activeTrigger = $state<{ start: number; end: number; query: string } | null>(null);
	let selectedIndex = $state(0);

	const suggestions = $derived.by(() => {
		if (!activeTrigger || !members.length) return [] as MentionMember[];
		const q = activeTrigger.query.trim().toLowerCase();
		const matched = members.filter((m) => {
			if (!m.name) return false;
			if (!q) return true;
			const lower = m.name.toLowerCase();
			return lower.startsWith(q) || lower.includes(` ${q}`) || lower.includes(q);
		});
		return matched.slice(0, 6);
	});

	const mentionedIds = $derived(extractMentionedIds(value, members));

	onMount(() => {
		if (!draftKey || value.trim()) return;
		try {
			const saved = sessionStorage.getItem(draftKey);
			if (saved) value = saved;
		} catch {
			// sessionStorage may be blocked in strict private modes
		}
	});

	function persistDraft(next: string) {
		if (!draftKey) return;
		try {
			if (next.trim()) sessionStorage.setItem(draftKey, next);
			else sessionStorage.removeItem(draftKey);
		} catch {
			// ignore storage errors
		}
	}

	export function clearDraft() {
		if (!draftKey) return;
		try {
			sessionStorage.removeItem(draftKey);
		} catch {
			// ignore storage errors
		}
	}

	function detectTrigger() {
		const el = textareaEl;
		if (!el || !members.length) {
			activeTrigger = null;
			return;
		}
		const caret = el.selectionStart ?? value.length;
		const before = value.slice(0, caret);
		const atIdx = before.lastIndexOf('@');
		if (atIdx === -1) {
			activeTrigger = null;
			return;
		}
		const prev = atIdx === 0 ? '' : before[atIdx - 1];
		if (prev && !/\s|\(|\[|"/.test(prev)) {
			activeTrigger = null;
			return;
		}
		const query = before.slice(atIdx + 1);
		if (query.length > 25 || /\n/.test(query)) {
			activeTrigger = null;
			return;
		}
		activeTrigger = { start: atIdx, end: caret, query };
		selectedIndex = 0;
	}

	function insertMention(member: MentionMember) {
		if (!activeTrigger) return;
		const prefix = value.slice(0, activeTrigger.start);
		const suffix = value.slice(activeTrigger.end);
		const insertion = `@${member.name} `;
		value = `${prefix}${insertion}${suffix}`;
		persistDraft(value);
		const nextCaret = prefix.length + insertion.length;
		activeTrigger = null;
		selectedIndex = 0;
		queueMicrotask(() => {
			textareaEl?.focus();
			textareaEl?.setSelectionRange(nextCaret, nextCaret);
		});
	}

	function handleInput() {
		persistDraft(value);
		detectTrigger();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (suggestions.length > 0) {
			if (e.key === 'ArrowDown') {
				e.preventDefault();
				selectedIndex = (selectedIndex + 1) % suggestions.length;
				return;
			}
			if (e.key === 'ArrowUp') {
				e.preventDefault();
				selectedIndex = (selectedIndex - 1 + suggestions.length) % suggestions.length;
				return;
			}
			if (e.key === 'Enter' || e.key === 'Tab') {
				e.preventDefault();
				insertMention(suggestions[selectedIndex]);
				return;
			}
			if (e.key === 'Escape') {
				e.preventDefault();
				activeTrigger = null;
				return;
			}
		}
		if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
			e.preventDefault();
			textareaEl?.form?.requestSubmit();
		}
	}

	function handleBlur() {
		setTimeout(() => {
			activeTrigger = null;
		}, 120);
	}
</script>

<div class="dk-mention-wrap">
	<textarea
		bind:this={textareaEl}
		bind:value
		{id}
		{name}
		{rows}
		{maxlength}
		{placeholder}
		{required}
		aria-label={ariaLabel}
		aria-autocomplete={members.length ? 'list' : undefined}
		class={className}
		oninput={handleInput}
		onkeyup={(e) => {
			if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Enter' && e.key !== 'Escape') {
				detectTrigger();
			}
		}}
		onclick={detectTrigger}
		onkeydown={handleKeydown}
		onblur={handleBlur}
	></textarea>

	<input type="hidden" name="mentioned_user_ids" value={JSON.stringify(mentionedIds)} />

	{#if suggestions.length > 0}
		<ul class="dk-mention-menu" role="listbox" aria-label="Mention a member">
			{#each suggestions as m, idx (m.userId)}
				<li
					role="option"
					aria-selected={idx === selectedIndex}
					class="dk-mention-opt {idx === selectedIndex ? 'dk-mention-active' : ''}"
				>
					<button
						type="button"
						class="dk-mention-btn"
						onmousedown={(e) => {
							e.preventDefault();
							insertMention(m);
						}}
					>
						<span class="dk-mention-name">{m.name}</span>
						{#if m.role}
							<span class="dk-mention-role">{m.role}</span>
						{/if}
						{#if m.context}
							<span class="dk-mention-ctx">{m.context}</span>
						{/if}
					</button>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.dk-mention-wrap {
		position: relative;
		display: grid;
	}
	.dk-mention-menu {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(100% + 4px);
		z-index: 30;
		list-style: none;
		margin: 0;
		padding: 0.28rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-sm);
		background: var(--paper-pure);
		box-shadow: 0 10px 28px color-mix(in oklab, #141210 14%, transparent);
		max-height: 16rem;
		overflow-y: auto;
	}
	.dk-mention-opt {
		margin: 0;
		padding: 0;
	}
	.dk-mention-btn {
		width: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.25rem 0.5rem;
		padding: 0.42rem 0.6rem;
		border: 0;
		border-radius: var(--radius-xs);
		background: transparent;
		color: var(--fg-1);
		text-align: left;
		cursor: pointer;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
	}
	.dk-mention-active .dk-mention-btn,
	.dk-mention-btn:hover {
		background: var(--paper-warm);
	}
	.dk-mention-name {
		font-weight: 600;
		color: var(--fg-1);
	}
	.dk-mention-role {
		padding: 0.05rem 0.4rem;
		border-radius: var(--radius-pill);
		background: var(--bg);
		border: 1px solid var(--border);
		font-size: 10.5px;
		font-weight: 600;
		color: var(--fg-2);
	}
	.dk-mention-ctx {
		color: var(--fg-muted);
		font-size: 11.5px;
	}
</style>
