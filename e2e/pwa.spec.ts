import type { APIRequestContext } from '@playwright/test';
import { expect, presetConsent, test } from './fixtures';

interface ManifestImage {
  src: string;
  sizes: string;
  type: string;
  purpose?: string;
  form_factor?: 'narrow' | 'wide';
}
interface Manifest {
  name: string;
  short_name: string;
  start_url: string;
  display: string;
  icons: ManifestImage[];
  screenshots: ManifestImage[];
  shortcuts: { name: string; url: string; icons?: ManifestImage[] }[];
}

/** Width and height from a PNG's IHDR chunk. */
const pngSize = (bytes: Buffer) => `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`;

async function checkImage(request: APIRequestContext, image: ManifestImage) {
  const response = await request.get(image.src);
  expect(response.status(), image.src).toBe(200);
  expect(response.headers()['content-type'], image.src).toContain(image.type);
  expect(pngSize(await response.body()), image.src).toBe(image.sizes);
}

test.describe('web app manifest', () => {
  test.skip(({ isMobile }) => isMobile, 'Server checks: one project is enough');
  let manifest: Manifest;

  test.beforeEach(async ({ request }) => {
    manifest = (await (await request.get('/manifest.webmanifest')).json()) as Manifest;
  });

  test('is linked from every page with the fields install needs', async ({ page }) => {
    await page.goto('/archive');
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest.webmanifest');
    expect(manifest).toMatchObject({ name: expect.any(String), short_name: expect.any(String), start_url: '/', display: 'standalone' });
    const kinds = manifest.icons.map((i) => `${i.purpose ?? 'any'} ${i.sizes}`);
    expect(kinds).toEqual(expect.arrayContaining(['any 192x192', 'any 512x512', 'maskable 192x192', 'maskable 512x512']));
  });

  test('every icon exists at its stated size and type', async ({ request }) => {
    for (const icon of [...manifest.icons, ...manifest.shortcuts.flatMap((s) => s.icons ?? [])]) await checkImage(request, icon);
  });

  test('screenshots match their sizes and form factors', async ({ request }) => {
    expect(manifest.screenshots.map((s) => s.form_factor).sort()).toEqual(['narrow', 'wide']);
    for (const shot of manifest.screenshots) {
      await checkImage(request, shot);
      const [w, h] = shot.sizes.split('x').map(Number);
      expect(shot.form_factor === 'wide' ? w > h : h > w, `${shot.src} orientation`).toBe(true);
    }
  });

  test('every shortcut opens, including its #section', async ({ page, context }) => {
    await presetConsent(context, false);
    for (const { url } of manifest.shortcuts) {
      const response = await page.goto(url);
      expect(response?.status(), url).toBe(200);
      const hash = new URL(url, 'http://x').hash;
      if (hash) await expect(page.locator(hash), url).toBeAttached();
    }
  });

  test('pages set theme-color and an Apple touch icon', async ({ page, request }) => {
    await page.goto('/');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', /^#/);
    const apple = await page.locator('link[rel="apple-touch-icon"]').first().getAttribute('href');
    expect(apple).toBeTruthy();
    expect((await request.get(apple!)).status()).toBe(200);
  });

  test('Chromium finds the site installable', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Installability is a Chromium API');
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const cdp = await page.context().newCDPSession(page);
    const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
    expect(installabilityErrors).toEqual([]);
  });
});

test.describe('old service worker cleanup', () => {
  test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'One Chromium project is enough');

  const cacheKeys = (page: import('@playwright/test').Page) =>
    page.evaluate(() => caches.keys()).catch(() => ['(navigating)']);

  test('loading a page deletes the old caches and leaves others alone', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(async () => {
      await caches.open('tugrulsubekci-v2');
      await caches.open('unrelated');
    });
    await page.reload();
    await expect.poll(() => cacheKeys(page)).toEqual(['unrelated']);
  });

  test('the sw.js kill switch unregisters itself and clears every cache', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(async () => {
      await caches.open('tugrulsubekci-v2');
      // Stand-in for a visitor whose browser still runs an old worker: the old one updates to this file.
      await navigator.serviceWorker.register('/sw.js');
    });
    await expect
      .poll(() => page.evaluate(() => navigator.serviceWorker.getRegistrations().then((r) => r.length)).catch(() => -1))
      .toBe(0);
    await expect.poll(() => cacheKeys(page)).toEqual([]);
  });
});
