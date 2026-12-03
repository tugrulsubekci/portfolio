import AxeBuilder from '@axe-core/playwright';
import { test as base, expect, type BrowserContext, type Page } from '@playwright/test';
import { CONSENT_COOKIE, CONSENT_VERSION } from '../src/lib/consent';

export { expect };

/** Google Analytics hosts. Every test stubs them, so no test ever reaches the real GA property. */
export const GOOGLE = /googletagmanager\.com|google-analytics\.com|analytics\.google\.com/;

interface Fixtures {
  /** Requests made to Google, all stubbed. Runs for every test. */
  googleRequests: string[];
  /** Fails the test on any CSP violation or uncaught page error. Runs for every test. */
  pageHealth: void;
}

export const test = base.extend<Fixtures>({
  googleRequests: [
    async ({ context }, use) => {
      const requests: string[] = [];
      await context.route(GOOGLE, (route) => {
        requests.push(route.request().url());
        return route.fulfill({ status: 204, contentType: 'text/javascript', body: '' });
      });
      await use(requests);
    },
    { auto: true },
  ],

  pageHealth: [
    async ({ page }, use, testInfo) => {
      const problems: string[] = [];
      await page.exposeFunction('__reportCsp', (v: string) => problems.push(`CSP: ${v}`));
      await page.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (e) => {
          (window as unknown as { __reportCsp: (v: string) => void }).__reportCsp(
            `${e.effectiveDirective} blocked ${e.blockedURI || 'inline'}`,
          );
        });
      });
      page.on('pageerror', (error) => {
        // WebKit reports Next's prefetches cancelled by a navigation as errors; they aren't failures.
        if (/\?_rsc=.*access control checks/.test(error.message)) return;
        problems.push(`Page error: ${error.message}`);
      });
      await use();
      if (testInfo.status === testInfo.expectedStatus) expect(problems, 'CSP violations or page errors').toEqual([]);
    },
    { auto: true },
  ],
});

/** Stores a consent choice before the page loads, as a returning visitor would have it. */
export async function presetConsent(context: BrowserContext, analytics: boolean) {
  const value = encodeURIComponent(JSON.stringify({ v: CONSENT_VERSION, analytics, ts: Date.now() }));
  const url = test.info().project.use.baseURL!;
  await context.addCookies([{ name: CONSENT_COOKIE, value, url }]);
}

/**
 * axe-core with the WCAG 2.2 A/AA rules; returns the violations. Waits for
 * finite animations first: mid fade-in, text is translucent and axe reports
 * false colour-contrast failures (WebKit measures it before Chromium settles).
 */
export async function axeViolations(page: Page) {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

/** Pages the site serves, for checks that run on all of them. */
export const PAGES = ['/', '/archive', '/blog', '/blog/logo-as-code', '/tughra', '/tughra/Ada', '/privacy', '/stats'];
