<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		variant?: 'primary' | 'secondary' | 'ghost' | 'warm' | 'danger';
		size?: 'sm' | 'md' | 'lg';
		pill?: boolean;
		type?: 'button' | 'submit' | 'reset';
		href?: string;
		disabled?: boolean;
		fullWidth?: boolean;
		ariaLabel?: string;
		onclick?: (e: MouseEvent) => void;
		children: Snippet;
	}

	let {
		variant = 'primary',
		size = 'md',
		pill = false,
		type = 'button',
		href,
		disabled = false,
		fullWidth = false,
		ariaLabel,
		onclick,
		children
	}: Props = $props();

	const classes = $derived(
		[
			'dk-btn',
			`dk-btn-${variant}`,
			`dk-btn-${size}`,
			pill ? 'dk-btn-pill' : '',
			fullWidth ? 'dk-btn-full' : ''
		]
			.filter(Boolean)
			.join(' ')
	);
</script>

{#if href && !disabled}
	<a {href} class={classes} aria-label={ariaLabel} {onclick}>
		{@render children()}
	</a>
{:else}
	<button {type} class={classes} {disabled} aria-label={ariaLabel} {onclick}>
		{@render children()}
	</button>
{/if}

<style>
	.dk-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		border-radius: var(--radius-md);
		border: 1px solid transparent;
		font-family: var(--font-ui);
		font-weight: 500;
		line-height: 1.25;
		text-decoration: none;
		cursor: pointer;
		white-space: nowrap;
		transition: background var(--duration-fast) var(--ease-out),
			border-color var(--duration-fast) var(--ease-out),
			color var(--duration-fast) var(--ease-out);
	}
	.dk-btn:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}
	.dk-btn-sm {
		padding: 0.38rem 0.72rem;
		font-size: var(--text-xs);
	}
	.dk-btn-md {
		padding: 0.56rem 1rem;
		font-size: var(--text-sm);
	}
	.dk-btn-lg {
		padding: 0.72rem 1.3rem;
		font-size: var(--text-base);
	}
	.dk-btn-pill {
		border-radius: var(--radius-pill);
	}
	.dk-btn-full {
		width: 100%;
	}
	.dk-btn-primary {
		background: var(--primary);
		color: var(--on-primary);
	}
	.dk-btn-primary:hover:not(:disabled) {
		background: var(--primary-deep);
		color: var(--on-primary);
	}
	.dk-btn-secondary {
		background: var(--bg);
		border-color: var(--border-strong);
		color: var(--fg-1);
	}
	.dk-btn-secondary:hover:not(:disabled) {
		background: var(--paper-soft);
	}
	.dk-btn-ghost {
		background: transparent;
		color: var(--fg-2);
	}
	.dk-btn-ghost:hover:not(:disabled) {
		background: var(--paper-soft);
		color: var(--fg-1);
	}
	.dk-btn-warm {
		background: var(--accent-warm-deep);
		color: var(--on-accent-warm);
	}
	.dk-btn-warm:hover:not(:disabled) {
		background: color-mix(in oklab, var(--accent-warm-deep) 88%, var(--ink-1000));
		color: var(--on-accent-warm);
	}
	.dk-btn-danger {
		background: var(--danger);
		color: var(--on-danger);
	}
	.dk-btn-danger:hover:not(:disabled) {
		background: color-mix(in oklab, var(--danger) 88%, var(--ink-1000));
		color: var(--on-danger);
	}
</style>
