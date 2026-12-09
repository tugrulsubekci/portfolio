import { CONSENT_COOKIE } from '../src/lib/consent';
import { expect, presetConsent, test } from './fixtures';

const banner = (page: import('@playwright/test').Page) => page.getByRole('dialog', { name: 'Cookies' });

async function storedConsent(context: import('@playwright/test').BrowserContext) {
  const cookie = (await context.cookies()).find((c) => c.name === CONSENT_COOKIE);
  return cookie ? (JSON.parse(decodeURIComponent(cookie.value)) as { analytics: boolean }) : null;
}

test('first visit shows the banner; Reject all never loads Google Analytics @webkit', async ({
  page,
  context,
  googleRequests,
}) => {
  await page.goto('/');
  await expect(banner(page)).toBeVisible();

  await banner(page).getByRole('button', { name: 'Reject all' }).click();
  await expect(banner(page)).toBeHidden();
  expect(await storedConsent(context)).toMatchObject({ analytics: false });

  await page.reload();
  await page.waitForLoadState('networkidle');
  await expect(banner(page)).toBeHidden();
  expect(googleRequests).toEqual([]);
});

test('Accept all loads Google Analytics @webkit', async ({ page, context, googleRequests }) => {
  await page.goto('/');
  await banner(page).getByRole('button', { name: 'Accept all' }).click();
  await expect(banner(page)).toBeHidden();
  expect(await storedConsent(context)).toMatchObject({ analytics: true });
  await expect.poll(() => googleRequests.some((url) => url.includes('/gtag/js'))).toBe(true);
});

test('a returning visitor never sees the banner, even before hydration', async ({ page, context }) => {
  await presetConsent(context, false);
  await page.route('**/_next/static/chunks/**/*.js', (route) => route.abort()); // no React at all
  await page.goto('/archive');
  await expect(banner(page)).toBeHidden();
});

test('cookie settings withdraw consent and delete the Google cookies', async ({ page, context, googleRequests }) => {
  await presetConsent(context, true);
  await page.goto('/privacy');
  await expect.poll(() => googleRequests.length).toBeGreaterThan(0);
  const url = new URL(page.url());
  await context.addCookies([
    { name: '_ga', value: 'GA1.1.1.1', url: url.origin },
    { name: '_ga_TEST', value: 'GS1.1.1', url: url.origin },
  ]);

  await page.getByRole('contentinfo').getByRole('button', { name: 'Cookie settings' }).click();
  const dialog = page.getByRole('dialog', { name: 'Cookie settings' });
  await dialog.getByRole('switch', { name: 'Analytics' }).click();
  await Promise.all([page.waitForEvent('load'), dialog.getByRole('button', { name: 'Save choices' }).click()]);

  expect(await storedConsent(context)).toMatchObject({ analytics: false });
  expect((await context.cookies()).map((c) => c.name).filter((n) => n.startsWith('_ga'))).toEqual([]);
});
