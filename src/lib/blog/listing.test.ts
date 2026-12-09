import { describe, expect, it } from 'vitest';
import { listingHref, pageCount, pageItems, paginate, topicsOf } from './listing';

describe('topicsOf', () => {
  it('counts tags, most-used first, ties alphabetical', () => {
    const posts = [{ tags: ['svg', 'design'] }, { tags: ['design', 'ai'] }, { tags: ['ai'] }];
    expect(topicsOf(posts)).toEqual([
      { slug: 'ai', count: 2 },
      { slug: 'design', count: 2 },
      { slug: 'svg', count: 1 },
    ]);
  });
});

describe('paginate', () => {
  const items = Array.from({ length: 23 }, (_, i) => i);

  it('splits into pages of ten', () => {
    expect(pageCount(23)).toBe(3);
    expect(paginate(items, 1)).toEqual({ items: items.slice(0, 10), page: 1, pages: 3 });
    expect(paginate(items, 3)?.items).toEqual([20, 21, 22]);
  });

  it('rejects pages out of range', () => {
    for (const page of [0, 4, 1.5, Number.NaN]) expect(paginate(items, page)).toBeNull();
  });

  it('has one page even when empty', () => {
    expect(paginate([], 1)).toEqual({ items: [], page: 1, pages: 1 });
  });
});

describe('pageItems', () => {
  it('lists every page up to seven', () => {
    expect(pageItems(2, 3)).toEqual([1, 2, 3]);
  });

  it('keeps the ends and the neighbours, with gaps', () => {
    expect(pageItems(5, 10)).toEqual([1, 'gap', 4, 5, 6, 'gap', 10]);
    expect(pageItems(1, 10)).toEqual([1, 2, 'gap', 10]);
    expect(pageItems(2, 10)).toEqual([1, 2, 3, 'gap', 10]);
  });
});

describe('listingHref', () => {
  it('gives page 1 the bare address', () => {
    expect(listingHref()).toBe('/blog');
    expect(listingHref(2)).toBe('/blog/page/2');
    expect(listingHref(1, 'design')).toBe('/blog/topic/design');
    expect(listingHref(3, 'design')).toBe('/blog/topic/design/page/3');
  });
});
