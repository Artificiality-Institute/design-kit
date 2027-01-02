<script lang="ts">
	export interface ConversationSummary {
		id: string;
		href: string;
		title: string;
		authorName: string;
		replyCount: number;
		unreadCount?: number;
		lastActivityLabel: string;
		lastAuthorName?: string;
		spaceName?: string;
		pinned?: boolean;
		announced?: boolean;
		hasVideo?: boolean;
	}

	interface Props {
		conversations: ConversationSummary[];
		emptyMessage?: string;
	}

	let {
		conversations,
		emptyMessage = 'No conversations have started here yet.'
	}: Props = $props();
</script>

{#if conversations.length === 0}
	<p class="dk-conv-empty">{emptyMessage}</p>
{:else}
	<ul class="dk-conv-list">
		{#each conversations as c (c.id)}
			<li class="dk-conv-row">
				<a
					href={c.href}
					class="dk-conv-link {c.unreadCount && c.unreadCount > 0 ? 'dk-conv-unread-row' : ''}"
				>
					<span class="dk-conv-dot" aria-hidden="true"></span>
					<div class="dk-conv-main">
						{#if c.pinned || c.announced || c.spaceName || c.hasVideo}
							<div class="dk-conv-badges">
								{#if c.pinned}
									<span class="label dk-conv-pin">Pinned</span>
								{/if}
								{#if c.announced}
									<span class="label dk-conv-ann">Announcement</span>
								{/if}
								{#if c.spaceName}
									<span class="label">{c.spaceName}</span>
								{/if}
								{#if c.hasVideo}
									<span class="label">Session video</span>
								{/if}
							</div>
						{/if}
						<span class="dk-conv-title">{c.title}</span>
						<span class="dk-conv-sub">
							{c.authorName} ·
							{#if c.replyCount === 0}
								no replies yet
							{:else}
								{c.replyCount} {c.replyCount === 1 ? 'reply' : 'replies'}{#if c.lastAuthorName}{' '}· last from {c.lastAuthorName}{/if}
							{/if}
						</span>
					</div>

					<span class="dk-conv-side">
						{#if c.unreadCount && c.unreadCount > 0}
							<span class="dk-conv-unread" aria-label="{c.unreadCount} unread">
								{c.unreadCount} new
							</span>
						{/if}
						<span class="dk-conv-day">{c.lastActivityLabel}</span>
					</span>
				</a>
			</li>
		{/each}
	</ul>
{/if}

<style>
	.dk-conv-empty {
		font-family: var(--font-serif);
		font-size: var(--text-base);
		color: var(--fg-muted);
		padding-block: 1.5rem;
	}
	.dk-conv-list {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: 1px solid var(--border);
	}
	.dk-conv-row {
		border-bottom: 1px solid var(--border);
	}
	.dk-conv-link {
		display: grid;
		grid-template-columns: 10px minmax(0, 1fr) auto;
		align-items: start;
		gap: 0.75rem;
		padding: 0.9rem 0.25rem;
		text-decoration: none;
		color: inherit;
		transition: background var(--duration-fast) var(--ease-out);
	}
	.dk-conv-link:hover {
		background: var(--paper-soft);
	}
	.dk-conv-link:hover .dk-conv-title {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.16em;
	}
	.dk-conv-dot {
		width: 8px;
		height: 8px;
		margin-top: 0.55rem;
		border-radius: 50%;
	}
	.dk-conv-unread-row .dk-conv-dot {
		background: var(--primary);
	}
	.dk-conv-main {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		min-width: 0;
	}
	.dk-conv-badges {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.6rem;
	}
	.dk-conv-pin {
		color: var(--primary);
	}
	.dk-conv-ann {
		color: var(--accent-warm-deep);
	}
	.dk-conv-title {
		font-family: var(--font-display);
		font-size: 1.18rem;
		line-height: 1.25;
		color: var(--fg-1);
		overflow-wrap: anywhere;
	}
	.dk-conv-unread-row .dk-conv-title {
		color: var(--primary);
	}
	.dk-conv-sub,
	.dk-conv-day {
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-muted);
	}
	.dk-conv-side {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 0.25rem;
		white-space: nowrap;
	}
	.dk-conv-unread {
		flex: none;
		padding: 0.15rem 0.55rem;
		border-radius: var(--radius-pill);
		background: var(--primary);
		color: var(--on-primary);
		font-family: var(--font-ui);
		font-size: 11.5px;
		font-weight: 600;
	}
</style>
