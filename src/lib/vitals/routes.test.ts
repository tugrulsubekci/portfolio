import { describe, expect, it } from 'vitest';
import { toRouteTemplate } from './routes';

describe('toRouteTemplate', () => {
  it('keeps the static pages', () => {
    for (const path of ['/', '/archive', '/blog', '/tughra', '/privacy', '/stats']) expect(toRouteTemplate(path)).toBe(path);
  });

  it('ignores a trailing slash', () => {
    expect(toRouteTemplate('/archive/')).toBe('/archive');
  });

  it('groups blog posts', () => {
    expect(toRouteTemplate('/blog/building-my-portfolio')).toBe('/blog/[slug]');
  });

  it('groups the blog index pages and topics', () => {
    expect(toRouteTemplate('/blog/page/2')).toBe('/blog/page/[page]');
    expect(toRouteTemplate('/blog/topic/design')).toBe('/blog/topic/[topic]');
    expect(toRouteTemplate('/blog/topic/design/page/3')).toBe('/blog/topic/[topic]');
  });

  it('groups shared tughras, so the name is never sent', () => {
    expect(toRouteTemplate('/tughra/Tugrul~abc')).toBe('/tughra/[share]');
  });

  it('drops anything else', () => {
    for (const path of ['/nope', '/blog/a/b', '/api/vitals', '/Archive']) expect(toRouteTemplate(path)).toBeNull();
  });
});
