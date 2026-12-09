import { PostRow, type PostSummary } from '@/components/molecules/PostRow';

interface RelatedPostsProps {
  posts: PostSummary[];
}

/** "Keep reading" under a post: up to three posts as blog-index rows (picked by `relatedPosts`). Nothing when empty. */
export const RelatedPosts = ({ posts }: RelatedPostsProps) =>
  posts.length ? (
    <section aria-labelledby="keep-reading" className="border-t border-line-strong pt-10 lg:pt-12">
      <h2
        id="keep-reading"
        className="font-serif text-[28px] leading-[1.15] font-normal tracking-[-0.01em] text-heading lg:text-[32px]"
      >
        Keep reading
      </h2>
      <ol className="mt-4 border-b border-line">
        {posts.map((post) => (
          <li key={post.slug}>
            <PostRow post={post} titleAs="h3" />
          </li>
        ))}
      </ol>
    </section>
  ) : null;
