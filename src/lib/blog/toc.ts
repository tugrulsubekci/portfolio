import GithubSlugger from 'github-slugger';

export interface TocItem {
  /** 2 for `##`, 3 for `###`. */
  depth: 2 | 3;
  text: string;
  /** The heading's id, as rehype-slug assigns it. */
  id: string;
}

/** Inline markdown reduced to the text a reader sees (links, code, emphasis). */
const plain = (s: string) =>
  s
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/(\*\*|__|\*|_)(.*?)\1/g, '$2')
    .trim();

/**
 * The `##` and `###` headings of an MDX body, in order, with the same ids rehype-slug gives them
 * (both use github-slugger over the heading text). Headings inside code fences are skipped.
 */
export function extractToc(body: string): TocItem[] {
  const slugger = new GithubSlugger();
  const items: TocItem[] = [];
  let fence: string | null = null;

  for (const line of body.split(/\r?\n/)) {
    const fenceMatch = /^\s*(```|~~~)/.exec(line);
    if (fenceMatch) {
      if (fence === null) fence = fenceMatch[1];
      else if (fenceMatch[1] === fence) fence = null;
      continue;
    }
    if (fence) continue;

    const heading = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!heading) continue;
    const text = plain(heading[2]);
    // Every heading advances the slugger, so duplicate titles get the same -1, -2 suffixes as on the page.
    const id = slugger.slug(text);
    const depth = heading[1].length;
    if (depth === 2 || depth === 3) items.push({ depth, text, id });
  }
  return items;
}

/** Words a reader reads: prose without code blocks, JSX comments, tags or markdown syntax. */
export function countWords(body: string): number {
  const prose = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|-]/g, ' ');
  return prose.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** Minutes at 230 words a minute, at least one. */
export const readingMinutes = (words: number) => Math.max(1, Math.round(words / 230));
