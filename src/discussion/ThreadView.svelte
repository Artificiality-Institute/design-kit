<script lang="ts">
	import Composer, { type StagedImage } from './Composer.svelte';
	import PostCard, { type DiscussionPostItem, type PostQuoteRef } from './PostCard.svelte';
	import UnreadDivider from './UnreadDivider.svelte';

	interface Props {
		title: string;
		posts: DiscussionPostItem[];
		/** ID of the first unread reply (held steady during the current reading session). */
		firstUnreadPostId?: string | null;
		unreadSinceLabel?: string;
		allowImages?: boolean;
		busy?: boolean;
		onEditPost?: (post: DiscussionPostItem) => void;
		onSubmitReply?: (payload: {
			title: string;
			body: string;
			announce: boolean;
			replyToId: string | null;
			images: StagedImage[];
		}) => Promise<void> | void;
	}

	let {
		title,
		posts,
		firstUnreadPostId = null,
		unreadSinceLabel,
		allowImages = true,
		busy = false,
		onEditPost,
		onSubmitReply
	}: Props = $props();

	let replyingTo = $state<PostQuoteRef | null>(null);

	const firstUnreadIndex = $derived(
		firstUnreadPostId ? posts.findIndex((p) => p.id === firstUnreadPostId) : -1
	);
	const unreadCount = $derived(firstUnreadIndex >= 0 ? posts.length - firstUnreadIndex : 0);

	function startQuoteReply(post: DiscussionPostItem) {
		const clean = post.body.replace(/\s+/g, ' ').trim();
		replyingTo = {
			id: post.id,
			authorName: post.authorName,
			excerpt: clean.length > 96 ? `${clean.slice(0, 96)}…` : clean
		};
	}
</script>

<section class="dk-thread">
	<header class="dk-thread-head">
		<h1 class="lf-page-title">{title}</h1>
		{#if unreadCount > 0}
			<a href="#first-unread" class="dk-jump-unread">
				Jump to {unreadCount === 1 ? 'first unread reply' : `${unreadCount} unread replies`} ↓
			</a>
		{/if}
	</header>

	<div class="dk-thread-posts">
		{#each posts as post, idx (post.id)}
			{#if idx === firstUnreadIndex && idx > 0}
				<UnreadDivider count={unreadCount} sinceLabel={unreadSinceLabel} />
			{/if}
			<PostCard
				{post}
				onReply={onSubmitReply ? startQuoteReply : undefined}
				onEdit={onEditPost}
			/>
		{/each}
	</div>

	{#if onSubmitReply}
		<div class="dk-thread-composer">
			<Composer
				mode="reply"
				{replyingTo}
				{allowImages}
				{busy}
				onClearReply={() => (replyingTo = null)}
				onSubmit={async (payload) => {
					await onSubmitReply(payload);
					replyingTo = null;
				}}
			/>
		</div>
	{/if}
</section>

<style>
	.dk-thread {
		max-width: var(--measure-base);
	}
	.dk-thread-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.75rem;
		padding-bottom: 1rem;
		border-bottom: 1px solid var(--border);
	}
	.dk-jump-unread {
		display: inline-flex;
		align-items: center;
		padding: 0.28rem 0.68rem;
		border-radius: var(--radius-pill);
		background: var(--paper-warm);
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		font-weight: 500;
		color: var(--accent-warm-deep);
		text-decoration: none;
	}
	.dk-thread-composer {
		margin-top: 1.5rem;
	}
</style>
