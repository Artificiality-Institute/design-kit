<script lang="ts">
	interface Props {
		size?: number;
		tone?: 'primary' | 'ink' | 'paper' | 'current';
		label?: string;
	}
	let { size = 24, tone = 'primary', label }: Props = $props();

	const fill = $derived(
		tone === 'paper'
			? 'var(--paper)'
			: tone === 'ink'
				? 'var(--ink-900)'
				: tone === 'current'
					? 'currentColor'
					: 'var(--primary)'
	);
	const counter = $derived(tone === 'paper' ? 'var(--ink-900)' : 'var(--paper)');
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 28 28"
	fill="none"
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : 'true'}
	style="flex: none; display: inline-block; vertical-align: middle;"
>
	<circle cx="14" cy="14" r="13" fill={fill} />
	<path
		d="M14 6.6L20.4 20.4H17.7L16.25 17.1H11.75L10.3 20.4H7.6L14 6.6ZM12.65 14.95H15.35L14 11.75L12.65 14.95Z"
		fill={counter}
	/>
</svg>
