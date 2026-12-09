import { THEME_STORAGE_KEY } from '../src/lib/theme';
import { expect, presetConsent, test } from './fixtures';

test.beforeEach(async ({ context }) => presetConsent(context, false));

const theme = (page: import('@playwright/test').Page) => page.locator('html').getAttribute('data-theme');

test('starts light, switches to dark and remembers it @webkit', async ({ page }) => {
  await page.goto('/');
  expect(await theme(page)).not.toBe('dark');

  await page.getByRole('button', { name: 'Toggle light and dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY)).toBe('dark');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('applies the stored theme before first paint (no flash)', async ({ page }) => {
  await page.addInitScript((key) => localStorage.setItem(key, 'dark'), THEME_STORAGE_KEY);
  // Read the attribute as soon as <body> exists, before any React code has run.
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      (window as unknown as { __firstTheme: string | null }).__firstTheme =
        document.documentElement.getAttribute('data-theme');
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto('/archive');
  expect(await page.evaluate(() => (window as unknown as { __firstTheme: string | null }).__firstTheme)).toBe('dark');
});

test('the toggle works from the keyboard', async ({ page }) => {
  await page.goto('/privacy');
  await page.getByRole('button', { name: 'Toggle light and dark theme' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
