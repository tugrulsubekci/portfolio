import { expect, presetConsent, test } from './fixtures';

test.beforeEach(async ({ context }) => presetConsent(context, false));

test('/stats renders (empty state without a database)', async ({ page }) => {
  await page.goto('/stats');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('the opt-out switch on /privacy is remembered', async ({ page }) => {
  await page.goto('/privacy');
  const counted = page.getByRole('switch', { name: 'Count my visits in the site’s statistics' }).or(
    page.getByRole('switch', { name: "Count my visits in the site's statistics" }),
  );
  await expect(counted).toBeChecked();
  await counted.click();
  await expect(page.getByText('Not counted in this browser.')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('analytics-opt-out'))).toBe('1');
  await page.reload();
  await expect(counted).not.toBeChecked();
});

