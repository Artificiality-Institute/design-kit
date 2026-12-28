<script lang="ts">
	interface Props {
		/** Preload Inter UI variable font in addition to Hedvig + Literata Regular. */
		includeUi?: boolean;
		/** Base static fonts path (defaults to `/fonts`). */
		basePath?: string;
	}
	let { includeUi = true, basePath = '/fonts' }: Props = $props();
</script>

<link
	rel="preload"
	as="font"
	type="font/woff2"
	crossorigin="anonymous"
	href="{basePath}/HedvigLettersSerif_18pt-Regular.woff2"
/>
<link
	rel="preload"
	as="font"
	type="font/woff2"
	crossorigin="anonymous"
	href="{basePath}/Literata_18pt-Regular.woff2"
/>
{#if includeUi}
	<link
		rel="preload"
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
		href="{basePath}/Inter[opsz,wght].woff2"
	/>
{/if}
