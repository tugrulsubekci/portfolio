import { expect, presetConsent, test } from './fixtures';

test.beforeEach(async ({ context }) => presetConsent(context, false));

test('the blog lists its posts and each one opens', async ({ page }) => {
  await page.goto('/blog');
  const posts = page.getByRole('main').getByRole('article').getByRole('link');
  expect(await posts.count()).toBeGreaterThan(0);
  await posts.first().click();
  await expect(page).toHaveURL(/\/blog\/[a-z0-9-]+$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('a topic chip lists only that topic, and All goes back', async ({ page }) => {
  await page.goto('/blog');
  const topics = page.getByRole('navigation', { name: 'Topics' });
  const all = await page.getByRole('main').getByRole('article').count();
  await topics.getByRole('link', { name: /^design \d+$/ }).click();
  await expect(page).toHaveURL(/\/blog\/topic\/design$/);
  await expect(topics.getByRole('link', { name: /^design \d+$/ })).toHaveAttribute('aria-current', 'page');
  const articles = page.getByRole('main').getByRole('article');
  for (const article of await articles.all()) await expect(article.getByText('design', { exact: true })).toBeVisible();
  expect(await articles.count()).toBeLessThanOrEqual(all);
  await topics.getByRole('link', { name: /^All \d+$/ }).click();
  await expect(page).toHaveURL(/\/blog$/);
});

test('unknown topics and pages 404', async ({ page }) => {
  for (const path of ['/blog/topic/not-a-topic', '/blog/page/1', '/blog/page/99']) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
  }
});

test('the table of contents jumps to its section and marks it', async ({ page, isMobile }) => {
  await page.goto('/blog/logo-as-code', { waitUntil: 'networkidle' });
  // Phones get an inline, collapsed "On this page"; wider screens a sidebar that tracks the section.
  const toc = page.getByRole('navigation', { name: 'Table of contents' }).first();
  if (isMobile) await toc.getByText('On this page').click();
  const link = toc.getByRole('link').nth(1);
  const target = (await link.getAttribute('href'))!;
  await link.click();
  await expect(page).toHaveURL(new RegExp(`${target}$`));
  await expect(page.locator(target)).toBeInViewport();
  if (!isMobile) await expect(link).toHaveAttribute('aria-current', 'location');
});

test('a code block copy button copies its code', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Clipboard access needs Chromium permissions');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/blog/logo-as-code');
  const block = page.locator('figure:has(pre)').first();
  await block.getByRole('button', { name: /^Copy/ }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.trim().length).toBeGreaterThan(0);
  const firstLine = (text: string) => text.trim().split('\n')[0].trimEnd();
  expect(firstLine(await block.locator('pre').innerText())).toBe(firstLine(copied));
});
