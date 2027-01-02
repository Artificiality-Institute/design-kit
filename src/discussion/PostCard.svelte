<script lang="ts">
	import type { Snippet } from 'svelte';
	import LinkCard, { type LinkPreviewData } from './LinkCard.svelte';
	import { parseDiscussionBody, type InlineSpan } from './safeFormat.js';

	export interface PostImageItem {
		src: string;
		alt: string;
		width?: number;
		height?: number;
	}

	export interface PostQuoteRef {
		id: string;
		authorName: string;
		excerpt: string;
	}

	export interface DiscussionPostItem {
		id: string;
		authorName: string;
		authorContext?: string;
		authorRole?: string;
		createdAtLabel: string;
		edited?: boolean;
		announced?: boolean;
		isNew?: boolean;
		body: string;
		replyTo?: PostQuoteRef | null;
		images?: PostImageItem[];
		preview?: LinkPreviewData | null;
		mine?: boolean;
		pending?: boolean;
	}

	interface Props {
		post: DiscussionPostItem;
		editing?: boolean;
		onReply?: (post: DiscussionPostItem) => void;
		onEdit?: (post: DiscussionPostItem) => void;
		editForm?: Snippet;
		mediaSlot?: Snippet;
		actionsExtra?: Snippet;
		belowActions?: Snippet;
	}

	let {
		post,
		editing = false,
		onReply,
		onEdit,
		editForm,
		mediaSlot,
		actionsExtra,
		belowActions
	}: Props = $props();

	const blocks = $derived(parseDiscussionBody(post.body));
	const hasFooter = $derived(Boolean(onReply || (post.mine && onEdit) || actionsExtra));
</script>

