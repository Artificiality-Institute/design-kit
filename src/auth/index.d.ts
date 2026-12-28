export declare const INSTITUTE_ROOT_DOMAIN = 'artificialityinstitute.org';
export declare const INSTITUTE_COOKIE_DOMAIN = '.artificialityinstitute.org';

export type EmailOtpType =
  | 'email'
  | 'magiclink'
  | 'signup'
  | 'invite'
  | 'recovery'
  | 'email_change';

export interface SupabaseSharedCookieOptions {
  domain?: string;
  path: string;
  sameSite: 'lax';
  secure: boolean;
}

export declare function cookieDomainForHost(
  hostname: string | null | undefined
): string | undefined;

export declare function supabaseCookieOptions(
  hostname: string | null | undefined
): SupabaseSharedCookieOptions;

export declare function safeNextPath(
  raw: string | null | undefined,
  fallback?: string
): string;

export declare function normalizeOtpCode(raw: string | null | undefined): string;

export declare function isValidOtpCode(raw: string | null | undefined): boolean;

export declare function buildConfirmLink(opts: {
  origin: string;
  tokenHash: string;
  type?: string;
  next?: string;
  confirmPath?: string;
}): string;

export declare function parseConfirmParams(
  input: URLSearchParams | FormData
): {
  tokenHash: string;
  type: EmailOtpType;
  next: string;
} | null;
