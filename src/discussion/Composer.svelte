<script lang="ts">
	import type { PostQuoteRef } from './PostCard.svelte';

	export interface StagedImage {
		id: string;
		blob: Blob;
		previewUrl: string;
		alt: string;
		width: number;
		height: number;
	}

	interface Props {
		mode?: 'reply' | 'conversation';
		title?: string;
		body?: string;
		replyingTo?: PostQuoteRef | null;
		canAnnounce?: boolean;
		allowImages?: boolean;
		maxImages?: number;
		busy?: boolean;
		submitLabel?: string;
		onClearReply?: () => void;
		onSubmit: (payload: {
			title: string;
			body: string;
			announce: boolean;
			replyToId: string | null;
			images: StagedImage[];
		}) => Promise<void> | void;
	}

	let {
		mode = 'reply',
		title = $bindable(''),
		body = $bindable(''),
		replyingTo = null,
		canAnnounce = false,
		allowImages = true,
		maxImages = 4,
		busy = false,
		submitLabel,
		onClearReply,
		onSubmit
	}: Props = $props();

	let announce = $state(false);
	let images = $state<StagedImage[]>([]);
	let resizeError = $state('');
	let fileInputEl = $state<HTMLInputElement | null>(null);

	const missingAlt = $derived(images.some((img) => !img.alt.trim()));
	const hasContent = $derived(Boolean(body.trim() || images.length > 0));
	const needsTitle = $derived(mode === 'conversation' && !title.trim());
	const canSend = $derived(!busy && hasContent && !needsTitle && !missingAlt);

	async function resizeImageToJpeg(file: File): Promise<StagedImage> {
		const bitmap = await createImageBitmap(file);
		const maxEdge = 1600;
		const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
		const width = Math.max(1, Math.round(bitmap.width * scale));
		const height = Math.max(1, Math.round(bitmap.height * scale));
		const canvas = document.createElement('canvas');
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext('2d');
		if (!ctx) throw new Error('Canvas unavailable');
		ctx.fillStyle = '#FFFFFF';
		ctx.fillRect(0, 0, width, height);
		ctx.drawImage(bitmap, 0, 0, width, height);
		bitmap.close?.();

		const blob = await new Promise<Blob>((resolve, reject) => {
			canvas.toBlob(
				(b) => (b ? resolve(b) : reject(new Error('Could not encode JPEG'))),
				'image/jpeg',
				0.84
			);
		});
		if (blob.size > 4 * 1024 * 1024) {
			throw new Error('Image is still larger than 4 MB after resizing.');
		}
		return {
			id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
			blob,
			previewUrl: URL.createObjectURL(blob),
			alt: '',
			width,
			height
		};
	}

	async function addFiles(fileList: FileList | File[]) {
		if (!allowImages) return;
		resizeError = '';
		const incoming = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
		for (const file of incoming) {
			if (images.length >= maxImages) {
				resizeError = `Up to ${maxImages} pictures per post.`;
				break;
			}
			try {
				const staged = await resizeImageToJpeg(file);
				images = [...images, staged];
				queueMicrotask(() => {
					const el = document.getElementById(`dk-alt-${staged.id}`) as HTMLInputElement | null;
					el?.focus();
				});
			} catch (err: any) {
				resizeError = err?.message ?? 'Could not read that image.';
			}
		}
	}

	function removeImage(id: string) {
		const target = images.find((i) => i.id === id);
		if (target) URL.revokeObjectURL(target.previewUrl);
		images = images.filter((i) => i.id !== id);
	}

	function handlePaste(e: ClipboardEvent) {
		const files = e.clipboardData?.files;
		if (files && files.length > 0 && Array.from(files).some((f) => f.type.startsWith('image/'))) {
			e.preventDefault();
			void addFiles(files);
		}
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!canSend) return;
		await onSubmit({
			title: title.trim(),
			body: body.trim(),
			announce,
			replyToId: replyingTo?.id ?? null,
			images
		});
	}
</script>

