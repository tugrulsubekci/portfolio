import { PostRow, type PostSummary } from '@/components/molecules/PostRow';

interface PostListProps {
  posts: PostSummary[];
}

/** One page of the blog index: a post per row, each under a hairline. */
export const PostList = ({ posts }: PostListProps) =>
  posts.length ? (
    <ol className="border-b border-line">
      {posts.map((post) => (
        <li key={post.slug}>
          <PostRow post={post} />
        </li>
      ))}
    </ol>
  ) : (
    <p className="py-7 text-base text-body">No posts yet. The first one is on its way.</p>
  );
