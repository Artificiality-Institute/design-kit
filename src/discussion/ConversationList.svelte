<script lang="ts">
	export interface ConversationSummary {
		id: string;
		href: string;
		title: string;
		authorName: string;
		replyCount: number;
		unreadCount?: number;
		lastActivityLabel: string;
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
				<a href={c.href} class="dk-conv-link">
					<div class="dk-conv-main">
						<div class="dk-conv-badges">
							{#if c.pinned}
								<span class="label dk-conv-pin">Pinned</span>
							{/if}
							{#if c.announced}
								<span class="label dk-conv-ann">Announcement</span>
							{/if}
							{#if c.hasVideo}
								<span class="label">Session video</span>
							{/if}
						</div>
						<span class="dk-conv-title">{c.title}</span>
						<span class="dk-conv-sub">
							Started by {c.authorName} · {c.replyCount}
							{c.replyCount === 1 ? 'reply' : 'replies'} · {c.lastActivityLabel}
						</span>
					</div>

					{#if c.unreadCount && c.unreadCount > 0}
						<span class="dk-conv-unread" aria-label="{c.unreadCount} unread">
							{c.unreadCount} new
						</span>
					{/if}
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
	}
	.dk-conv-row {
		border-bottom: 1px solid var(--border);
	}
	.dk-conv-link {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding-block: 0.95rem;
		text-decoration: none;
		color: inherit;
	}
	.dk-conv-link:hover .dk-conv-title {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.16em;
	}
	.dk-conv-main {
		display: flex;
		flex-direction: column;
		gap: 0.22rem;
		min-width: 0;
	}
	.dk-conv-badges {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.dk-conv-pin {
		color: var(--primary);
	}
	.dk-conv-ann {
		color: var(--accent-warm-deep);
	}
	.dk-conv-title {
		font-family: var(--font-display);
		font-size: 1.2rem;
		line-height: 1.25;
		color: var(--fg-1);
	}
	.dk-conv-sub {
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-muted);
	}
	.dk-conv-unread {
		flex: none;
		padding: 0.15rem 0.55rem;
		border-radius: var(--radius-pill);
		background: var(--accent-warm-deep);
		color: var(--on-accent-warm);
		font-family: var(--font-ui);
		font-size: 11.5px;
		font-weight: 600;
	}
</style>
