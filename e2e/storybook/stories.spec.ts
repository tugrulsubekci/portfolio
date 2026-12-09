import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { axeViolations } from '../fixtures';

const INDEX = 'storybook-static/index.json';
if (!existsSync(INDEX)) throw new Error(`${INDEX} not found: run pnpm build-storybook first.`);

interface Entry {
  id: string;
  title: string;
  name: string;
  type: 'story' | 'docs';
}
const stories = Object.values((JSON.parse(readFileSync(INDEX, 'utf8')) as { entries: Record<string, Entry> }).entries).filter(
  (entry) => entry.type === 'story',
);

for (const theme of ['light', 'dark'] as const) {
  test.describe(`${theme} theme`, () => {
    for (const story of stories) {
      test(`${story.title} / ${story.name}`, async ({ page }) => {
        await page.goto(`/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme}`);
        // Storybook's own signal that the story has rendered (faster than waiting for network idle).
        await page.waitForFunction(() => {
          const phase = (window as unknown as { __STORYBOOK_PREVIEW__?: { currentRender?: { phase?: string } } })
            .__STORYBOOK_PREVIEW__?.currentRender?.phase;
          return phase === 'completed' || phase === 'finished';
        });
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        expect(await axeViolations(page)).toEqual([]);
      });
    }
  });
}
