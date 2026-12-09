# Engineering roadmap

Findings from a review of the codebase (November 2026): where the portfolio already stands out, where it falls short, and what to build next. Updated in December 2026: done items are marked, and the suggested order covers what is left.

## Where it stands

The frontend work is strong and well evidenced:

- Quality gates on every PR: lint, typecheck, unit tests, build, Storybook build, Lighthouse CI on mobile and desktop.
- A real design system: shadcn/ui primitives with site looks in typed `cva` variants, documented in Storybook and synced to Claude Design.
- Accessibility and SEO held at 100, themes that don't flash, consent-gated analytics, a privacy page.
- A logo built in code, and a tested tughra / Orkhon engine.

More frontend polish won't add much. The gaps are elsewhere.

**Since then (December 2026)** the site has a backend, and with it most of the gap below is closed:

- Real-user Web Vitals: an ingest endpoint, Postgres on Neon, a daily cron rollup and a public `/stats` status board with SLOs and an error budget (`docs/adr/0001-real-user-vitals.md`).
- The Ask agent: LangGraph.js tools over the site's code, hybrid search (BM25 plus pgvector), Turnstile, rate limits, and a message to the owner that the visitor approves first (`docs/adr/0003-site-agent.md`).
- An owner-only dashboard of Ask chats behind GitHub and passkey sign-in (`docs/adr/0004-ask-admin.md`).
- Security headers with a CSP checked in CI, and Playwright plus axe on every page and story.

## The main gap

In November the profile presented a **systems engineer** ("Designing systems that run reliably at scale", 100+ production services, distributed systems, asynchronous pipelines), while the site was a static frontend, so nothing on it showed the backend, data or reliability side. The profile now reads "Full-Stack Engineer, building property finance platforms in London", and items 1.1 and the agent above give the site real backend work to point to. What is left of the gap is depth: the explainers in 1.3 and the API in 1.2.

## 1. Show systems skills (highest impact)

### 1.1 Live performance dashboard (`/stats`)

> **Done** (#35, #36), and since redesigned as a status board: a 28-day strip per metric, each day rated by its p75, with the Ask agent's public totals. See `docs/adr/0001-real-user-vitals.md`. **Still open:** removing Speed Insights once the two sources have been compared (mid-December).

Collect Core Web Vitals from real users (cookieless, opt-out respected) and show them publicly.

- An ingestion endpoint with validation, batching and rate limiting.
- Storage and aggregation (Postgres or ClickHouse, rollups per page, device and day).
- A `/stats` page showing p75 LCP, INP and CLS per page against stated SLOs, with an error budget and the trend over time.
- An ADR documenting the choices (storage, sampling, privacy, retention).

This one feature shows data ingestion, aggregation, SLOs, observability and privacy-aware design.

### 1.2 Tughra engine as a public API and package

> **Open.** The engine is reachable only through the page and the Ask agent's `make_tughra` tool.

The engine (`src/lib/tughra/`) is already pure and tested. Wrap it in production-style API design:

- A versioned `/api/tughra` endpoint (SVG / PNG) with an OpenAPI spec and generated docs.
- Rate limiting, CDN caching with immutable keys, input validation and clear errors.
- An npm package with semver, a changelog and provenance-signed releases.

### 1.3 Interactive systems posts

> **Partly done:** the RapidRender story is told in `startup-years-without-ai.mdx`, without a simulator. The explainers are open.

Posts with in-browser simulations show depth better than prose alone:

- A RapidRender case study: the cloud-rendering pipeline, the job queue, scaling decisions and real numbers, plus a small queue simulator.
- Explainers for consistent hashing, Raft or backpressure, each with an interactive model.

## 2. Close the gaps in the production-quality claim

### 2.1 Security headers and a strict CSP

> **Done, with a practical CSP rather than a strict one:** Next's per-page inline payload scripts change with every build and regeneration, so build-time hashes don't fit static pages. See `docs/adr/0002-security-headers.md`.

At the time, `next.config.ts` was empty and there was no `vercel.json`, so the site sent no security headers.

- Add CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and COOP.
- A strict CSP is the hard part: the inline theme, consent and JSON-LD scripts need hashes generated at build time (the pages are static, so per-request nonces don't fit).
- Target an A+ on Mozilla Observatory and check the headers in CI.

### 2.2 Browser-level testing

> **Done, without visual regression (dropped):** Playwright end-to-end tests on Chromium, a phone viewport and WebKit, with every test failing on CSP violations; axe on every page and every story in both themes; PWA manifest and service-worker checks.

At the time, tests were unit-only: 17 test files, of which just 2 were component tests.

- End-to-end tests with Playwright for theme switching, the consent flow, the mobile drawer, tughra share links and RSS.
- Visual regression in both themes and at mobile and desktop widths.
- Storybook's a11y and interaction tests, run through Vitest in CI.

### 2.3 Supply chain and budgets

> **Open.**

- Renovate (or Dependabot) with grouped, auto-merged patch updates gated by CI.
- A JavaScript size budget per route (for example `size-limit`) that fails CI on regressions.

## 3. Content that backs the engineering

> **Open.**

The Experience bullets are generic ("Collaborated across teams…"). Replace them with concrete outcomes and numbers. The About text already has them: 2,000+ licences sold, more than one hundred API endpoints and background jobs, and growth from five to twenty-five people.

## Suggested order

Done: `/stats` (1.1), security headers (2.1), browser tests (2.2), the Ask agent and its dashboard.

1. A post on building the Ask agent (tools, approvals, limits, the dashboard)
2. Concrete Experience bullets (3)
3. A cost panel on the admin dashboard: spend per model and day, with a budget warning
4. Interactive systems explainers, starting with a RapidRender queue simulator (1.3)
5. Tughra API and package (1.2)
6. Renovate and bundle budgets (2.3)
7. Remove Speed Insights after the comparison (1.1)
