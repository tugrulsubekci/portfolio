import { defineConfig, devices } from '@playwright/test';

/** Accessibility checks on every Storybook story, in both themes: `pnpm build-storybook && pnpm e2e:storybook`. */
const PORT = Number(process.env.STORYBOOK_PORT ?? 6007);
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: 'e2e/storybook',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report-storybook' }]] : 'line',
  use: { baseURL, ...devices['Desktop Chrome'] },
  webServer: {
    command: `node scripts/serve-static.mjs storybook-static ${PORT}`,
    url: `${baseURL}/index.json`,
    reuseExistingServer: !process.env.CI,
  },
});
