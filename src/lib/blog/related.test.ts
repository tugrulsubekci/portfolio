import { describe, expect, it } from 'vitest';
import type { Post } from './posts';
import { readAllPosts } from './posts';
import { RELATED_COUNT, relatedPosts } from './related';

const post = (slug: string, tags: string[], body: string, extra: Partial<Post> = {}): Post => ({
  title: slug.replace(/-/g, ' '),
  seoTitle: '',
  description: '',
  slug,
  date: '2026-11-11',
  updated: '2026-11-11',
  tags,
  toc: false,
  draft: false,
  related: [],
  body,
  headings: [],
  readingMinutes: 1,
  ...extra,
});

const slugs = (posts: Post[]) => posts.map((p) => p.slug);

describe('relatedPosts', () => {
  const logo = post('logo', ['design', 'svg'], 'falcon rune grid svg geometry');
  const tughra = post('tughra', ['design', 'svg'], 'tughra rune svg heptagon');
  const career = post('career', ['career'], 'startup job interviews');
  const reactors = post('reactors', ['career'], 'chemical engineering reactors career');
  const vitals = post('vitals', ['performance'], 'web vitals falcon', { date: '2026-12-01' });
  const all = [logo, tughra, career, reactors, vitals];

  it('puts posts sharing topics and words first, never the post itself', () => {
    expect(slugs(relatedPosts(logo, all)).slice(0, 2)).toEqual(['tughra', 'vitals']);
    expect(slugs(relatedPosts(career, all))[0]).toBe('reactors');
    expect(relatedPosts(logo, all)).toHaveLength(RELATED_COUNT);
  });

  it('shows pinned posts first, in their order, then fills the rest', () => {
    const pinned = { ...logo, related: ['career', 'vitals'] };
    expect(slugs(relatedPosts(pinned, all))).toEqual(['career', 'vitals', 'tughra']);
  });

  it('skips a pinned post this build does not show (a draft in production)', () => {
    const pinned = { ...logo, related: ['unpublished'] };
    expect(slugs(relatedPosts(pinned, all))[0]).toBe('tughra');
  });

  it('suggests what there is when the blog is small', () => {
    expect(slugs(relatedPosts(logo, [logo, career]))).toEqual(['career']);
    expect(relatedPosts(logo, [logo])).toEqual([]);
  });

  it('picks three other posts for every post on disk', () => {
    const posts = readAllPosts();
    for (const p of posts) {
      const picks = relatedPosts(p, posts);
      expect(picks).toHaveLength(Math.min(RELATED_COUNT, posts.length - 1));
      expect(slugs(picks)).not.toContain(p.slug);
    }
  });
});
