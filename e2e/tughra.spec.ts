import { readFile } from 'node:fs/promises';
import { SITE_URL } from '../src/lib/site';
import { expect, presetConsent, test } from './fixtures';

test.beforeEach(async ({ context }) => presetConsent(context, false));

/** Opens the maker once React has hydrated, so typing reaches its state. */
async function openMaker(page: import('@playwright/test').Page) {
  await page.goto('/tughra', { waitUntil: 'networkidle' });
}

test('typing a name draws its tughra @webkit', async ({ page }) => {
  await openMaker(page);
  await page.getByRole('textbox', { name: 'Your name' }).fill('Ada Lovelace');
  await expect(page.getByRole('img', { name: 'Ada Lovelace as a tughra in Orkhon runes' })).toBeVisible();
});

test('letters typed before the page hydrates still draw @webkit', async ({ page }) => {
  // Hold back the JavaScript so the visitor types into the static HTML, as on a slow phone.
  let release!: () => void;
  const scriptsHeld = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/_next/static/chunks/**/*.js', async (route) => {
    await scriptsHeld;
    await route.continue();
  });
  await page.goto('/tughra', { waitUntil: 'domcontentloaded' });
  await page.getByRole('textbox', { name: 'Your name' }).fill('Ada Lovelace');
  release();
  await expect(page.getByRole('img', { name: 'Ada Lovelace as a tughra in Orkhon runes' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Your name' })).toHaveValue('Ada Lovelace');
});

test('Share link copies a link that reopens the same tughra', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Clipboard access needs Chromium permissions');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  // Force the clipboard path (phones would open the system share sheet instead).
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', { value: undefined }));

  await openMaker(page);
  await page.getByRole('textbox', { name: 'Your name' }).fill('Ada Lovelace');
  await page.getByRole('button', { name: 'Share link' }).click();
  await expect(page.getByRole('button', { name: 'Link copied' })).toBeVisible();

  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link.startsWith(`${SITE_URL}/tughra/`)).toBe(true);
  expect(link).toContain('Ada_Lovelace');

  await page.goto(link.slice(SITE_URL.length));
  await expect(page.getByRole('textbox', { name: 'Your name' })).toHaveValue('Ada Lovelace');
  await expect(page.getByRole('img', { name: 'Ada Lovelace as a tughra in Orkhon runes' })).toBeVisible();
});

test('a shared tughra is noindex with a canonical link to /tughra', async ({ page }) => {
  await page.goto('/tughra/Ada');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE_URL}/tughra`);
});

test('Download SVG saves the drawing', async ({ page }) => {
  await openMaker(page);
  await page.getByRole('textbox', { name: 'Your name' }).fill('Ada Lovelace');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download SVG' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('tughra-ada-lovelace.svg');
  const svg = await readFile((await download.path())!, 'utf8');
  expect(svg).toMatch(/^<svg[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  expect(svg).toContain('<title>Ada Lovelace as a tughra in Orkhon runes</title>');
});
