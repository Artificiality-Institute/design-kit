// Cross-subdomain Supabase SSR cookie, OTP validation, and scanner-safe confirm helpers.
// Pure ESM JavaScript (with index.d.ts) so both Node server hooks and browser bundles
// can import @artificiality/design-kit/auth directly with zero build step.

export const INSTITUTE_ROOT_DOMAIN = 'artificialityinstitute.org';
export const INSTITUTE_COOKIE_DOMAIN = '.artificialityinstitute.org';

/**
 * Returns `.artificialityinstitute.org` when running on the production root domain or any
 * `*.artificialityinstitute.org` subdomain (`community.`, `tools.`, `journal.`, `commons.`,
 * `studio.`, `os.`), and `undefined` on `localhost`, `127.0.0.1`, or `*.vercel.app` previews.
 * @param {string | null | undefined} hostname
 * @returns {string | undefined}
 */
export function cookieDomainForHost(hostname) {
  if (!hostname) return undefined;
  const clean = String(hostname).trim().toLowerCase().replace(/:\d+$/, '');
  if (!clean) return undefined;
  if (
    clean === INSTITUTE_ROOT_DOMAIN ||
    clean.endsWith(`.${INSTITUTE_ROOT_DOMAIN}`)
  ) {
    return INSTITUTE_COOKIE_DOMAIN;
  }
  return undefined;
}

/**
 * Standard `@supabase/ssr` `cookieOptions` for both `createBrowserClient` and
 * `createServerClient` so signing in once carries across all `.artificialityinstitute.org`
 * properties while staying host-scoped on `localhost` and preview URLs.
 * @param {string | null | undefined} hostname
 * @returns {{ domain?: string; path: string; sameSite: 'lax'; secure: boolean }}
 */
export function supabaseCookieOptions(hostname) {
  const domain = cookieDomainForHost(hostname);
  const clean = String(hostname ?? '').trim().toLowerCase().replace(/:\d+$/, '');
  const isLocal =
    !clean ||
    clean === 'localhost' ||
    clean === '127.0.0.1' ||
    clean === '[::1]' ||
    clean.endsWith('.localhost');
  if (domain) {
    return { domain, path: '/', sameSite: 'lax', secure: true };
  }
  return { path: '/', sameSite: 'lax', secure: !isLocal };
}

/**
 * Validates a `?next=` post-sign-in destination so open redirects (`//evil.org`, `/\evil.org`,
 * `https://evil.org`, `javascript:...`) always fall back safely to an internal path.
 * @param {string | null | undefined} raw
 * @param {string} [fallback='/']
 * @returns {string}
 */
export function safeNextPath(raw, fallback = '/') {
  const safeFallback =
    typeof fallback === 'string' && fallback.startsWith('/') && !fallback.startsWith('//')
      ? fallback
      : '/';
  if (typeof raw !== 'string') return safeFallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/')) return safeFallback;
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return safeFallback;
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return safeFallback;
  try {
    const parsed = new URL(trimmed, 'https://example.invalid');
    if (parsed.origin !== 'https://example.invalid') return safeFallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return safeFallback;
  }
}

/**
 * Extracts numeric digits from a user-entered OTP code.
 * @param {string | null | undefined} raw
 * @returns {string}
 */
export function normalizeOtpCode(raw) {
  return String(raw ?? '').replace(/\D/g, '');
}

/**
 * Accepts 6-to-8-digit numeric codes (Supabase Auth projects use 6 or 8 digits).
 * @param {string | null | undefined} raw
 * @returns {boolean}
 */
export function isValidOtpCode(raw) {
  const digits = normalizeOtpCode(raw);
  return digits.length >= 6 && digits.length <= 8;
}

const ALLOWED_OTP_TYPES = new Set([
  'email',
  'magiclink',
  'signup',
  'invite',
  'recovery',
  'email_change'
]);

/**
 * Builds a scanner-safe `/auth/confirm` URL (`GET` renders an explicit POST confirmation
 * button so corporate email link scanners cannot consume single-use `token_hash` links).
 * @param {{ origin: string; tokenHash: string; type?: string; next?: string; confirmPath?: string }} opts
 * @returns {string}
 */
export function buildConfirmLink(opts) {
  const confirmPath = opts.confirmPath ?? '/auth/confirm';
  const url = new URL(confirmPath, opts.origin);
  url.searchParams.set('token_hash', String(opts.tokenHash).trim());
  const type = ALLOWED_OTP_TYPES.has(String(opts.type ?? 'email'))
    ? String(opts.type ?? 'email')
    : 'email';
  url.searchParams.set('type', type);
  const next = safeNextPath(opts.next, '/');
  if (next !== '/') url.searchParams.set('next', next);
  return url.toString();
}

/**
 * Parses and validates query/form parameters for `/auth/confirm`.
 * @param {URLSearchParams | FormData} input
 * @returns {{ tokenHash: string; type: 'email' | 'magiclink' | 'signup' | 'invite' | 'recovery' | 'email_change'; next: string } | null}
 */
export function parseConfirmParams(input) {
  /** @param {string} k */
  const get = (k) => {
    const v = input.get(k);
    return typeof v === 'string' ? v.trim() : '';
  };
  const tokenHash = get('token_hash');
  if (!tokenHash || tokenHash.length > 512) return null;
  const rawType = get('type') || 'email';
  const type = /** @type {'email' | 'magiclink' | 'signup' | 'invite' | 'recovery' | 'email_change'} */ (
    ALLOWED_OTP_TYPES.has(rawType) ? rawType : 'email'
  );
  const next = safeNextPath(get('next'), '/');
  return { tokenHash, type, next };
}
