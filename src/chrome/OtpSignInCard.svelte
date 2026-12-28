<script lang="ts">
	import { isValidOtpCode, normalizeOtpCode, safeNextPath } from '../auth/index.js';
	import Wordmark from './Wordmark.svelte';

	export interface SupabaseAuthLike {
		auth: {
			signInWithOtp: (params: {
				email: string;
				options?: { emailRedirectTo?: string; shouldCreateUser?: boolean };
			}) => Promise<{ error: { message: string } | null }>;
			verifyOtp: (params: {
				email: string;
				token: string;
				type: 'email';
			}) => Promise<{ error: { message: string } | null }>;
			signInWithOAuth?: (params: {
				provider: 'google';
				options?: { redirectTo?: string };
			}) => Promise<{ error: { message: string } | null }>;
		};
	}

	interface Props {
		supabase: SupabaseAuthLike | null;
		propertyTitle?: string;
		intro?: string;
		privacyNote?: string;
		nextPath?: string | null;
		callbackPath?: string;
		problem?: string | null;
		allowGoogle?: boolean;
		shouldCreateUser?: boolean;
		initialEmail?: string;
		fallbackHref?: string;
		onVerified?: (email: string) => void;
	}

	let {
		supabase,
		propertyTitle = 'Sign in',
		intro = 'Enter the email address the Institute knows you by. We will email you a one-time code and a sign-in link.',
		privacyNote = 'Signing in carries across Artificiality Institute properties on this browser.',
		nextPath = '/',
		callbackPath = '/auth/callback',
		problem = null,
		allowGoogle = false,
		shouldCreateUser = true,
		initialEmail = '',
		fallbackHref = '/',
		onVerified
	}: Props = $props();

	let email = $state('');
	let code = $state('');
	let step = $state<'email' | 'code'>('email');
	let busy = $state(false);
	let errorMsg = $state('');
	let cooldown = $state(0);
	let codeInputEl = $state<HTMLInputElement | null>(null);

	$effect(() => {
		if (initialEmail && !email) {
			email = initialEmail;
		}
	});

	$effect(() => {
		if (cooldown <= 0) return;
		const timer = setInterval(() => {
			cooldown = Math.max(0, cooldown - 1);
		}, 1000);
		return () => clearInterval(timer);
	});

	$effect(() => {
		if (step === 'code' && codeInputEl) {
			queueMicrotask(() => codeInputEl?.focus());
		}
	});

	const resolvedNext = $derived(safeNextPath(nextPath, '/'));
	const cleanDigits = $derived(normalizeOtpCode(code));
	const codeReady = $derived(isValidOtpCode(code));

	function buildRedirectUrl(): string {
		if (typeof window === 'undefined') return callbackPath;
		const url = new URL(callbackPath, window.location.origin);
		if (resolvedNext !== '/') {
			url.searchParams.set('next', resolvedNext);
		}
		return url.toString();
	}

	async function handleSendEmail(e: SubmitEvent) {
		e.preventDefault();
		const trimmed = email.trim().toLowerCase();
		if (!trimmed || !supabase) return;
		busy = true;
		errorMsg = '';
		const { error } = await supabase.auth.signInWithOtp({
			email: trimmed,
			options: {
				emailRedirectTo: buildRedirectUrl(),
				shouldCreateUser
			}
		});
		busy = false;
		if (error) {
			errorMsg = error.message;
			return;
		}
		email = trimmed;
		step = 'code';
		cooldown = 30;
	}

	async function handleVerifyCode(e: SubmitEvent) {
		e.preventDefault();
		const trimmed = email.trim().toLowerCase();
		if (!trimmed || !codeReady || !supabase) return;
		busy = true;
		errorMsg = '';
		const { error } = await supabase.auth.verifyOtp({
			email: trimmed,
			token: cleanDigits,
			type: 'email'
		});
		if (error) {
			errorMsg = 'That code did not work or has expired. Check the digits, or request a new code.';
			busy = false;
			return;
		}
		if (onVerified) {
			onVerified(trimmed);
		} else if (typeof window !== 'undefined') {
			window.location.assign(resolvedNext);
		}
	}

	async function handleResend() {
		if (cooldown > 0 || busy || !supabase || !email.trim()) return;
		busy = true;
		errorMsg = '';
		const { error } = await supabase.auth.signInWithOtp({
			email: email.trim().toLowerCase(),
			options: {
				emailRedirectTo: buildRedirectUrl(),
				shouldCreateUser
			}
		});
		busy = false;
		if (error) {
			errorMsg = error.message;
		} else {
			cooldown = 30;
		}
	}

	async function handleGoogle() {
		if (!supabase?.auth.signInWithOAuth || busy) return;
		busy = true;
		errorMsg = '';
		const { error } = await supabase.auth.signInWithOAuth({
			provider: 'google',
			options: { redirectTo: buildRedirectUrl() }
		});
		if (error) {
			errorMsg = error.message;
			busy = false;
		}
	}

	const problemNotice = $derived.by(() => {
		if (!problem) return '';
		if (problem === 'link' || problem === 'expired') {
			return 'That sign-in link has already been used or expired. Request a fresh code below.';
		}
		if (problem === 'unauthorized') {
			return 'Your account does not have access to that page.';
		}
		return problem;
	});
