<script lang="ts">
	interface Props {
		count: number;
		sinceLabel?: string;
		id?: string;
	}

	let { count, sinceLabel, id = 'first-unread' }: Props = $props();

	const text = $derived(
		count <= 1
			? sinceLabel
				? `1 new reply since ${sinceLabel}`
				: '1 new reply'
			: sinceLabel
				? `${count} new replies since ${sinceLabel}`
				: `${count} new replies`
	);
</script>

<div {id} class="dk-unread-divider" role="separator" aria-label={text}>
	<span class="dk-unread-line" aria-hidden="true"></span>
	<span class="dk-unread-pill">{text}</span>
	<span class="dk-unread-line" aria-hidden="true"></span>
</div>

<style>
	.dk-unread-divider {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-block: 1.25rem;
		scroll-margin-top: 4.5rem;
	}
	.dk-unread-line {
		flex: 1;
		border-top: 1px solid var(--accent-warm-deep);
		opacity: 0.55;
	}
	.dk-unread-pill {
		font-family: var(--font-mono);
		font-size: 11px;
		text-transform: uppercase;
		letter-spacing: var(--tracking-label);
		color: var(--accent-warm-deep);
		white-space: nowrap;
	}
</style>
