import { getPost, getPosts } from '@/lib/blog/posts';
import { ogContentType, ogSize, renderOgImage } from '@/lib/og';

export const alt = 'Blog post';
export const size = ogSize;
export const contentType = ogContentType;

export const dynamicParams = false;
export const generateStaticParams = () => getPosts().map((post) => ({ slug: post.slug }));

/** Each post's share card: its title and description in the site's Broadsheet card. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  return renderOgImage({ eyebrow: 'Blog', heading: post?.title ?? 'Blog', subheading: post?.description ?? '', compact: true });
}
