<script lang="ts">
	import Monogram from '../chrome/Monogram.svelte';

	export interface StudioAppLink {
		id: string;
		title: string;
		subtitle?: string;
		href: string;
		badge?: number;
		external?: boolean;
	}

	const DEFAULT_APPS: StudioAppLink[] = [
		{
			id: 'os',
			title: 'Institute OS',
			subtitle: 'Today, People, Gatherings & Stewardship',
			href: 'https://os.artificialityinstitute.org/dashboard'
		},
		{
			id: 'publishing',
			title: 'Publishing Studio',
			subtitle: 'The Journal Desk & Social Carousels',
			href: 'https://studio.artificialityinstitute.org/journal'
		},
		{
			id: 'research',
			title: 'Research Studio',
			subtitle: 'Our Lives with AI — Review, Charts & Decks',
			href: 'https://oregon-ai-index.vercel.app/this-week'
		},
		{
			id: 'faculty',
			title: 'Cohort Faculty Room',
			subtitle: 'Live sessions, handouts & student work',
			href: 'https://tools.artificialityinstitute.org/certification/faculty'
		},
		{
			id: 'community',
			title: 'Community',
			subtitle: 'Member spaces & cross-site conversations',
			href: 'https://community.artificialityinstitute.org/',
			external: true
		}
	];

	interface Props {
		currentAppId: string;
		currentAppTitle?: string;
		apps?: StudioAppLink[];
	}

	let {
		currentAppId,
		currentAppTitle,
		apps = DEFAULT_APPS
	}: Props = $props();

	let open = $state(false);
	let rootEl = $state<HTMLDivElement | null>(null);

	const activeApp = $derived(apps.find((a) => a.id === currentAppId));
	const displayTitle = $derived(currentAppTitle ?? activeApp?.title ?? 'Institute Studio');

	$effect(() => {
		if (!open || typeof document === 'undefined') return;
		function onDoc(e: MouseEvent) {
			if (rootEl && !rootEl.contains(e.target as Node)) open = false;
		}
		function onKey(e: KeyboardEvent) {
			if (e.key === 'Escape') open = false;
		}
		document.addEventListener('mousedown', onDoc);
		document.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('mousedown', onDoc);
			document.removeEventListener('keydown', onKey);
		};
	});
</script>

<div bind:this={rootEl} class="dk-ws-switcher">
	<button
		type="button"
		class="dk-ws-trigger"
		aria-haspopup="menu"
		aria-expanded={open}
		onclick={() => (open = !open)}
	>
		<Monogram size={20} tone="primary" />
		<span class="dk-ws-titles">
			<span class="dk-ws-name">{displayTitle}</span>
			<span class="dk-ws-inst">Artificiality Studio</span>
		</span>
		<span class="dk-ws-caret" aria-hidden="true">▾</span>
	</button>

	{#if open}
		<div role="menu" aria-label="Switch backstage studio" class="dk-ws-menu">
			{#each apps as app (app.id)}
				<a
					role="menuitem"
					href={app.href}
					class="dk-ws-item {app.id === currentAppId ? 'dk-ws-item-current' : ''}"
					rel={app.external ? 'noopener' : undefined}
					onclick={() => (open = false)}
				>
					<span class="dk-ws-item-copy">
						<span class="dk-ws-item-title">
							{app.title}{app.external ? ' ↗' : ''}
						</span>
						{#if app.subtitle}
							<span class="dk-ws-item-sub">{app.subtitle}</span>
						{/if}
					</span>
					{#if app.badge && app.badge > 0}
						<span class="dk-ws-badge">{app.badge}</span>
					{:else if app.id === currentAppId}
						<span class="dk-ws-check" aria-hidden="true">✓</span>
					{/if}
				</a>
			{/each}
		</div>
	{/if}
</div>

<style>
	.dk-ws-switcher {
		position: relative;
	}
	.dk-ws-trigger {
		width: 100%;
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.45rem 0.55rem;
		border: 1px solid transparent;
		border-radius: var(--radius-md);
		background: transparent;
		text-align: left;
		cursor: pointer;
		font-family: var(--font-ui);
	}
	.dk-ws-trigger:hover {
		background: var(--bg);
		border-color: var(--border);
	}
	.dk-ws-titles {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.dk-ws-name {
		font-family: var(--font-display);
		font-size: 15.5px;
		line-height: 1.15;
		color: var(--fg-1);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.dk-ws-inst {
		font-family: var(--font-mono);
		font-size: 11px;
		letter-spacing: 0.04em;
		color: var(--fg-muted);
	}
	.dk-ws-caret {
		font-size: 12px;
		color: var(--fg-muted);
	}
	.dk-ws-menu {
		position: absolute;
		left: 0;
		top: calc(100% + 0.3rem);
		z-index: 70;
		width: min(18rem, 88vw);
		padding: 0.35rem;
		background: var(--bg);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-lg);
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
	}
	.dk-ws-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.5rem 0.6rem;
		border-radius: var(--radius-sm);
		text-decoration: none;
		color: var(--fg-1);
	}
	.dk-ws-item:hover,
	.dk-ws-item-current {
		background: var(--paper-soft);
	}
	.dk-ws-item-copy {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		min-width: 0;
	}
	.dk-ws-item-title {
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 600;
		color: var(--fg-1);
	}
	.dk-ws-item-sub {
		font-family: var(--font-ui);
		font-size: 11.5px;
		color: var(--fg-muted);
	}
	.dk-ws-badge {
		font-family: var(--font-mono);
		font-size: 11px;
		padding: 0.06rem 0.42rem;
		border-radius: var(--radius-pill);
		background: var(--primary);
		color: var(--on-primary);
	}
	.dk-ws-check {
		font-size: 12px;
		color: var(--primary);
		font-weight: 600;
	}
</style>
