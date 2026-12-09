import { describe, expect, it } from 'vitest';
import { parseInlines, parseReply, safeHref } from './markdown';

describe('safeHref', () => {
  it('turns site URLs into paths and keeps https links', () => {
    expect(safeHref('https://tugrulsubekci.com/blog/x')).toEqual({ href: '/blog/x', internal: true });
    expect(safeHref('https://tugrulsubekci.com')).toEqual({ href: '/', internal: true });
    expect(safeHref('/archive')).toEqual({ href: '/archive', internal: true });
    expect(safeHref('https://cardgameshub.io/')).toEqual({ href: 'https://cardgameshub.io/', internal: false });
  });

  it('drops anything else', () => {
    for (const href of ['javascript:alert(1)', 'data:text/html,x', '//evil.example', 'http://x.com', 'https://tugrulsubekci.com.evil.example']) {
      expect(safeHref(href)?.internal ?? null, href).not.toBe(true);
    }
    expect(safeHref('javascript:alert(1)')).toBeNull();
    expect(safeHref('//evil.example')).toBeNull();
  });
});

describe('parseInlines', () => {
  it('reads bold and links, and keeps an unsafe link as text', () => {
    expect(parseInlines('See **this** and [the archive](https://tugrulsubekci.com/archive), not [x](javascript:x).')).toEqual([
      { text: 'See ' },
      { bold: 'this' },
      { text: ' and ' },
      { link: 'the archive', href: '/archive', internal: true },
      { text: ', not ' },
      { text: 'x' },
      { text: '.' },
    ]);
  });

  it('links bare https URLs, showing site paths', () => {
    expect(parseInlines('See https://tugrulsubekci.com/tughra/Ada~arms=sword.')).toEqual([
      { text: 'See ' },
      { link: '/tughra/Ada~arms=sword', href: '/tughra/Ada~arms=sword', internal: true },
      { text: '.' },
    ]);
    expect(parseInlines('Play at https://cardgameshub.io/')).toEqual([
      { text: 'Play at ' },
      { link: 'https://cardgameshub.io/', href: 'https://cardgameshub.io/', internal: false },
    ]);
  });

  it('leaves markup as text', () => {
    expect(parseInlines('<img src=x onerror=alert(1)>')).toEqual([{ text: '<img src=x onerror=alert(1)>' }]);
  });
});

describe('parseReply', () => {
  it('splits paragraphs and lists', () => {
    expect(parseReply('Two jobs:\n- Pauzible\n- Sugar\n\nMore on the home page.')).toEqual([
      { type: 'p', inlines: [{ text: 'Two jobs:' }] },
      { type: 'ul', items: [[{ text: 'Pauzible' }], [{ text: 'Sugar' }]] },
      { type: 'p', inlines: [{ text: 'More on the home page.' }] },
    ]);
  });

  it('drops heading marks', () => {
    expect(parseReply('## Projects')).toEqual([{ type: 'p', inlines: [{ text: 'Projects' }] }]);
  });
});
