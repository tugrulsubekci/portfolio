import { PostPagination, TopicFilter } from '@/components/molecules';
import type { PostSummary } from '@/components/molecules/PostRow';
import type { Topic } from '@/lib/blog/listing';
import { PostList } from './PostList';

interface BlogIndexProps {
  /** The posts on this page. */
  posts: PostSummary[];
  /** Every topic across all posts, most-used first. */
  topics: Topic[];
  /** Number of posts across all topics. */
  total: number;
  page: number;
  pages: number;
  /** The topic being listed, if any. */
  topic?: string;
}

/** The blog index body: topic chips, one page of posts, then pagination. No grouping by date. */
export const BlogIndex = ({ posts, topics, total, page, pages, topic }: BlogIndexProps) => (
  <div>
    <TopicFilter topics={topics} total={total} active={topic} />
    <h2 className="sr-only">{topic ? `Posts on ${topic}` : 'All posts'}</h2>
    <PostList posts={posts} />
    <PostPagination page={page} pages={pages} topic={topic} />
  </div>
);
