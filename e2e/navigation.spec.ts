import { expect, presetConsent, test } from './fixtures';

test.beforeEach(async ({ context }) => presetConsent(context, false));

test.describe('desktop header', () => {
  test.skip(({ isMobile }) => isMobile, 'The header nav shows from md up');

  test('section links scroll to their section and mark it active', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Primary' });
    await nav.getByRole('link', { name: 'Projects' }).click();
    await expect(page).toHaveURL(/#projects$/);
    await expect(page.locator('#projects')).toBeInViewport();
    await expect(nav.getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page');
  });

  test('Archive and Blog are marked on their own pages', async ({ page }) => {
    for (const label of ['Archive', 'Blog']) {
      await page.goto(`/${label.toLowerCase()}`);
      await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label })).toHaveAttribute(
        'aria-current',
        'page',
      );
    }
  });
});

test.describe('mobile drawer', () => {
  test.skip(({ isMobile }) => !isMobile, 'The drawer replaces the header nav below md');

  test('opens, closes with Escape and the close button, and navigates @webkit', async ({ page }) => {
    await page.goto('/');
    const open = page.getByRole('button', { name: 'Open menu' });
    const drawer = page.getByRole('dialog', { name: 'Menu' });

    await open.click();
    await expect(drawer).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(open).toBeFocused();

    await open.click();
    await drawer.getByRole('button', { name: 'Close menu' }).click();
    await expect(drawer).toBeHidden();

    await open.click();
    await drawer.getByRole('link', { name: 'Archive' }).click();
    await expect(page).toHaveURL(/\/archive$/);
    await expect(drawer).toBeHidden();
  });
});

test('skip link moves focus to the main content', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard flow');
  await page.goto('/archive');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#content$/);
});

test('footer links reach privacy, stats and the tughra maker', async ({ page }) => {
  const footer = page.getByRole('contentinfo');
  for (const [name, path] of [
    ['Privacy', '/privacy'],
    ['Stats', '/stats'],
    [/The seal is a tughra/, '/tughra'],
  ] as const) {
    await page.goto('/');
    await footer.getByRole('link', { name }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});

test('unknown pages get the 404 page', async ({ page }) => {
  const response = await page.goto('/no-such-page');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'This page doesn’t exist.' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Pages' }).getByRole('link', { name: /Archive/ })).toBeVisible();
  await page.getByRole('button', { name: 'Open the chat' }).click();
  await expect(page.getByRole('dialog', { name: 'Ask about Tugrul' })).toBeVisible();
});
