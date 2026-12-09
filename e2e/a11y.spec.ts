import { THEME_STORAGE_KEY } from '../src/lib/theme';
import { axeViolations, expect, PAGES, presetConsent, test } from './fixtures';

for (const theme of ['light', 'dark'] as const) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page, context }) => {
      await presetConsent(context, false);
      await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [THEME_STORAGE_KEY, theme] as const);
    });

    for (const path of PAGES) {
      test(`${path} has no axe violations`, async ({ page }) => {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        expect(await axeViolations(page)).toEqual([]);
      });
    }
  });
}

test('the cookie banner and settings dialog have no axe violations', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('dialog', { name: 'Cookies' })).toBeVisible();
  expect(await axeViolations(page)).toEqual([]);
  await page.getByRole('button', { name: 'Customise' }).click();
  await expect(page.getByRole('dialog', { name: 'Cookie settings' })).toBeVisible();
  expect(await axeViolations(page)).toEqual([]);
});
