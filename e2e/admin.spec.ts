import { expect, test } from './fixtures';

/**
 * The owner's dashboard (docs/adr/0004-ask-admin.md) to anyone who isn't signed in: a plain 404, never indexed or
 * cached. CI has no sign-in configured, like previews, so the sign-in page and endpoints aren't there either.
 */
test.describe('/admin without signing in', () => {
  test.skip(({ isMobile }) => isMobile, 'Server checks: one project is enough');

  for (const path of ['/admin', '/admin/chats', '/admin/chats/some-chat', '/admin/security', '/admin/sign-in']) {
    test(`${path} is a 404, marked noindex and no-store`, async ({ request }) => {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(404);
      expect(response.headers()['x-robots-tag']).toBe('noindex, nofollow');
      expect(response.headers()['cache-control']).toContain('no-store');
    });
  }

  test('the sign-in endpoints are off', async ({ request }) => {
    for (const path of ['/api/auth/get-session', '/api/auth/sign-in/social']) {
      const response = await (path.endsWith('social') ? request.post(path, { data: { provider: 'github' } }) : request.get(path));
      expect(response.status(), path).toBe(404);
      expect(response.headers()['x-robots-tag'], path).toBe('noindex, nofollow');
    }
  });

  test('the 404 page carries none of the public site’s extras: no cookie banner, Ask button or analytics', async ({ page }) => {
    // A public 404 has the banner: the same page under /admin must not.
    await page.goto('/no-such-page');
    await expect(page.getByRole('dialog', { name: 'Cookies' })).toBeVisible();
    await page.goto('/admin');
    await expect(page.getByRole('dialog', { name: 'Cookies', includeHidden: true })).toHaveCount(0);
    await expect(page.locator('[aria-label="Ask about Tugrul"]')).toHaveCount(0);
  });

  test('robots.txt and the sitemap never mention it', async ({ request }) => {
    expect(await (await request.get('/robots.txt')).text()).not.toContain('/admin');
    expect(await (await request.get('/sitemap.xml')).text()).not.toContain('/admin');
  });
});
