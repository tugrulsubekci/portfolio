# ADR 0001: Real-user Core Web Vitals for /stats

- **Status:** Accepted (collection shipped; the /stats page follows once there is data)
- **Date:** November 2026

## Context

The site is static and fast, but nothing on it shows the backend, data or reliability side of the work (see `docs/engineering-roadmap.md`). Vercel Speed Insights already measures Core Web Vitals, but its data lives in a private dashboard with a short history. We want to collect the same measurements ourselves, aggregate them, and publish them on `/stats` against stated SLOs with an error budget.

Constraints: free infrastructure, no cookies or identifiers, no effect on the Lighthouse budgets (performance ≥ 90 mobile / ≥ 95 desktop), and the existing visitor opt-out must apply.

## Decision

### Collection

- `VitalsReporter` (root layout) lazily imports `web-vitals` after hydration and measures LCP, INP, CLS, FCP and TTFB for the page the visitor landed on. Client navigations are not measured.
- Reports are queued and flushed with `navigator.sendBeacon` when the page is hidden: one small `text/plain` request per page view, no CORS preflight, never blocking.
- It runs only on the production deployment (`NEXT_PUBLIC_VERCEL_ENV`), never for automated browsers (`navigator.webdriver`), and never once `localStorage['analytics-opt-out']` is set.
- **Pages are grouped by route template** (`/blog/[slug]`, `/tughra/[share]`) from a fixed allowlist. The data stays bounded, and a shared tughra's name never leaves the browser. Unknown paths are not sent.

### Ingestion (`POST /api/vitals`)

In order: same-origin check (`Origin` against the request host), bot filter, a 2 KB body cap, schema validation (zod, strict, per-metric value ranges), a per-visitor rate limit, then one multi-row insert. The server computes each value's rating; it never trusts the client's.

**Rate limiting** uses Postgres itself rather than another service. The key is `sha256(VITALS_SALT : UTC day : IP)`, counted per one-minute window (30 requests). The IP is never stored, the salt prevents reversing the hash, and the daily component prevents linking a visitor across days. Windows are deleted after an hour.

### Storage: Neon Postgres (free plan, via the Vercel Marketplace)

Alternatives considered:

| Option | Why not |
| --- | --- |
| Turso / Cloudflare D1 (SQLite) | No `percentile_cont`; percentiles would be computed in code. D1 also needs a Worker or HTTP API from Vercel. |
| Cloudflare Workers Analytics Engine | Purpose-built, but ingestion moves to a Worker and data is kept only ~3 months. |
| Tinybird / ClickHouse | Excellent for analytics, but another platform to run, for a few thousand rows a month. |
| Supabase | Equivalent Postgres, but free projects pause after a week of inactivity. |

Neon gives real Postgres (percentiles, `GROUPING SETS`, constraints) and one-click env provisioning. Its scale-to-zero cold start doesn't matter: writes happen in beacons, and /stats reads at most hourly. The database is in London (`eu-west-2`), and the project's functions run in `lhr1` next to it.

**Size:** about 200 bytes per raw row, kept 30 days (≈ 2 MB at 10k page views a month), plus ≈ 8 MB a year of rollups, well inside the 0.5 GB free limit.

### Aggregation and retention

- `vitals_raw`: one row per metric per page view, deleted after **30 days**.
- `vitals_daily`: p50 / p75 / p95 and good / needs-improvement / poor counts per day, route, device and metric, plus `'*'` totals from `GROUPING SETS`. Kept long-term.
- A daily Vercel Cron job (03:00 UTC, authenticated with `CRON_SECRET`) recomputes yesterday's and today's rollups (an idempotent upsert, so a rerun or late rows are safe), then prunes. Rollups run before pruning.

**Percentiles don't average.** A 28-day p75 can't be derived from daily p75s, so the SLO window on /stats is computed from `vitals_raw` (which covers 30 days), and the daily rollups are used only for the long-term trend.

### Sampling

None. At this traffic every page view is cheap to keep. If volume grew by orders of magnitude, the reporter would sample per page view and the rollups would weight by the sampling rate.

## Consequences

- The site gains its first server code (two route handlers) and a database. Production, preview and development share one `DATABASE_URL`, so only the production deployment writes (`VERCEL_ENV === 'production'`); previews, local runs, CI and Lighthouse accept and drop beacons, and builds and tests need no database.
- Schema changes are SQL migrations in `db/migrations/`, applied with `pnpm db:migrate` before the code that needs them is merged.
- SQL is tested against PGlite (Postgres compiled to WebAssembly), so the rollup logic is covered in CI without a server.
- `/privacy` documents the measurements, their retention and the rate-limit hash.
- **Speed Insights** runs alongside for one month to cross-check the numbers, then is removed. Any systematic gap found in the comparison is recorded here.

## Update (2026-12)

The decision stands. What changed since:

- **/stats shipped** (#36) and was redesigned as a status board. Besides the 28-day SLO window from `vitals_raw`, it now reads `vitals_daily` for one rated cell per day per metric (`dayCells` in `src/lib/vitals/days.ts`; fewer than `MIN_DAY_SAMPLES` (5) views is "too few"). So the daily rollups feed the day strips, not a long-term trend chart, which was never built.
- **Rate-limit windows are kept for a day**, not an hour (`PRUNE_RATE_LIMITS`): the Ask agent's daily message counters share `rate_limits`.
- **The daily job does more than vitals.** After the rollup it also prunes unanswered Ask approvals, Ask chats a year past their last message, and expired admin sessions and sign-in records (`runDailyJob` in `rollup.ts`). It keeps its name and route (`/api/cron/vitals`).
- **The Speed Insights comparison is still open.** Its result, and the removal, will be recorded here.
