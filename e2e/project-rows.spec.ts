import { axeViolations, expect, presetConsent, test } from './fixtures';

test.beforeEach(async ({ context }) => presetConsent(context, false));

test('a project row opens its details, which pass axe and close with Escape @webkit', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#education');
  const row = section.getByRole('button', { name: 'Predicting Lifespan - ML' });
  const dialog = page.getByRole('dialog', { name: 'Predicting Lifespan - ML' });

  await row.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link', { name: /Read the write-up/ })).toHaveAttribute('href', /notion\.site/);
  expect(await axeViolations(page)).toEqual([]);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(row).toBeFocused();
});

test('the Sugar Technology role lists its projects, RapidRender first', async ({ page }) => {
  await page.goto('/');
  const rows = page.locator('#experience').getByRole('list', { name: 'Sugar Technology projects' }).getByRole('button');

  await expect(rows.first()).toHaveAccessibleName(/^RapidRender/);
  await rows.first().click();
  await expect(page.getByRole('dialog', { name: 'RapidRender' }).getByRole('link', { name: /Visit the project/ })).toHaveAttribute(
    'href',
    'https://rapidrender.app/',
  );
});

test.describe('on phones', () => {
  test.skip(({ isMobile }) => !isMobile, 'Rows collapse below md');

  test('shows three projects until "Show all" is pressed', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#education');
    const rows = section.getByRole('list', { name: 'MSc Computer Science projects' }).getByRole('button');
    const toggle = section.getByRole('button', { name: /Show all \d+ projects/ });

    await expect(rows.filter({ visible: true })).toHaveCount(3);
    await toggle.click();
    await expect(rows.filter({ visible: true })).toHaveCount(6);
    await expect(section.getByRole('button', { name: 'Show fewer' })).toHaveAttribute('aria-expanded', 'true');
  });
});
