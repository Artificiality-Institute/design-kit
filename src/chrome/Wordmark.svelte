<script lang="ts">
	import Monogram from './Monogram.svelte';

	interface Props {
		/** Optional property title shown as the primary display title (e.g. "The Journal", "Community"). */
		property?: string;
		/** Show the circular monogram mark beside the lockup. */
		showMark?: boolean;
		/** Visual tone when placed on dark or brand surfaces. */
		tone?: 'default' | 'inverse';
		/** Use image asset wordmark when no property name is supplied. */
		assetSrc?: string;
	}
	let {
		property,
		showMark = true,
		tone = 'default',
		assetSrc
	}: Props = $props();

	const fg = $derived(tone === 'inverse' ? 'var(--paper)' : 'var(--fg-1)');
	const sub = $derived(tone === 'inverse' ? 'var(--ink-200)' : 'var(--fg-muted)');
</script>

<span class="dk-wordmark">
	{#if assetSrc && !property}
		<img src={assetSrc} alt="Artificiality Institute" class="dk-wordmark-img" />
	{:else if property}
		{#if showMark}
			<Monogram size={22} tone={tone === 'inverse' ? 'paper' : 'primary'} />
		{/if}
		<span class="dk-wordmark-text">
			<span class="dk-wordmark-property" style="color: {fg}">{property}</span>
			<span class="label dk-wordmark-inst" style="color: {sub}">Artificiality Institute</span>
		</span>
	{:else}
		{#if showMark}
			<Monogram size={22} tone={tone === 'inverse' ? 'paper' : 'primary'} />
		{/if}
		<span class="dk-wordmark-property" style="color: {fg}">Artificiality Institute</span>
	{/if}
</span>

<style>
	.dk-wordmark {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
		text-decoration: none;
	}
	.dk-wordmark-img {
		height: 1.25rem;
		width: auto;
		display: block;
	}
	.dk-wordmark-text {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.25rem 0.65rem;
	}
	.dk-wordmark-property {
		font-family: var(--font-display);
		font-size: 1.45rem;
		line-height: 1.05;
		letter-spacing: -0.015em;
		font-weight: 400;
	}
	.dk-wordmark-inst {
		line-height: 1;
	}
</style>
