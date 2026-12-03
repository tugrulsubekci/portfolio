import { getPosts } from '@/lib/blog/posts';
import { buildLlmsTxt } from '@/lib/llms';

export const dynamic = 'force-static';

export function GET() {
  return new Response(buildLlmsTxt(getPosts().filter((post) => !post.draft)), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
