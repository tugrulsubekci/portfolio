import type { SiteDoc } from '@/lib/content/docs';

/** Bump when the chunking changes: every document's hash changes with it, so the next sync re-embeds them all. */
export const CHUNKER_VERSION = 2; // 2: posts with CRLF line endings now split at their ## headings

/** Target chunk size and overlap, in characters (about 200 and 25 tokens): small enough to match one idea. */
export const CHUNK_SIZE = 800;
export const CHUNK_OVERLAP = 100;

export interface Chunk {
  index: number;
  /** What gets embedded and shown as the search excerpt: the document's title and section, then the passage. */
  text: string;
}

/**
 * Splits text into pieces of at most `size` characters, breaking at a paragraph or sentence end where it can, and
 * starting each piece `overlap` characters before the last one ended so an idea cut at the edge appears whole once.
 */
export function splitText(text: string, size = CHUNK_SIZE, overlap = CHUNK_OVERLAP): string[] {
  const clean = text.replace(/[ \t]+/g, ' ').trim();
  if (clean.length <= size) return clean ? [clean] : [];
  const pieces: string[] = [];
  let start = 0;
  while (start < clean.length) {
    let end = Math.min(start + size, clean.length);
    if (end < clean.length) {
      const window = clean.slice(start, end);
      const breakAt = Math.max(window.lastIndexOf('\n\n'), window.lastIndexOf('. '), window.lastIndexOf('\n'));
      if (breakAt > size / 2) end = start + breakAt + 1;
    }
    pieces.push(clean.slice(start, end).trim());
    if (end >= clean.length) break;
    start = Math.max(end - overlap, start + 1);
    // Start the overlap at a word boundary, not mid-word.
    const space = clean.indexOf(' ', start);
    if (space !== -1 && space < end) start = space + 1;
  }
  return pieces.filter(Boolean);
}

/** A document's chunks: each section split on its own, so no chunk mixes two sections of a post. */
export function chunkDoc(doc: SiteDoc): Chunk[] {
  const chunks: Chunk[] = [];
  for (const section of doc.sections) {
    const label = section.heading ? `${doc.title}: ${section.heading}` : doc.title;
    for (const piece of splitText(section.text)) chunks.push({ index: chunks.length, text: `${label}\n${piece}` });
  }
  return chunks;
}
