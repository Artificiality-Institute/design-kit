// Strict zero-HTML allowlist AST parser for community/cohort discussion posts.
// Supports ONLY paragraphs, blockquotes (> ), unordered lists (- / * ), ordered lists (1. ),
// bold (**...**), italic (*...*), and safe links ([label](https://...) or bare https://...).
// Never emits raw HTML strings; rendered via Svelte {#each} blocks so XSS is impossible.

const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

/**
 * @param {string} raw
 * @returns {string | null}
 */
export function safeDiscussionHref(raw) {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.startsWith('/\\')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (!SAFE_PROTOCOLS.has(parsed.protocol)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * @typedef {{ type: 'text'; text: string } | { type: 'bold'; text: string } | { type: 'italic'; text: string } | { type: 'link'; label: string; href: string }} InlineSpan
 */

/**
 * @param {string} line
 * @returns {InlineSpan[]}
 */
export function parseInline(line) {
  /** @type {InlineSpan[]} */
  const out = [];
  const tokenRe =
    /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*\n]+)\*|(https?:\/\/[^\s<)]+)/g;
  let last = 0;
  for (const m of line.matchAll(tokenRe)) {
    const idx = m.index ?? 0;
    if (idx > last) {
      out.push({ type: 'text', text: line.slice(last, idx) });
    }
    if (m[1] !== undefined && m[2] !== undefined) {
      const safe = safeDiscussionHref(m[2]);
      if (safe) {
        out.push({ type: 'link', label: m[1], href: safe });
      } else {
        out.push({ type: 'text', text: m[1] });
      }
    } else if (m[3] !== undefined) {
      out.push({ type: 'bold', text: m[3] });
    } else if (m[4] !== undefined) {
      out.push({ type: 'italic', text: m[4] });
    } else if (m[5] !== undefined) {
      let urlStr = m[5];
      let trailing = '';
      while (/[.,;:!?]$/.test(urlStr)) {
        trailing = urlStr.slice(-1) + trailing;
        urlStr = urlStr.slice(0, -1);
      }
      const safe = safeDiscussionHref(urlStr);
      if (safe) {
        out.push({ type: 'link', label: urlStr, href: safe });
      } else {
        out.push({ type: 'text', text: urlStr });
      }
      if (trailing) out.push({ type: 'text', text: trailing });
    }
    last = idx + m[0].length;
  }
  if (last < line.length) {
    out.push({ type: 'text', text: line.slice(last) });
  }
  return out;
}

/**
 * @typedef {{ type: 'paragraph'; spans: InlineSpan[] } | { type: 'quote'; spans: InlineSpan[] } | { type: 'ul'; items: InlineSpan[][] } | { type: 'ol'; items: InlineSpan[][] }} DiscussionBlock
 */

/**
 * @param {string} body
 * @returns {DiscussionBlock[]}
 */
export function parseDiscussionBody(body) {
  const lines = String(body ?? '').replace(/\r\n/g, '\n').split('\n');
  /** @type {DiscussionBlock[]} */
  const blocks = [];
  /** @type {string[]} */
  let paraBuf = [];
  /** @type {string[]} */
  let quoteBuf = [];
  /** @type {InlineSpan[][]} */
  let ulBuf = [];
  /** @type {InlineSpan[][]} */
  let olBuf = [];

  const flushPara = () => {
    if (paraBuf.length) {
      blocks.push({ type: 'paragraph', spans: parseInline(paraBuf.join(' ')) });
      paraBuf = [];
    }
  };
  const flushQuote = () => {
    if (quoteBuf.length) {
      blocks.push({ type: 'quote', spans: parseInline(quoteBuf.join(' ')) });
      quoteBuf = [];
    }
  };
  const flushUl = () => {
    if (ulBuf.length) {
      blocks.push({ type: 'ul', items: ulBuf });
      ulBuf = [];
    }
  };
  const flushOl = () => {
    if (olBuf.length) {
      blocks.push({ type: 'ol', items: olBuf });
      olBuf = [];
    }
  };
  const flushAll = () => {
    flushPara();
    flushQuote();
    flushUl();
    flushOl();
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushAll();
      continue;
    }
    const ulMatch = line.match(/^[-*]\s+(.+)$/);
    if (ulMatch) {
      flushPara();
      flushQuote();
      flushOl();
      ulBuf.push(parseInline(ulMatch[1]));
      continue;
    }
    const olMatch = line.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      flushPara();
      flushQuote();
      flushUl();
      olBuf.push(parseInline(olMatch[1]));
      continue;
    }
    const quoteMatch = line.match(/^>\s*(.+)$/);
    if (quoteMatch) {
      flushPara();
      flushUl();
      flushOl();
      quoteBuf.push(quoteMatch[1]);
      continue;
    }
    flushQuote();
    flushUl();
    flushOl();
    paraBuf.push(line);
  }
  flushAll();
  return blocks;
}

/**
 * Classifies a link preview URL into a house card kind or external link.
 * @param {string} url
 * @returns {'journal' | 'commons' | 'video' | 'external'}
 */
export function classifyPreviewUrl(url) {
  const s = String(url ?? '').trim();
  if (s.startsWith('https://journal.artificialityinstitute.org')) return 'journal';
  if (
    s.startsWith('https://ourliveswithai.org') ||
    s.startsWith('https://commons.artificialityinstitute.org')
  ) {
    return 'commons';
  }
  if (s.startsWith('https://tools.artificialityinstitute.org')) return 'video';
  return 'external';
}
