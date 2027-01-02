<script lang="ts">
	import type { PostImageItem } from './PostCard.svelte';

	interface Props {
		images: PostImageItem[];
		openIndex?: number | null;
		onClose?: () => void;
	}

	let { images, openIndex = $bindable(null), onClose }: Props = $props();

	let dialogEl = $state<HTMLDialogElement | null>(null);

	const activeImage = $derived(
		openIndex !== null && openIndex >= 0 && openIndex < images.length ? images[openIndex] : null
	);
	const total = $derived(images.length);

	$effect(() => {
		const el = dialogEl;
		if (!el) return;
		if (activeImage && !el.open) {
			el.showModal();
		} else if (!activeImage && el.open) {
			el.close();
		}
	});

	function close() {
		openIndex = null;
		onClose?.();
	}

	function prev() {
		if (openIndex === null || total <= 1) return;
		openIndex = (openIndex - 1 + total) % total;
	}

	function next() {
		if (openIndex === null || total <= 1) return;
		openIndex = (openIndex + 1) % total;
	}

	function handleKeydown(e: KeyboardEvent) {
		if (!activeImage) return;
		if (e.key === 'ArrowLeft' && total > 1) {
			e.preventDefault();
			prev();
		} else if (e.key === 'ArrowRight' && total > 1) {
			e.preventDefault();
			next();
		}
	}

	function handleBackdropClick(e: MouseEvent) {
		if (e.target === dialogEl) close();
	}
</script>

<dialog
	bind:this={dialogEl}
	class="dk-lightbox"
	aria-label="Image viewer"
	oncancel={(e) => {
		e.preventDefault();
		close();
	}}
	onkeydown={handleKeydown}
	onclick={handleBackdropClick}
>
	{#if activeImage}
		<div class="dk-lightbox-frame">
			<div class="dk-lightbox-top">
				<span class="dk-lightbox-count">
					{#if total > 1 && openIndex !== null}
						{openIndex + 1} of {total}
					{:else}
						Image
					{/if}
				</span>
				<button type="button" class="dk-lightbox-close" onclick={close}>Close</button>
			</div>

			<div class="dk-lightbox-stage">
				{#if total > 1}
					<button
						type="button"
						class="dk-lightbox-nav"
						aria-label="Previous image"
						onclick={prev}
					>
						‹
					</button>
				{/if}

				<img
					src={activeImage.src}
					alt={activeImage.alt}
					class="dk-lightbox-img"
				/>

				{#if total > 1}
					<button
						type="button"
						class="dk-lightbox-nav"
						aria-label="Next image"
						onclick={next}
					>
						›
					</button>
				{/if}
			</div>

			{#if activeImage.alt}
				<p class="dk-lightbox-caption">{activeImage.alt}</p>
			{/if}
		</div>
	{/if}
</dialog>

<style>
	.dk-lightbox {
		padding: 0;
		border: 0;
		border-radius: var(--radius-md);
		background: transparent;
		max-width: min(96vw, 76rem);
		max-height: 94vh;
		overflow: visible;
	}
	.dk-lightbox::backdrop {
		background: color-mix(in oklab, #141210 78%, transparent);
		backdrop-filter: blur(4px);
	}
	.dk-lightbox-frame {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
		padding: 0.9rem 1rem 1.05rem;
		background: var(--paper-pure);
		color: var(--fg-1);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		box-shadow: 0 24px 64px color-mix(in oklab, #000 32%, transparent);
	}
	.dk-lightbox-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.dk-lightbox-count {
		font-family: var(--font-mono);
		font-size: 11.5px;
		letter-spacing: var(--tracking-label);
		text-transform: uppercase;
		color: var(--fg-muted);
	}
	.dk-lightbox-close {
		padding: 0.25rem 0.68rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-pill);
		background: var(--paper-soft);
		color: var(--fg-1);
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		cursor: pointer;
	}
	.dk-lightbox-close:hover {
		background: var(--paper-warm);
	}
	.dk-lightbox-stage {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.6rem;
	}
	.dk-lightbox-img {
		display: block;
		max-width: min(82vw, 70rem);
		max-height: 76vh;
		width: auto;
		height: auto;
		object-fit: contain;
		border-radius: var(--radius-sm);
		border: 1px solid var(--border);
		background: var(--bg);
	}
	.dk-lightbox-nav {
		flex: none;
		width: 2.25rem;
		height: 2.25rem;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border: 1px solid var(--border-strong);
		border-radius: 50%;
		background: var(--paper-soft);
		color: var(--fg-1);
		font-family: var(--font-ui);
		font-size: 1.35rem;
		line-height: 1;
		cursor: pointer;
	}
	.dk-lightbox-nav:hover {
		background: var(--paper-warm);
	}
	.dk-lightbox-caption {
		margin: 0;
		font-family: var(--font-serif);
		font-size: var(--text-sm);
		line-height: 1.45;
		color: var(--fg-2);
		text-align: center;
		max-width: 58ch;
		align-self: center;
	}
</style>
