<script lang="ts">
	interface Props {
		date: string;
		description: string;
		amount: string;
		status?: 'paid' | 'pending' | 'refunded' | 'comp' | string;
		receiptHref?: string;
	}

	let { date, description, amount, status = 'paid', receiptHref }: Props = $props();
</script>

<div class="dk-receipt-line">
	<span class="dk-receipt-date">{date}</span>
	<span class="dk-receipt-desc">{description}</span>
	<span class="dk-receipt-amount">{amount}</span>
	<span class="dk-receipt-status" data-status={status}>{status}</span>
	{#if receiptHref}
		<a href={receiptHref} class="dk-receipt-link">Receipt →</a>
	{/if}
</div>

<style>
	.dk-receipt-line {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.5rem 1rem;
		padding-block: 0.75rem;
		border-bottom: 1px solid var(--border);
		font-size: var(--text-sm);
	}
	.dk-receipt-date {
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--fg-muted);
		min-width: 6.5rem;
	}
	.dk-receipt-desc {
		flex: 1;
		min-width: 12rem;
		font-family: var(--font-serif);
		color: var(--fg-1);
	}
	.dk-receipt-amount {
		font-family: var(--font-mono);
		font-size: 13px;
		color: var(--fg-1);
	}
	.dk-receipt-status {
		font-family: var(--font-mono);
		font-size: 11px;
		text-transform: uppercase;
		letter-spacing: var(--tracking-label);
		color: var(--fg-muted);
	}
	.dk-receipt-status[data-status='paid'] {
		color: var(--success);
	}
	.dk-receipt-status[data-status='pending'] {
		color: var(--warning-text);
	}
	.dk-receipt-link {
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--link);
	}
</style>
