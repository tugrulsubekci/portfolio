import { getPosts } from '@/lib/blog/posts';
import { buildFeed } from '@/lib/blog/rss';

export const dynamic = 'force-static';

export function GET() {
  return new Response(buildFeed(getPosts().filter((post) => !post.draft)), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
