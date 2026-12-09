import { axeViolations, expect, presetConsent, test } from './fixtures';

test.beforeEach(async ({ context }) => presetConsent(context, false));

test.describe('from md', () => {
  test.skip(({ isMobile }) => isMobile, 'Rows open in place from md');

  test('a row opens in place, one at a time, and passes axe', async ({ page }) => {
    await page.goto('/archive');
    const rapid = page.getByRole('button', { name: /RapidRender/ });
    const mixed = page.getByRole('button', { name: /Mixed Reality/ });

    await rapid.click();
    await expect(rapid).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('link', { name: /Visit the project/ }).filter({ visible: true })).toHaveAttribute(
      'href',
      'https://rapidrender.app/',
    );
    expect(await axeViolations(page)).toEqual([]);

    await mixed.click();
    await expect(mixed).toHaveAttribute('aria-expanded', 'true');
    await expect(rapid).toHaveAttribute('aria-expanded', 'false');
  });

  test('the filter chips narrow the list', async ({ page }) => {
    await page.goto('/archive');
    const filter = page.getByRole('group', { name: 'Filter projects' });
    // Filtered-out rows stay in the HTML, hidden.
    const rows = page.locator('[data-slot="archive-row"]').filter({ visible: true });

    await expect(rows).toHaveCount(22);
    await filter.getByRole('button', { name: /^University/ }).click();
    await expect(filter.getByRole('button', { name: /^University/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(rows).toHaveCount(6);
    await filter.getByRole('button', { name: /^Personal/ }).click();
    await expect(rows).toHaveCount(2);
    await filter.getByRole('button', { name: /^All/ }).click();
    await expect(rows).toHaveCount(22);
  });
});

test.describe('on phones', () => {
  test.skip(({ isMobile }) => !isMobile, 'Rows open a screen below md');

  test('a row opens a full screen with Previous and Next, passes axe and returns focus @webkit', async ({ page }) => {
    await page.goto('/archive');
    const first = page.getByRole('button', { name: /^Uppar/ });
    // Below md a row opens a screen, not a panel in place.
    await expect(first).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(first).not.toHaveAttribute('aria-expanded');

    await first.click();
    const screen = page.getByRole('dialog');
    await expect(screen).toHaveAccessibleName('Uppar');
    await expect(screen.getByText('01 / 22')).toBeVisible();
    expect(await axeViolations(page)).toEqual([]);

    await screen.getByRole('button', { name: 'Next project' }).click();
    await expect(screen).toHaveAccessibleName('tugrulsubekci.com');
    await screen.getByRole('button', { name: 'Previous project' }).click();
    await screen.getByRole('button', { name: 'Previous project' }).click();
    await expect(screen.getByText('22 / 22')).toBeVisible();

    await screen.getByRole('button', { name: /All projects/ }).click();
    await expect(screen).toBeHidden();
    await expect(page.getByRole('button', { name: /^Snake/ })).toBeFocused();
  });
});
