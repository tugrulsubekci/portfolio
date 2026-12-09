import { getPosts } from '@/lib/blog/posts';
import { siteDocs } from '@/lib/content/docs';
import { buildLlmsFullTxt } from '@/lib/llms';

export const dynamic = 'force-static';

export function GET() {
  return new Response(buildLlmsFullTxt(siteDocs(getPosts().filter((post) => !post.draft))), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
