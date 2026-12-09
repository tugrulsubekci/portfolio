import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { postComponents } from '@/components/organisms/postComponents';
import { PostTemplate } from '@/components/templates';
import { blogPostingJsonLd, breadcrumbJsonLd, isoDay, postUrl, toJsonLd } from '@/lib/blog';
import { compilePost } from '@/lib/blog/mdx';
import { getPost, getPosts } from '@/lib/blog/posts';
import { relatedPosts } from '@/lib/blog/related';
import { RelatedPosts } from '@/components/organisms/RelatedPosts';
import { orkhonFont } from '@/lib/fonts';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => getPosts().map((post) => ({ slug: post.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    // seoTitle already ends in the name, so it skips the layout's title template.
    title: { absolute: post.seoTitle },
    description: post.description,
    alternates: { canonical: postUrl(post.slug) },
    openGraph: {
      title: post.title,
      description: post.description,
      url: postUrl(post.slug),
      type: 'article',
      publishedTime: isoDay(post.date),
      modifiedTime: isoDay(post.updated),
      authors: ['Tugrul Subekci'],
      tags: post.tags,
    },
    twitter: { card: 'summary_large_image', title: post.title, description: post.description },
    robots: post.draft ? { index: false, follow: false } : undefined,
  };
}

export default async function PostPage({ params }: Params) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const Content = await compilePost(post.body);

  return (
    // Posts can quote Orkhon runes in running text (see the fallback in globals.css).
    <div className={orkhonFont.variable}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(blogPostingJsonLd(post)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd(post)) }} />
      <PostTemplate
        title={post.title}
        description={post.description}
        date={post.date}
        updated={post.updated}
        readingMinutes={post.readingMinutes}
        headings={post.toc ? post.headings : []}
        after={<RelatedPosts posts={relatedPosts(post, getPosts())} />}
      >
        <Content components={postComponents(post.headings)} />
      </PostTemplate>
    </div>
  );
}
