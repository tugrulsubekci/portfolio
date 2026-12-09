import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { postComponents } from '@/components/organisms/postComponents';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
  DESCRIPTION_LENGTH,
  SEO_TITLE_LENGTH,
  blogPostingJsonLd,
  countWords,
  extractToc,
  formatPostDate,
  splitFrontmatter,
  toJsonLd,
  validateFrontmatter,
} from '.';
import { compilePost } from './mdx';
import { parsePost, readAllPosts } from './posts';
import { buildFeed, postToFeedHtml } from './rss';

const valid = {
  title: 'A post',
  seoTitle: 'A title long enough to pass the check | Tugrul Subekci',
  description: 'x'.repeat(150),
  slug: 'a-post',
  date: '2026-11-11',
  updated: '2026-11-12',
  tags: ['design'],
  toc: false,
};

const errorFor = (patch: Record<string, unknown>, slug = 'a-post') => {
  try {
    validateFrontmatter({ ...valid, ...patch }, slug);
  } catch (e) {
    return (e as Error).message;
  }
  return '';
};

describe('frontmatter', () => {
  it('accepts a valid post and defaults draft to false', () => {
    expect(validateFrontmatter(valid, 'a-post')).toEqual({ ...valid, draft: false, related: [] });
  });

  it('enforces the playbook lengths for the title tag and description', () => {
    expect(errorFor({ seoTitle: 'Short | Tugrul Subekci' })).toMatch(`keep it ${SEO_TITLE_LENGTH.min}`);
    expect(errorFor({ seoTitle: `${'x'.repeat(60)} | Tugrul Subekci` })).toMatch('seoTitle is 77 characters');
    expect(errorFor({ seoTitle: 'A title long enough to pass the length check, no suffix' })).toMatch('must end with');
    expect(errorFor({ description: 'x'.repeat(DESCRIPTION_LENGTH.max + 1) })).toMatch('description is 161 characters');
  });

  it('keeps slugs permanent and readable, and dates in order', () => {
    expect(errorFor({ slug: 'A_Post' }, 'A_Post')).toMatch('lowercase words');
    expect(errorFor({}, 'other-file')).toMatch('must match the file name');
    expect(errorFor({ updated: '2026-11-10' })).toMatch('updated must not be before date');
    expect(errorFor({ date: '11/11/2026' })).toMatch('date must be a YYYY-MM-DD');
  });

  it('keeps slugs and tags safe for the blog index routes', () => {
    expect(errorFor({ slug: 'page' }, 'page')).toMatch('reserved for the blog index');
    expect(errorFor({ tags: ['Design Systems'] })).toMatch('tags must be');
    expect(errorFor({ tags: [] })).toMatch('tags must be');
  });

  it('takes related posts as a list of other posts’ slugs', () => {
    expect(validateFrontmatter({ ...valid, related: ['logo-as-code'] }, 'a-post').related).toEqual(['logo-as-code']);
    expect(errorFor({ related: 'logo-as-code' })).toMatch('related must be a list');
    expect(errorFor({ related: ['a-post'] })).toMatch('must not list the post itself');
    expect(errorFor({ related: ['x', 'x'] })).toMatch('lists a post twice');
    expect(errorFor({ related: ['a', 'b', 'c', 'd'] })).toMatch('at most three');
  });

  it('reads YAML frontmatter and leaves the body', () => {
    const { data, body } = splitFrontmatter('---\ntitle: "Hi"\n---\nText');
    expect(data).toEqual({ title: 'Hi' });
    expect(body).toBe('Text');
    expect(() => splitFrontmatter('No frontmatter')).toThrow('missing');
  });

  it('formats dates in UTC', () => {
    expect(formatPostDate('2026-11-01')).toBe('1 Nov 2026');
  });
});

describe('table of contents', () => {
  const body = ['## First *step*', 'Text', '```md', '## Not a heading', '```', '### A [link](/x)', '## First step', '#### Deep'].join('\n');

  it('lists ## and ### headings with rehype-slug ids, skipping code', () => {
    expect(extractToc(body)).toEqual([
      { depth: 2, text: 'First step', id: 'first-step' },
      { depth: 3, text: 'A link', id: 'a-link' },
      { depth: 2, text: 'First step', id: 'first-step-1' },
    ]);
  });

  it('counts prose words, not code or JSX', () => {
    expect(countWords('One two.\n\n```ts\nconst skipped = 1;\n```\n\n<Figure caption="no" />\n\n{/* gone */}\nthree')).toBe(3);
  });

  it('requires a TOC once a post has four sections', () => {
    const source = `---\n${Object.entries({ ...valid, toc: false })
      .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
      .join('\n')}\n---\n## A\n## B\n## C\n## D\n`;
    expect(() => parsePost(source, 'a-post')).toThrow('set toc: true');
  });
});

describe('posts on disk', () => {
  const posts = readAllPosts();

  it('all pass the frontmatter rules (this is what CI enforces)', () => {
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) expect(post.slug).toMatch(/^[a-z0-9-]+$/);
  });

  it('pin only related posts that exist', () => {
    const slugs = new Set(posts.map((post) => post.slug));
    for (const post of posts) for (const slug of post.related) expect(slugs, ` pins `).toContain(slug);
  });

  it('render with heading ids that match the table of contents', async () => {
    for (const post of posts) {
      const Content = await compilePost(post.body);
      const html = renderToStaticMarkup(
        <TooltipProvider>
          <Content components={postComponents(post.headings)} />
        </TooltipProvider>,
      );
      for (const heading of post.headings) expect(html).toContain(`id="${heading.id}"`);
      // Code fences are highlighted by Shiki at build time.
      if (/^```/m.test(post.body)) expect(html).toMatch(/<pre[^>]*class="[^"]*shiki /);
    }
  });
});

describe('feed and schema', () => {
  const post = {
    ...validateFrontmatter(valid, 'a-post'),
    body: 'See [the seal](/tughra).\n\n<Toc />\n\n<LogoConstruction />\n\n{/* note */}\n\nDone & dusted.',
    headings: [],
    readingMinutes: 1,
  };

  it('turns figures into links to the post and makes links absolute', () => {
    const html = postToFeedHtml(post);
    expect(html).toContain('href="https://tugrulsubekci.com/tughra"');
    expect(html).toContain('<a href="https://tugrulsubekci.com/blog/a-post">View the interactive figure on the site.</a>');
    expect(html).not.toContain('Toc');
    expect(html).not.toContain('note');
  });

  it('builds an RSS 2.0 feed with full content', () => {
    const xml = buildFeed([post]);
    expect(xml).toContain('<guid isPermaLink="true">https://tugrulsubekci.com/blog/a-post</guid>');
    expect(xml).toContain('<pubDate>Wed, 11 Nov 2026 00:00:00 GMT</pubDate>');
    expect(xml).toContain('<content:encoded><![CDATA[');
  });

  it('describes a post as a BlogPosting by the site’s Person', () => {
    const ld = blogPostingJsonLd(post);
    expect(ld).toMatchObject({
      '@type': 'BlogPosting',
      datePublished: '2026-11-11T00:00:00.000Z',
      dateModified: '2026-11-12T00:00:00.000Z',
      author: { '@id': 'https://tugrulsubekci.com/#person', name: 'Tugrul Subekci' },
    });
    expect(toJsonLd({ x: '</script>' })).toBe('{"x":"\\u003c/script>"}');
  });
});
