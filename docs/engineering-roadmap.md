# Engineering roadmap

Findings from a review of the codebase (November 2026): where the portfolio already stands out, where it falls short, and what to build next.

## Where it stands

The frontend work is strong and well evidenced:

- Quality gates on every PR: lint, typecheck, unit tests, build, Storybook build, Lighthouse CI on mobile and desktop.
- A real design system: shadcn/ui primitives with site looks in typed `cva` variants, documented in Storybook and synced to Claude Design.
- Accessibility and SEO held at 100, themes that don't flash, consent-gated analytics, a privacy page.
- A logo built in code, and a tested tughra / Orkhon engine.

More frontend polish won't add much. The gaps are elsewhere.

## The main gap

The profile presents a **systems engineer**: "Designing systems that run reliably at scale", 100+ production services, distributed systems, asynchronous pipelines. The site is fully static frontend, so nothing on it shows the backend, data or reliability side.

## 1. Show systems skills (highest impact)

### 1.1 Live performance dashboard (`/stats`)

> **Done** (#35, #36): see `docs/adr/0001-real-user-vitals.md`. Removing Speed Insights is scheduled for mid-December.

Collect Core Web Vitals from real users (cookieless, opt-out respected) and show them publicly.

- An ingestion endpoint with validation, batching and rate limiting.
- Storage and aggregation (Postgres or ClickHouse, rollups per page, device and day).
- A `/stats` page showing p75 LCP, INP and CLS per page against stated SLOs, with an error budget and the trend over time.
- An ADR documenting the choices (storage, sampling, privacy, retention).

This one feature shows data ingestion, aggregation, SLOs, observability and privacy-aware design.

### 1.2 Tughra engine as a public API and package

The engine (`src/lib/tughra/`) is already pure and tested. Wrap it in production-style API design:

- A versioned `/api/tughra` endpoint (SVG / PNG) with an OpenAPI spec and generated docs.
- Rate limiting, CDN caching with immutable keys, input validation and clear errors.
- An npm package with semver, a changelog and provenance-signed releases.

### 1.3 Interactive systems posts

Posts with in-browser simulations show depth better than prose alone:

- A RapidRender case study: the cloud-rendering pipeline, the job queue, scaling decisions and real numbers, plus a small queue simulator.
- Explainers for consistent hashing, Raft or backpressure, each with an interactive model.

## 2. Close the gaps in the production-quality claim

### 2.1 Security headers and a strict CSP

> **Done, with a practical CSP rather than a strict one:** Next's per-page inline payload scripts change with every build and regeneration, so build-time hashes don't fit static pages. See `docs/adr/0002-security-headers.md`.

`next.config.ts` is empty and there is no `vercel.json`, so the site sends no security headers.

- Add CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and COOP.
- A strict CSP is the hard part: the inline theme, consent and JSON-LD scripts need hashes generated at build time (the pages are static, so per-request nonces don't fit).
- Target an A+ on Mozilla Observatory and check the headers in CI.

### 2.2 Browser-level testing

> **Done, without visual regression (dropped):** Playwright end-to-end tests on Chromium, a phone viewport and WebKit, with every test failing on CSP violations; axe on every page and every story in both themes; PWA manifest and service-worker checks.

Tests are unit-only: 17 test files, of which just 2 are component tests.

- End-to-end tests with Playwright for theme switching, the consent flow, the mobile drawer, tughra share links and RSS.
- Visual regression in both themes and at mobile and desktop widths.
- Storybook's a11y and interaction tests, run through Vitest in CI.

### 2.3 Supply chain and budgets

- Renovate (or Dependabot) with grouped, auto-merged patch updates gated by CI.
- A JavaScript size budget per route (for example `size-limit`) that fails CI on regressions.

## 3. Content that backs the engineering

The Experience bullets are generic ("Collaborated across teams…"). Replace them with concrete outcomes and numbers. The About text already has them: 2,000+ licences sold, 100+ services, and growth from 5 to 25 people.

## Suggested order

1. `/stats` dashboard (1.1)
2. Security headers and CSP (2.1)
3. Playwright and visual regression (2.2)
4. RapidRender case study (1.3)
5. Tughra API and package (1.2)
6. Renovate and bundle budgets (2.3)
