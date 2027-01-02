<script lang="ts">
	import type { Snippet } from 'svelte';
	import ImageLightbox from './ImageLightbox.svelte';
	import LinkCard, { type LinkPreviewData } from './LinkCard.svelte';
	import { parseDiscussionBody, type InlineSpan } from './safeFormat.js';

	export interface PostImageItem {
		src: string;
		alt: string;
		width?: number;
		height?: number;
	}

	export interface PostFileItem {
		href: string;
		name: string;
		sizeLabel?: string;
		kindLabel?: string;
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
		isSynthesis?: boolean;
		body: string;
		replyTo?: PostQuoteRef | null;
		images?: PostImageItem[];
		files?: PostFileItem[];
		preview?: LinkPreviewData | null;
		appreciatedCount?: number;
		appreciatedByMe?: boolean;
		mine?: boolean;
		pending?: boolean;
	}

	interface Props {
		post: DiscussionPostItem;
		editing?: boolean;
		mentionNames?: string[];
		onReply?: (post: DiscussionPostItem) => void;
		onEdit?: (post: DiscussionPostItem) => void;
		onAppreciate?: (post: DiscussionPostItem) => void;
		editForm?: Snippet;
		mediaSlot?: Snippet;
		actionsExtra?: Snippet;
		belowActions?: Snippet;
	}

	let {
		post,
		editing = false,
		mentionNames = [],
		onReply,
		onEdit,
		onAppreciate,
		editForm,
		mediaSlot,
		actionsExtra,
		belowActions
	}: Props = $props();

	let lightboxIndex = $state<number | null>(null);

	const blocks = $derived(parseDiscussionBody(post.body, mentionNames));
	const hasFooter = $derived(
		Boolean(onAppreciate || onReply || (post.mine && onEdit) || actionsExtra)
	);
	const appreciateLabel = $derived(
		post.appreciatedCount && post.appreciatedCount > 0
			? `Appreciated · ${post.appreciatedCount}`
			: 'Appreciated'
	);
</script>

{#snippet renderSpans(spans: InlineSpan[])}
	{#each spans as sp, idx (idx)}
		{#if sp.type === 'bold'}
			<strong>{sp.text}</strong>
		{:else if sp.type === 'italic'}
			<em>{sp.text}</em>
		{:else if sp.type === 'mention'}
			<span class="dk-mention">{sp.text}</span>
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
	class="dk-post {post.pending ? 'dk-post-pending' : ''} {post.isNew ? 'dk-post-fresh' : ''} {post.isSynthesis ? 'dk-post-synthesis' : ''}"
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
			{#if post.isSynthesis}
				<span class="dk-post-synth">Key takeaway</span>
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
					{#each post.images as img, idx (img.src)}
						<figure class="dk-post-figure">
							<button
								type="button"
								class="dk-post-img-btn"
								aria-label="Open image: {img.alt}"
								onclick={() => (lightboxIndex = idx)}
							>
								<img
									src={img.src}
									alt={img.alt}
									width={img.width}
									height={img.height}
									loading="lazy"
									class="dk-post-img"
								/>
							</button>
						</figure>
					{/each}
				</div>
				<ImageLightbox images={post.images} bind:openIndex={lightboxIndex} />
			{/if}

			{#if post.files && post.files.length > 0}
				<div class="dk-post-files">
					{#each post.files as file (file.href)}
						<a href={file.href} download={file.name} class="dk-file-chip">
							{#if file.kindLabel}
								<span class="dk-file-kind">{file.kindLabel}</span>
							{/if}
							<span class="dk-file-name">{file.name}</span>
							{#if file.sizeLabel}
								<span class="dk-file-size">{file.sizeLabel}</span>
							{/if}
						</a>
					{/each}
				</div>
			{/if}

			{#if post.preview}
				<LinkCard preview={post.preview} />
			{/if}
		{/if}

		{#if hasFooter}
			<footer class="dk-post-foot">
				{#if onAppreciate && !post.pending}
					<button
						type="button"
						class="dk-ack-btn {post.appreciatedByMe ? 'dk-ack-active' : ''}"
						aria-pressed={Boolean(post.appreciatedByMe)}
						onclick={() => onAppreciate(post)}
					>
						{appreciateLabel}
					</button>
				{/if}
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
	.dk-post-synthesis {
		background: color-mix(in oklab, var(--paper-warm) 55%, transparent);
		border: 1px solid var(--border-strong);
		border-left: 3px solid var(--accent-warm-deep, var(--primary));
		border-radius: var(--radius-md);
		padding: 0.95rem 1.05rem;
		margin-block: 0.4rem;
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
	.dk-post-synth,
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
	.dk-post-synth {
		background: color-mix(in oklab, var(--accent-warm, #c89f5d) 24%, var(--paper-pure));
		color: var(--accent-warm-deep, var(--fg-1));
		border: 1px solid color-mix(in oklab, var(--accent-warm, #c89f5d) 45%, transparent);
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
	.dk-mention {
		font-family: var(--font-ui);
		font-size: 0.92em;
		font-weight: 600;
		color: var(--primary);
		background: color-mix(in oklab, var(--primary) 10%, transparent);
		border-radius: 0.28rem;
		padding: 0 0.25rem;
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
	.dk-post-img-btn {
		display: block;
		padding: 0;
		border: 0;
		background: none;
		cursor: zoom-in;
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
	.dk-post-files {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 0.7rem;
	}
	.dk-file-chip {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.35rem 0.65rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-sm);
		background: var(--paper-soft);
		color: var(--fg-1);
		text-decoration: none;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
	}
	.dk-file-chip:hover {
		background: var(--paper-warm);
	}
	.dk-file-kind {
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: var(--tracking-label);
		padding: 0.08rem 0.32rem;
		border-radius: 3px;
		background: var(--bg);
		border: 1px solid var(--border);
		color: var(--fg-2);
	}
	.dk-file-name {
		font-weight: 500;
	}
	.dk-file-size {
		color: var(--fg-muted);
		font-size: 11px;
	}
	.dk-post-foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem 0.9rem;
		margin-top: 0.65rem;
	}
	.dk-ack-btn {
		padding: 0.2rem 0.62rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-pill);
		background: transparent;
		color: var(--fg-2);
		font-family: var(--font-ui);
		font-size: 12px;
		cursor: pointer;
		transition: background var(--duration-fast) var(--ease-out), border-color var(--duration-fast) var(--ease-out), color var(--duration-fast) var(--ease-out);
	}
	.dk-ack-btn:hover {
		border-color: var(--border-strong);
		background: var(--paper-soft);
		color: var(--fg-1);
	}
	.dk-ack-active {
		border-color: color-mix(in oklab, var(--primary) 45%, var(--border));
		background: color-mix(in oklab, var(--primary) 10%, var(--paper-pure));
		color: var(--primary);
		font-weight: 600;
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