</script>

<div class="dk-auth-card">
	<div class="dk-auth-brand">
		<Wordmark />
	</div>

	<h1 class="dk-auth-title">{propertyTitle}</h1>

	{#if !supabase}
		<p class="dk-auth-copy">
			Sign-in is not configured in this environment. <a href={fallbackHref}>Return to the site</a>.
		</p>
	{:else if step === 'email'}
		<p class="dk-auth-copy">{intro}</p>

		{#if problemNotice}
			<p class="dk-auth-error" role="alert">{problemNotice}</p>
		{/if}

		<form onsubmit={handleSendEmail} class="dk-auth-form">
			<label class="dk-auth-label" for="dk-otp-email">Email address</label>
			<input
				id="dk-otp-email"
				type="email"
				class="dk-auth-input"
				bind:value={email}
				autocomplete="email"
				placeholder="you@example.org"
				required
			/>
			<button type="submit" class="dk-auth-btn dk-auth-btn-primary" disabled={busy || !email.trim()}>
				{busy ? 'Sending code…' : 'Send sign-in code'}
			</button>
		</form>

		<div class="dk-auth-secondary-row">
			{#if email.trim()}
				<button
					type="button"
					class="dk-auth-link-btn"
					onclick={() => {
						errorMsg = '';
						step = 'code';
					}}
				>
					I already have a code
				</button>
			{/if}
		</div>

		{#if allowGoogle && supabase.auth.signInWithOAuth}
			<div class="dk-auth-divider"><span>or staff workspace</span></div>
			<button
				type="button"
				class="dk-auth-btn dk-auth-btn-outline"
				disabled={busy}
				onclick={handleGoogle}
			>
				Continue with Google
			</button>
		{/if}
	{:else}
		<p class="dk-auth-copy">
			We sent an email to <strong>{email}</strong>. Enter the 6–8 digit code below—or click the
			sign-in link in the email on this device.
		</p>

		<form onsubmit={handleVerifyCode} class="dk-auth-form">
			<label class="dk-auth-label" for="dk-otp-code">One-time code</label>
			<input
				id="dk-otp-code"
				bind:this={codeInputEl}
				type="text"
				class="dk-auth-input dk-auth-code-input"
				bind:value={code}
				inputmode="numeric"
				autocomplete="one-time-code"
				maxlength="8"
				placeholder="······"
				aria-describedby="dk-otp-hint"
				required
			/>
			<p id="dk-otp-hint" class="dk-auth-hint">Accepts 6 to 8 digits.</p>
			<button type="submit" class="dk-auth-btn dk-auth-btn-primary" disabled={busy || !codeReady}>
				{busy ? 'Verifying…' : 'Sign in'}
			</button>
		</form>

		<div class="dk-auth-actions">
			<button
				type="button"
				class="dk-auth-link-btn"
				disabled={busy || cooldown > 0}
				onclick={handleResend}
			>
				{cooldown > 0 ? `Send a new code (${cooldown}s)` : 'Send a new code'}
			</button>
			<span aria-hidden="true" class="dk-auth-dot">·</span>
			<button
				type="button"
				class="dk-auth-link-btn"
				onclick={() => {
					step = 'email';
					code = '';
					errorMsg = '';
				}}
			>
				Use a different email
			</button>
		</div>
	{/if}

	{#if errorMsg}
		<p class="dk-auth-error" role="alert">{errorMsg}</p>
	{/if}

	{#if privacyNote}
		<p class="dk-auth-note">{privacyNote}</p>
	{/if}
</div>

<style>
	.dk-auth-card {
		width: 100%;
		max-width: 26.5rem;
		background: var(--bg);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow-sm);
		padding: 1.75rem;
	}
	.dk-auth-brand {
		margin-bottom: 1.25rem;
	}
	.dk-auth-title {
		font-family: var(--font-display);
		font-size: 1.9rem;
		line-height: 1.15;
		margin: 0 0 0.65rem;
		color: var(--fg-1);
	}
	.dk-auth-copy {
		font-family: var(--font-serif);
		font-size: var(--text-sm);
		line-height: var(--leading-relaxed);
		color: var(--fg-2);
		margin: 0 0 1rem;
	}
	.dk-auth-form {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}
	.dk-auth-label {
		font-family: var(--font-mono);
		font-size: 11px;
		letter-spacing: var(--tracking-label);
		text-transform: uppercase;
		color: var(--fg-3);
	}
	.dk-auth-input {
		width: 100%;
		box-sizing: border-box;
		padding: 0.625rem 0.75rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		background: var(--paper-pure);
		color: var(--fg-1);
		font-family: var(--font-ui);
		font-size: var(--text-base);
		line-height: 1.4;
	}
	.dk-auth-code-input {
		font-family: var(--font-mono);
		font-size: 1.45rem;
		letter-spacing: 0.28em;
		text-align: center;
		padding: 0.7rem 0.75rem;
	}
	.dk-auth-hint {
		font-family: var(--font-ui);
		font-size: var(--text-2xs);
		color: var(--fg-muted);
		margin: 0 0 0.35rem;
	}
	.dk-auth-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		padding: 0.65rem 1rem;
		border-radius: var(--radius-md);
		font-family: var(--font-ui);
		font-size: var(--text-sm);
		font-weight: 500;
		cursor: pointer;
		border: 1px solid transparent;
		transition: background var(--duration-fast) var(--ease-out),
			border-color var(--duration-fast) var(--ease-out);
	}
	.dk-auth-btn:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}
	.dk-auth-btn-primary {
		margin-top: 0.35rem;
		background: var(--primary);
		color: var(--on-primary);
	}
	.dk-auth-btn-primary:hover:not(:disabled) {
		background: var(--primary-deep);
	}
	.dk-auth-btn-outline {
		background: var(--bg);
		border-color: var(--border-strong);
		color: var(--fg-1);
	}
	.dk-auth-btn-outline:hover:not(:disabled) {
		background: var(--paper-soft);
	}
	.dk-auth-secondary-row {
		margin-top: 0.5rem;
		min-height: 1.2rem;
	}
	.dk-auth-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.85rem;
	}
	.dk-auth-link-btn {
		background: none;
		border: 0;
		padding: 0;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--link);
		text-decoration: underline;
		cursor: pointer;
	}
	.dk-auth-link-btn:disabled {
		color: var(--fg-muted);
		text-decoration: none;
		cursor: default;
	}
	.dk-auth-dot {
		color: var(--fg-muted);
		font-size: var(--text-xs);
	}
	.dk-auth-divider {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin: 1rem 0 0.75rem;
		color: var(--fg-muted);
		font-family: var(--font-mono);
		font-size: 11px;
		text-transform: uppercase;
		letter-spacing: var(--tracking-label);
	}
	.dk-auth-divider::before,
	.dk-auth-divider::after {
		content: '';
		flex: 1;
		border-top: 1px solid var(--border);
	}
	.dk-auth-error {
		margin: 0.85rem 0 0;
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		color: var(--danger);
	}
	.dk-auth-note {
		margin: 1.25rem 0 0;
		padding-top: 0.9rem;
		border-top: 1px solid var(--border);
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		line-height: var(--leading-normal);
		color: var(--fg-muted);
	}
</style>
