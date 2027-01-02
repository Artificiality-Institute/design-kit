export type InlineSpan =
  | { type: 'text'; text: string }
  | { type: 'bold'; text: string }
  | { type: 'italic'; text: string }
  | { type: 'link'; label: string; href: string }
  | { type: 'mention'; text: string };

export type DiscussionBlock =
  | { type: 'paragraph'; spans: InlineSpan[] }
  | { type: 'quote'; spans: InlineSpan[] }
  | { type: 'ul'; items: InlineSpan[][] }
  | { type: 'ol'; items: InlineSpan[][] };

export declare function safeDiscussionHref(raw: string): string | null;
export declare function parseInline(line: string, mentionNames?: string[]): InlineSpan[];
export declare function parseDiscussionBody(body: string, mentionNames?: string[]): DiscussionBlock[];
export declare function classifyPreviewUrl(url: string): 'journal' | 'commons' | 'video' | 'external';
export declare function extractMentionedIds(
  body: string,
  members: Array<{ userId: string; name: string }>
): string[];
