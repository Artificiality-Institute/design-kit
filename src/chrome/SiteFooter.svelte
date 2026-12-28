<script lang="ts">
	import Wordmark from './Wordmark.svelte';

	export interface FooterLink {
		href: string;
		title: string;
		external?: boolean;
		reload?: boolean;
	}

	const DEFAULT_INSTITUTE_LINKS: FooterLink[] = [
		{ href: 'https://www.artificialityinstitute.org/', title: 'Artificiality Institute', external: true },
		{ href: 'https://journal.artificialityinstitute.org/', title: 'The Journal', external: true },
		{ href: 'https://commons.artificialityinstitute.org/', title: 'The Commons: our data', external: true },
		{ href: 'https://community.artificialityinstitute.org/', title: 'Community', external: true },
		{ href: 'https://community.artificialityinstitute.org/account', title: 'Your account', external: true },
		{ href: 'https://www.artificialityinstitute.org/summit', title: 'The Summit', external: true },
		{ href: 'https://www.artificialityinstitute.org/donate', title: 'Give', external: true }
	];

	interface Props {
		property?: string;
		summary?: string;
		localHeading?: string;
		localLinks?: FooterLink[];
		instituteLinks?: FooterLink[];
	}

	let {
		property = 'Artificiality Institute',
		summary = 'A nonprofit research and educational institution studying how people and societies live with artificial intelligence.',
		localHeading = 'On this site',
		localLinks = [],
		instituteLinks = DEFAULT_INSTITUTE_LINKS
	}: Props = $props();
</script>

<footer class="dk-footer pb-safe">
	<div class="dk-footer-inner {localLinks.length > 0 ? 'dk-footer-3col' : 'dk-footer-2col'}">
		<div class="dk-footer-col">
			<Wordmark property={property === 'Artificiality Institute' ? undefined : property} />
			<p class="lf-summary dk-footer-summary">{summary}</p>
		</div>

		{#if localLinks.length > 0}
			<nav aria-label={localHeading} class="dk-footer-nav">
				<div class="label dk-footer-label">{localHeading}</div>
				{#each localLinks as link (link.href)}
					<a
						href={link.href}
						class="lf-quiet dk-footer-link"
						rel={link.external ? 'noopener' : undefined}
						data-sveltekit-reload={link.reload ? '' : undefined}
					>
						{link.title}{link.external ? ' ↗' : ''}
					</a>
				{/each}
			</nav>
		{/if}

		<nav aria-label="Across the Institute" class="dk-footer-nav">
			<div class="label dk-footer-label">Across the Institute</div>
			{#each instituteLinks as link (link.href)}
				<a
					href={link.href}
					class="lf-quiet dk-footer-link"
					rel={link.external ? 'noopener' : undefined}
				>
					{link.title}{link.external ? ' ↗' : ''}
				</a>
			{/each}
		</nav>
	</div>
</footer>

<style>
	.dk-footer {
		margin-top: 3rem;
		border-top: 1px solid var(--border);
		background: var(--paper-soft);
	}
	.dk-footer-inner {
		max-width: var(--container);
		margin-inline: auto;
		padding: 2.5rem 18px;
		display: grid;
		gap: 2rem;
	}
	@media (min-width: 40rem) {
		.dk-footer-inner {
			padding-inline: 2rem;
		}
		.dk-footer-3col {
			grid-template-columns: 1.4fr 1fr 1fr;
		}
		.dk-footer-2col {
			grid-template-columns: 1.5fr 1fr;
		}
	}
	.dk-footer-col {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}
	.dk-footer-summary {
		max-width: 24rem;
	}
	.dk-footer-nav {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		font-family: var(--font-serif);
		font-size: 15px;
	}
	.dk-footer-label {
		margin-bottom: 0.25rem;
	}
	.dk-footer-link {
		color: var(--fg-2);
	}
	.dk-footer-link:hover {
		color: var(--fg-1);
	}
</style>