<form onsubmit={handleSubmit} class="dk-composer pb-safe">
	{#if replyingTo}
		<div class="dk-composer-reply-chip">
			<span>
				Replying to <strong>{replyingTo.authorName}</strong>: “{replyingTo.excerpt}”
			</span>
			{#if onClearReply}
				<button
					type="button"
					class="dk-composer-chip-close"
					aria-label="Cancel quote reply"
					onclick={onClearReply}
				>
					✕
				</button>
			{/if}
		</div>
	{/if}

	{#if mode === 'conversation'}
		<label class="label" for="dk-comp-title">Conversation title</label>
		<input
			id="dk-comp-title"
			type="text"
			class="dk-composer-title"
			bind:value={title}
			maxlength="200"
			placeholder="What is this conversation about?"
			required
		/>
	{/if}

	<label class="label" for="dk-comp-body">
		{mode === 'conversation' ? 'Opening note' : 'Your reply'}
	</label>
	<textarea
		id="dk-comp-body"
		rows={mode === 'conversation' ? 5 : 4}
		class="dk-composer-textarea"
		bind:value={body}
		onpaste={handlePaste}
		placeholder="Write plainly. **bold**, *italic*, > quotes, - lists, and links are supported."
	></textarea>

	{#if images.length > 0}
		<div class="dk-composer-imgs">
			{#each images as img (img.id)}
				<div class="dk-composer-img-card">
					<div class="dk-composer-img-top">
						<img src={img.previewUrl} alt={img.alt || 'Attached preview'} class="dk-composer-thumb" />
						<button
							type="button"
							class="dk-composer-remove"
							onclick={() => removeImage(img.id)}
						>
							Remove
						</button>
					</div>
					<label class="label" for="dk-alt-{img.id}">
						Describe this picture for screen readers (required)
					</label>
					<input
						id="dk-alt-{img.id}"
						type="text"
						class="dk-composer-alt"
						bind:value={img.alt}
						maxlength="300"
						placeholder="e.g. Whiteboard diagram comparing clinical triage steps"
						required
					/>
				</div>
			{/each}
		</div>
	{/if}

	{#if resizeError}
		<p class="dk-composer-err" role="alert">{resizeError}</p>
	{/if}

	<div class="dk-composer-bar">
		<div class="dk-composer-tools">
			{#if allowImages && images.length < maxImages}
				<input
					bind:this={fileInputEl}
					type="file"
					accept="image/*"
					multiple
					hidden
					onchange={(e) => {
						const files = (e.currentTarget as HTMLInputElement).files;
						if (files) void addFiles(files);
						(e.currentTarget as HTMLInputElement).value = '';
					}}
				/>
				<button
					type="button"
					class="dk-composer-attach"
					onclick={() => fileInputEl?.click()}
				>
					Attach picture
				</button>
			{/if}

			{#if canAnnounce && mode === 'conversation'}
				<label class="dk-composer-announce">
					<input type="checkbox" bind:checked={announce} />
					<span>Email everyone in this cohort</span>
				</label>
			{/if}
		</div>

		<button type="submit" class="dk-composer-submit" disabled={!canSend}>
			{busy
				? 'Posting…'
				: submitLabel ?? (mode === 'conversation' ? 'Start conversation' : 'Post reply')}
		</button>
	</div>
</form>

<style>
	.dk-composer {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		padding: 1rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		background: var(--bg);
	}
	.dk-composer-reply-chip {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.38rem 0.65rem;
		background: var(--paper-soft);
		border-left: 2px solid var(--primary);
		border-radius: var(--radius-xs);
		font-family: var(--font-ui);
		font-size: 12.5px;
		color: var(--fg-2);
	}
	.dk-composer-chip-close {
		background: none;
		border: 0;
		cursor: pointer;
		color: var(--fg-muted);
	}
	.dk-composer-title,
	.dk-composer-textarea,
	.dk-composer-alt {
		width: 100%;
		box-sizing: border-box;
		padding: 0.55rem 0.7rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-sm);
		background: var(--paper-pure);
		color: var(--fg-1);
		font-family: var(--font-serif);
		font-size: var(--text-base);
	}
	.dk-composer-textarea {
		line-height: 1.5;
		resize: vertical;
	}
	.dk-composer-alt {
		font-family: var(--font-ui);
		font-size: var(--text-xs);
	}
	.dk-composer-imgs {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
		margin-top: 0.25rem;
	}
	.dk-composer-img-card {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		padding: 0.65rem;
		background: var(--paper-soft);
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
	}
	.dk-composer-img-top {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.75rem;
	}
	.dk-composer-thumb {
		max-height: 5.5rem;
		width: auto;
		border-radius: var(--radius-xs);
		border: 1px solid var(--border);
	}
	.dk-composer-remove {
		background: none;
		border: 0;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--danger);
		cursor: pointer;
	}
	.dk-composer-err {
		margin: 0;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--danger);
	}
	.dk-composer-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.65rem;
		margin-top: 0.35rem;
	}
	.dk-composer-tools {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.85rem;
	}
	.dk-composer-attach {
		padding: 0.38rem 0.7rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-pill);
		background: var(--paper-soft);
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-1);
		cursor: pointer;
	}
	.dk-composer-announce {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--fg-2);
	}
	.dk-composer-submit {
		padding: 0.52rem 1.05rem;
		border: 0;
		border-radius: var(--radius-pill);
		background: var(--primary);
		color: var(--on-primary);
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		font-weight: 500;
		cursor: pointer;
	}
	.dk-composer-submit:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}
</style>
