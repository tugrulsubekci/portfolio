import type { Root, RootContent } from 'mdast';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { SKIP, visit } from 'unist-util-visit';
import { profile } from '@/data/profile';
import { SITE_URL } from '@/lib/site';
import type { Post } from './posts';
import { isoDay, postUrl } from './schema';

/**
 * A post's MDX as plain HTML for feed readers. JSX components (figures, the inline TOC) can't run
 * there: each figure becomes a link to the post, comments and the TOC are dropped, and relative
 * links become absolute.
 */
export function postToFeedHtml(post: Pick<Post, 'slug' | 'body'>): string {
  const url = postUrl(post.slug);
  const replaceJsx = () => (tree: Root) => {
    visit(tree, (node, index, parent) => {
      if (!parent || index === undefined) return;
      if (node.type === 'mdxjsEsm' || node.type === 'mdxFlowExpression' || node.type === 'mdxTextExpression') {
        parent.children.splice(index, 1);
        return [SKIP, index];
      }
      if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
        const replacement: RootContent[] =
          node.name === 'Toc'
            ? []
            : [{ type: 'paragraph', children: [{ type: 'link', url, children: [{ type: 'text', value: 'View the interactive figure on the site.' }] }] }];
        (parent.children as RootContent[]).splice(index, 1, ...replacement);
        return [SKIP, index + replacement.length];
      }
      if (node.type === 'link' && node.url.startsWith('/')) node.url = `${SITE_URL}${node.url}`;
    });
  };

  return String(
    unified()
      .use(remarkParse)
      .use(remarkMdx)
      .use(remarkGfm)
      .use(replaceJsx)
      .use(remarkRehype)
      .use(rehypeStringify)
      .processSync(post.body),
  );
}

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cdata = (s: string) => `<![CDATA[${s.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;

/** An RSS 2.0 feed of every post, newest first, with full content. */
export function buildFeed(posts: Post[]): string {
  const latest = posts.reduce((max, post) => (post.updated > max ? post.updated : max), posts[0]?.updated ?? '1970-01-01');
  const items = posts
    .map(
      (post) => `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${postUrl(post.slug)}</link>
      <guid isPermaLink="true">${postUrl(post.slug)}</guid>
      <pubDate>${new Date(isoDay(post.date)).toUTCString()}</pubDate>
      <description>${escapeXml(post.description)}</description>
${post.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`).join('\n')}
      <content:encoded>${cdata(postToFeedHtml(post))}</content:encoded>
    </item>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(`${profile.name} – Blog`)}</title>
    <link>${SITE_URL}/blog</link>
    <description>Build logs and notes: how I design, build and test what I make.</description>
    <language>en-gb</language>
    <lastBuildDate>${new Date(isoDay(latest)).toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;
}
