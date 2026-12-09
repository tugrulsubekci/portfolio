// Captures the README screenshots (docs/*.png) from a running production build.
// Usage: pnpm build && pnpm start -p 3100, then: pnpm readme-screenshots [baseUrl]   (default http://localhost:3100)
// Cookie banner answered, the Ask button hidden, motion reduced; desktop shots at 1440x900 and phone shots at 390x844, both @2x.
// /stats shows real data only when the build had DATABASE_URL (`vercel env pull .env.local`); otherwise its empty state.
import { chromium } from '@playwright/test';

const base = (process.argv[2] ?? 'http://localhost:3100').replace(/\/$/, '');
const consent = encodeURIComponent(JSON.stringify({ v: 1, analytics: false, ts: Date.now() }));

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

/** @type {{ file: string; path: string; theme: 'light' | 'dark'; viewport: typeof DESKTOP; before?: (page: import('@playwright/test').Page) => Promise<void> }[]} */
const SHOTS = [
  { file: 'docs/home-light.png', path: '/', theme: 'light', viewport: DESKTOP },
  { file: 'docs/home-dark.png', path: '/', theme: 'dark', viewport: DESKTOP },
  { file: 'docs/archive-dark.png', path: '/archive', theme: 'dark', viewport: DESKTOP },
  { file: 'docs/stats-light.png', path: '/stats', theme: 'light', viewport: DESKTOP },
  {
    file: 'docs/tughra-light.png',
    path: '/tughra',
    theme: 'light',
    viewport: DESKTOP,
    // Down to the name, its runes and the drawn tughra.
    before: (page) => page.evaluate(() => window.scrollTo(0, 640)),
  },
  {
    file: 'docs/blog-light.png',
    path: '/blog/logo-as-code',
    theme: 'light',
    viewport: DESKTOP,
    // Past the header, so the sticky table of contents shows beside the text.
    before: (page) => page.evaluate(() => window.scrollTo(0, 640)),
  },
  { file: 'docs/mobile-light.png', path: '/', theme: 'light', viewport: PHONE },
  {
    file: 'docs/mobile-dark.png',
    path: '/',
    theme: 'dark',
    viewport: PHONE,
    before: async (page) => {
      await page.getByRole('button', { name: 'Open menu' }).click();
      await page.getByRole('dialog').waitFor();
    },
  },
];

const browser = await chromium.launch();
for (const { file, path, theme, viewport, before } of SHOTS) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await context.addCookies([{ name: 'consent', value: consent, url: base }]);
  await context.addInitScript((value) => localStorage.setItem('theme', value), theme);
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  // The floating Ask button would sit over every shot's corner.
  await page.addStyleTag({ content: 'button[aria-label="Ask about Tugrul"] { display: none !important; }' });
  if (before) await before(page);
  await page.waitForTimeout(300);
  await page.screenshot({ path: file });
  await context.close();
  console.log(`✓ ${file}`);
}
await browser.close();