{#snippet renderSpans(spans: InlineSpan[])}
	{#each spans as sp, idx (idx)}
		{#if sp.type === 'bold'}
			<strong>{sp.text}</strong>
		{:else if sp.type === 'italic'}
			<em>{sp.text}</em>
		{:else if sp.type === 'link'}
			<a
				href={sp.href}
				target={sp.href.startsWith('http') ? '_blank' : undefined}
				rel={sp.href.startsWith('http') ? 'noopener noreferrer' : undefined}>{sp.label}</a
			>
		{:else}
			{sp.text}
		{/if}
	{/each}
{/snippet}

<article
	id="p-{post.id}"
	class="dk-post {post.pending ? 'dk-post-pending' : ''} {post.isNew ? 'dk-post-fresh' : ''}"
	aria-busy={post.pending ? 'true' : undefined}
>
	<header class="dk-post-head">
		<div class="dk-post-byline">
			<span class="dk-post-author">{post.authorName}</span>
			{#if post.authorContext}
				<span class="dk-post-context">· {post.authorContext}</span>
			{/if}
			{#if post.authorRole}
				<span class="dk-post-role">{post.authorRole}</span>
			{/if}
			{#if post.announced}
				<span class="dk-post-announce">Announcement</span>
			{/if}
			{#if post.isNew}
				<span class="dk-post-new">New</span>
			{/if}
		</div>
		<div class="dk-post-meta">
			<a href="#p-{post.id}" class="lf-quiet">{post.createdAtLabel}</a>
			{#if post.edited}
				<span>· edited</span>
			{/if}
		</div>
	</header>

	{#if post.replyTo}
		<a href="#p-{post.replyTo.id}" class="dk-quote-chip">
			<span class="dk-quote-author">Replying to {post.replyTo.authorName}:</span>
			<span class="dk-quote-excerpt">“{post.replyTo.excerpt}”</span>
		</a>
	{/if}

	{#if editing && editForm}
		{@render editForm()}
	{:else}
		{#if post.body}
			<div class="dk-post-body">
				{#each blocks as block, bIdx (bIdx)}
					{#if block.type === 'paragraph'}
						<p>{@render renderSpans(block.spans)}</p>
					{:else if block.type === 'quote'}
						<blockquote class="dk-post-quote">{@render renderSpans(block.spans)}</blockquote>
					{:else if block.type === 'ul'}
						<ul>
							{#each block.items as item, iIdx (iIdx)}
								<li>{@render renderSpans(item)}</li>
							{/each}
						</ul>
					{:else if block.type === 'ol'}
						<ol>
							{#each block.items as item, iIdx (iIdx)}
								<li>{@render renderSpans(item)}</li>
							{/each}
						</ol>
					{/if}
				{/each}
			</div>
		{/if}

		{#if mediaSlot}
			{@render mediaSlot()}
		{:else}
			{#if post.images && post.images.length > 0}
				<div class="dk-post-images">
					{#each post.images as img (img.src)}
						<figure class="dk-post-figure">
							<img
								src={img.src}
								alt={img.alt}
								width={img.width}
								height={img.height}
								loading="lazy"
								class="dk-post-img"
							/>
						</figure>
					{/each}
				</div>
			{/if}

			{#if post.preview}
				<LinkCard preview={post.preview} />
			{/if}
		{/if}

		{#if hasFooter}
			<footer class="dk-post-foot">
				{#if onReply}
					<button type="button" class="dk-post-action" onclick={() => onReply(post)}>Reply</button>
				{/if}
				{#if post.mine && onEdit}
					<button type="button" class="dk-post-action" onclick={() => onEdit(post)}>Edit</button>
				{/if}
				{#if actionsExtra}
					{@render actionsExtra()}
				{/if}
			</footer>
		{/if}

		{#if belowActions}
			{@render belowActions()}
		{/if}
	{/if}
</article>

<style>
	.dk-post {
		padding-block: 1.1rem;
		border-top: 1px solid var(--border);
		scroll-margin-top: 4.5rem;
	}
	.dk-post:target {
		background: color-mix(in oklab, var(--sand) 45%, transparent);
		border-radius: var(--radius-sm);
		padding-inline: 0.65rem;
		margin-inline: -0.65rem;
	}
	.dk-post-fresh {
		border-left: 3px solid var(--primary);
		padding-left: 0.75rem;
		margin-left: -0.95rem;
	}
	.dk-post-pending {
		opacity: 0.72;
	}
	.dk-post-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.35rem 1rem;
		margin-bottom: 0.45rem;
	}
	.dk-post-byline {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem 0.45rem;
	}
	.dk-post-author {
		font-family: var(--font-ui);
		font-size: var(--text-sm);
		font-weight: 600;
		color: var(--fg-1);
	}
	.dk-post-context {
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-muted);
	}
	.dk-post-role,
	.dk-post-announce,
	.dk-post-new {
		padding: 0.08rem 0.48rem;
		border-radius: var(--radius-pill);
		font-family: var(--font-ui);
		font-size: 11px;
		font-weight: 600;
	}
	.dk-post-role {
		background: var(--paper-warm);
		color: var(--fg-2);
	}
	.dk-post-announce {
		background: var(--primary);
		color: var(--on-primary);
		font-family: var(--font-mono);
		font-size: 10.5px;
		text-transform: uppercase;
		letter-spacing: var(--tracking-label);
	}
	.dk-post-new {
		background: var(--primary);
		color: var(--on-primary);
	}
	.dk-post-meta {
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-muted);
	}
	.dk-quote-chip {
		display: inline-flex;
		flex-wrap: wrap;
		gap: 0.3rem;
		margin-bottom: 0.55rem;
		padding: 0.3rem 0.6rem;
		background: var(--paper-soft);
		border-left: 2px solid var(--primary);
		border-radius: var(--radius-xs);
		font-family: var(--font-ui);
		font-size: 12.5px;
		color: var(--fg-2);
		text-decoration: none;
	}
	.dk-quote-author {
		font-weight: 600;
	}
	.dk-quote-excerpt {
		color: var(--fg-muted);
	}
	.dk-post-body {
		font-family: var(--font-serif);
		font-size: var(--text-base);
		line-height: var(--leading-relaxed);
		color: var(--fg-1);
		overflow-wrap: anywhere;
	}
	.dk-post-body p {
		margin: 0;
	}
	.dk-post-body > * + * {
		margin-top: 0.72em;
	}
	.dk-post-body ul,
	.dk-post-body ol {
		margin: 0.5em 0 0;
		padding-left: 1.4em;
	}
	.dk-post-quote {
		font-size: var(--text-base);
		margin: 0.6em 0;
		padding-left: 0.9rem;
		border-left: 2px solid var(--border-strong);
		color: var(--fg-2);
	}
	.dk-post-images {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
		gap: 0.65rem;
		margin-top: 0.75rem;
	}
	.dk-post-figure {
		margin: 0;
	}
	.dk-post-img {
		display: block;
		max-width: 100%;
		max-height: 22rem;
		width: auto;
		height: auto;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
	}
	.dk-post-foot {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.85rem;
		margin-top: 0.6rem;
	}
	.dk-post-action {
		background: none;
		border: 0;
		padding: 0;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-2);
		text-decoration: underline;
		cursor: pointer;
	}
	.dk-post-action:hover {
		color: var(--primary);
	}
</style>
