import { SITE_URL } from '@/lib/site';

/** A run of text in a reply: plain, bold, or a link (`internal` links are site paths). */
export type Inline = { text: string } | { bold: string } | { link: string; href: string; internal: boolean };

export type Block = { type: 'p'; inlines: Inline[] } | { type: 'ul'; items: Inline[][] };

/**
 * Where a reply's link may go: a path on this site (full site URLs become paths, so they navigate in place and keep
 * the chat open) or an https URL elsewhere. Anything else (javascript:, data:, relative tricks) is dropped.
 */
export function safeHref(href: string): { href: string; internal: boolean } | null {
  const url = href.trim();
  if (url === SITE_URL || url.startsWith(`${SITE_URL}/`)) return { href: url.slice(SITE_URL.length) || '/', internal: true };
  if (/^\/(?!\/)/.test(url)) return { href: url, internal: true };
  if (/^https:\/\/[^\s/]+\.[^\s]+$/.test(url)) return { href: url, internal: false };
  return null;
}

const INLINE = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|(https:\/\/[^\s<>()]+[^\s<>().,;:!?'"])/g;

/**
 * Bold, Markdown links and bare https URLs (shown as their path for this site); everything else stays text (React
 * escapes it). An unsafe link keeps only its label.
 */
export function parseInlines(text: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    if (match.index > last) out.push({ text: text.slice(last, match.index) });
    const [, bold, label, href, bare] = match;
    if (bold !== undefined) out.push({ bold });
    else if (bare !== undefined) {
      const safe = safeHref(bare);
      out.push(safe ? { link: safe.internal ? safe.href : bare, ...safe } : { text: bare });
    } else {
      const safe = safeHref(href);
      out.push(safe ? { link: label, ...safe } : { text: label });
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

/**
 * The small Markdown the agent writes: paragraphs, `-` or `*` lists, bold and links. It renders through React, never
 * as HTML, so a reply can't inject markup.
 */
export function parseReply(text: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of text.split(/\n{2,}/)) {
    const lines = chunk.split('\n').filter((line) => line.trim());
    if (!lines.length) continue;
    const isItem = (line: string) => /^\s*[-*] /.test(line);
    let paragraph: string[] = [];
    let items: Inline[][] = [];
    const flush = () => {
      if (paragraph.length) blocks.push({ type: 'p', inlines: parseInlines(paragraph.join(' ').replace(/^#+\s*/, '')) });
      if (items.length) blocks.push({ type: 'ul', items });
      paragraph = [];
      items = [];
    };
    for (const line of lines) {
      if (isItem(line)) {
        if (paragraph.length) flush();
        items.push(parseInlines(line.replace(/^\s*[-*] /, '')));
      } else {
        if (items.length) flush();
        paragraph.push(line.trim());
      }
    }
    flush();
  }
  return blocks;
}
