import { SITE_URL } from '../src/lib/site';
import { expect, PAGES, test } from './fixtures';

test.skip(({ isMobile }) => isMobile, 'Server output: one project is enough');

test('every page has a title, description and canonical link', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page, path).toHaveTitle(/Tugrul Subekci/);
    await expect(page.locator('meta[name="description"]'), path).toHaveAttribute('content', /.{50,}/);
    await expect(page.locator('link[rel="canonical"]'), path).toHaveAttribute('href', new RegExp(`^${SITE_URL}`));
  }
});

test('the RSS feed lists the published posts', async ({ request }) => {
  const response = await request.get('/rss.xml');
  expect(response.headers()['content-type']).toMatch(/xml/);
  const xml = await response.text();
  expect(xml).toMatch(/^<\?xml/);
  expect(xml).toContain(`<link>${SITE_URL}/blog/logo-as-code</link>`);
});

test('the sitemap includes the public pages and no shared tughras', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  for (const path of ['/archive', '/blog', '/tughra', '/privacy', '/stats', '/blog/logo-as-code'])
    expect(xml).toContain(`<loc>${SITE_URL}${path}</loc>`);
  expect(xml).not.toMatch(/\/tughra\/[^<]/);
});

test('robots.txt allows crawlers and points to the sitemap', async ({ request }) => {
  const text = await (await request.get('/robots.txt')).text();
  expect(text).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  expect(text).toContain('ClaudeBot');
});

test('llms.txt describes the site and links its pages', async ({ request }) => {
  const response = await request.get('/llms.txt');
  expect(response.headers()['content-type']).toMatch(/text\/plain|text\/markdown/);
  const text = await response.text();
  expect(text).toMatch(/^# Tugrul Subekci/);
  expect(text).toContain(`${SITE_URL}/blog/logo-as-code`);
});

test('social images are PNGs', async ({ request }) => {
  for (const path of ['/opengraph-image', '/twitter-image', '/blog/opengraph-image', '/stats/opengraph-image']) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()['content-type'], path).toBe('image/png');
  }
});
