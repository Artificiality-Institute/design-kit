#!/usr/bin/env node
import assert from 'node:assert/strict';
import {
  buildConfirmLink,
  cookieDomainForHost,
  isValidOtpCode,
  normalizeOtpCode,
  parseConfirmParams,
  safeNextPath,
  supabaseCookieOptions
} from '../src/auth/index.js';
import {
  parseDiscussionBody,
  safeDiscussionHref
} from '../src/discussion/safeFormat.js';

// 1. Cross-subdomain cookie domain detection
assert.equal(cookieDomainForHost('artificialityinstitute.org'), '.artificialityinstitute.org');
assert.equal(cookieDomainForHost('community.artificialityinstitute.org'), '.artificialityinstitute.org');
assert.equal(cookieDomainForHost('tools.artificialityinstitute.org:443'), '.artificialityinstitute.org');
assert.equal(cookieDomainForHost('os.artificialityinstitute.org'), '.artificialityinstitute.org');
assert.equal(cookieDomainForHost('evilartificialityinstitute.org'), undefined);
assert.equal(cookieDomainForHost('community-preview-abc.vercel.app'), undefined);
assert.equal(cookieDomainForHost('localhost:5173'), undefined);
assert.equal(cookieDomainForHost('127.0.0.1:4173'), undefined);

assert.deepEqual(supabaseCookieOptions('journal.artificialityinstitute.org'), {
  domain: '.artificialityinstitute.org',
  path: '/',
  sameSite: 'lax',
  secure: true
});
assert.deepEqual(supabaseCookieOptions('localhost:5173'), {
  path: '/',
  sameSite: 'lax',
  secure: false
});
assert.deepEqual(supabaseCookieOptions('preview.vercel.app'), {
  path: '/',
  sameSite: 'lax',
  secure: true
});

// 2. Open-redirect guards
assert.equal(safeNextPath('/c/123?tab=unread#first-unread'), '/c/123?tab=unread#first-unread');
assert.equal(safeNextPath('//evil.example/phish'), '/');
assert.equal(safeNextPath('/\\evil.example/phish'), '/');
assert.equal(safeNextPath('https://evil.example'), '/');
assert.equal(safeNextPath('javascript:alert(1)'), '/');
assert.equal(safeNextPath(null, '/account'), '/account');

// 3. 6-to-8-digit OTP normalization & validation
assert.equal(normalizeOtpCode(' 123 456 '), '123456');
assert.equal(isValidOtpCode('123456'), true);
assert.equal(isValidOtpCode('1234 5678'), true);
assert.equal(isValidOtpCode('12345'), false);
assert.equal(isValidOtpCode('123456789'), false);

// 4. Scanner-safe /auth/confirm link builder & parser
const confirmUrl = buildConfirmLink({
  origin: 'https://community.artificialityinstitute.org',
  tokenHash: 'pkce_hash_abc123',
  type: 'magiclink',
  next: '//evil.org'
});
assert.equal(
  confirmUrl,
  'https://community.artificialityinstitute.org/auth/confirm?token_hash=pkce_hash_abc123&type=magiclink'
);
const parsed = parseConfirmParams(new URL(confirmUrl).searchParams);
assert.deepEqual(parsed, {
  tokenHash: 'pkce_hash_abc123',
  type: 'magiclink',
  next: '/'
});

// 5. Safe discussion formatting (zero-HTML AST)
assert.equal(safeDiscussionHref('javascript:alert(1)'), null);
assert.equal(safeDiscussionHref('//evil.org'), null);
assert.equal(safeDiscussionHref('/c/thread-1'), '/c/thread-1');
assert.equal(safeDiscussionHref('https://journal.artificialityinstitute.org/read/irx'), 'https://journal.artificialityinstitute.org/read/irx');

const ast = parseDiscussionBody(
  'Hello **world** and [bad](javascript:alert(1)) plus https://artificialityinstitute.org.\n\n- item *one*\n- item two\n\n> quoted note'
);
assert.equal(ast.length, 3);
assert.equal(ast[0].type, 'paragraph');
assert.equal(ast[1].type, 'ul');
assert.equal(ast[2].type, 'quote');

console.log('ok   auth & discussion helpers: all assertions passed');
