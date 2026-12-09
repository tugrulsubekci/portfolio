// Captures the web app manifest screenshots (public/screenshots/) from a running production build.
// Usage: pnpm build && pnpm start -p 3100, then: pnpm pwa-screenshots [baseUrl]   (default http://localhost:3100)
// Light theme, cookie banner answered, sizes matching src/app/manifest.ts.
import { chromium } from '@playwright/test';

const base = (process.argv[2] ?? 'http://localhost:3100').replace(/\/$/, '');
const consent = encodeURIComponent(JSON.stringify({ v: 1, analytics: false, ts: Date.now() }));

const SHOTS = [
  { file: 'public/screenshots/narrow.png', viewport: { width: 360, height: 640 }, scale: 3 }, // 1080x1920
  { file: 'public/screenshots/wide.png', viewport: { width: 1280, height: 720 }, scale: 1.5 }, // 1920x1080
];

const browser = await chromium.launch();
for (const { file, viewport, scale } of SHOTS) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: scale, reducedMotion: 'reduce' });
  await context.addCookies([{ name: 'consent', value: consent, url: base }]);
  const page = await context.newPage();
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: file });
  await context.close();
  console.log(`✓ ${file}`);
}
await browser.close();
