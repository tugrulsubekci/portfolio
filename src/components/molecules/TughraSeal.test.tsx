import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TughraSeal } from './TughraSeal';

describe('TughraSeal', () => {
  it('is a labelled image with a matching tooltip', () => {
    const html = renderToStaticMarkup(<TughraSeal label="© 2026 Tugrul Subekci" />);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="© 2026 Tugrul Subekci"');
    expect(html).toContain('<title>© 2026 Tugrul Subekci</title>');
  });

  it('can be decorative inside a labelled link', () => {
    const html = renderToStaticMarkup(<TughraSeal decorative />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain('role="img"');
    expect(html).not.toContain('<title>');
  });

  it('draws in the current text colour only', () => {
    const html = renderToStaticMarkup(<TughraSeal />);
    expect(html).toContain('stroke="currentColor"');
    expect(html).not.toMatch(/#[0-9a-f]{3,6}/i);
  });
});
