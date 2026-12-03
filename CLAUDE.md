# CLAUDE.md

Personal portfolio for Tugrul Subekci: https://tugrulsubekci.com (Storybook: https://storybook.tugrulsubekci.com).
The repo is itself a showcase of engineering quality, so keep changes clean, typed, tested and consistent.

## Stack

Next.js 16 (App Router, static pages), React 19, TypeScript strict, pnpm, Tailwind CSS v4, shadcn/ui (style `radix-nova`, unified `radix-ui` package), class-variance-authority, Storybook 10 (`@storybook/nextjs-vite`), Vitest, Lighthouse CI. Node 24. Deployed on Vercel; DNS on Cloudflare.

## Commands

```bash
pnpm install       # pnpm-workspace.yaml allows the esbuild and sharp build scripts
pnpm dev | build | start   # dev on :3737
pnpm lint         # ESLint flat config
pnpm typecheck    # tsc --noEmit
pnpm test         # Vitest (src/**/*.test.ts[x])
pnpm e2e          # Playwright (e2e/*.spec.ts) against `pnpm start` on :3100; after pnpm build
pnpm e2e:storybook # axe on every story, both themes; after pnpm build-storybook
pnpm storybook    # :6006 ; pnpm build-storybook
pnpm lighthouse   # after pnpm build; mobile + desktop budgets
pnpm db:migrate   # apply new db/migrations/*.sql (DATABASE_URL from .env.local)
```

Before opening a PR, run lint, typecheck, test and build. CI (`.github/workflows/ci.yml`) also runs the browser tests (`pnpm e2e`; `pnpm e2e:storybook` in 3 parallel shards, which also builds Storybook) and Lighthouse (every run's score, TBT and LCP go to the job summary, and the reports are kept as an artifact even when it fails). Accessibility and SEO must stay at 100; performance needs ≥ 90 on mobile and ≥ 95 on desktop.

## Layout

- `src/app/`: pages (`/`, `/archive`, `/blog` (+ `/blog/page/[page]`, `/blog/topic/[topic]`, `/blog/topic/[topic]/page/[page]`: one list, 10 per page, topic lists `noindex`; logic in `src/lib/blog/listing.ts`), `/blog/[slug]`, `/tughra`, `/tughra/[share]`, `/privacy`, `/stats`, 404), `/rss.xml`, `/llms.txt`, `robots.ts` (names the AI search/citation crawlers), root layout (theme and consent init scripts, Person + WebSite JSON-LD, `TooltipProvider`, `ConsentBanner`, consent-gated `GoogleAnalytics`, `SiteAnalytics`; title template `%s | Tugrul Subekci`, so pages set a short `title`), sitemap, manifest, OG/Twitter images.
- `src/components/ui/`: shadcn primitives (lowercase filenames, double quotes, no semicolons: keep shadcn's style).
- `src/components/{atoms,molecules,organisms,templates}/`: site components (PascalCase, single quotes). Each folder has an `index.ts` barrel and a `*.stories.tsx` per component.
- `src/data/`: typed content (profile, experience, education (both list `projects` that name entries in `projects.ts` by title (each project carries its own `summary`, `kind` and `tech`); `withProjects` in `src/lib/projectRefs.ts` joins them and throws on a typo; each job and degree renders as a `TimelineEntry`, whose `ProjectRows` show them), projects, navigation, social; `tughra.ts`, `orkhon.ts`, `mahmudTughra.ts`, `media.ts` for /tughra; `privacy.ts` for /privacy, which must list every cookie and storage key the site sets). Content edits go here, not in components.
- `src/lib/`: `site.ts` (SITE_URL), `theme.ts` (pre-paint theme script), `projects.ts`, `og.tsx`, `schema.ts` (site JSON-LD: `PERSON_ID`, `SAME_AS`, `toJsonLd`), `llms.ts`, `analytics.ts` (visitor opt-out for Vercel Analytics), `consent.ts` (cookie-choice parsing and cookie strings), `utils.ts`, `fonts.ts` (Noto Sans Old Turkic, loaded only by /tughra).
- `src/lib/orkhon/`: Latin (Turkish or English) to Orkhon runes (`transliterate`). `src/lib/tughra/`: the tughra engine (`drawTughraForName`, `toSvg`) and share links (`share.ts`: `encodeShare` / `decodeShare`, `/tughra/<name>~<choices>`). Both are pure and unit-tested; the footer seal (`TughraSeal`) is drawn from the same engine.
- `src/lib/vitals/` + `db/migrations/`: real-user Core Web Vitals for /stats (design in `docs/adr/0001-real-user-vitals.md`). `VitalsReporter` (root layout) beacons to `src/app/api/vitals/route.ts` (`ingestVitals`: origin check, zod `beaconSchema`, hashed-IP rate limit); a daily Vercel Cron (`vercel.json` → `src/app/api/cron/vitals/route.ts`, `runDailyJob`) builds `vitals_daily` and prunes. SQL lives in `sql.ts` behind the `Db` interface (Neon in `neon.ts`, PGlite in tests via `testDb.ts`). Pages are recorded by route template (`routes.ts`); a new page needs adding to `ROUTES` and `ROUTE_LABELS`. `/stats` (`revalidate = 3600`) reads `loadStats` (`queries.ts`); SLO rules, the 28-day window and the 95% good-views budget are in `slo.ts`, copy in `src/data/stats.ts`. Without a database it renders the empty state.
- `src/lib/logo/`: the logo (a falcon's head marked with the rune 𐱃, reusing `RUNES.T1`), built from named construction numbers in `geometry.ts`. The `Logo` atom, `src/app/icon.svg`, `favicon.ico`, `apple-icon.tsx`, the PWA icons (`src/app/icons/[file]/route.tsx`) and the OG images all draw from it. After changing it: `pnpm vitest run -u` (rewrites `icon.svg`), then `pnpm favicon`.
- `src/content/blog/<slug>.mdx`: posts (YAML frontmatter + MDX). `src/lib/blog/`: frontmatter rules (`validateFrontmatter`: tags are slugs (each is a `/blog/topic/` URL), `page` and `topic` are reserved slugs, seoTitle 50–60 chars ending ` | Tugrul Subekci`, description 140–160, slug = file name, `YYYY-MM-DD` dates), TOC, MDX compile with Shiki (`mdx.ts`), JSON-LD, RSS; `blog.test.tsx` checks every post on disk, so a bad post fails CI. `draft: true` posts build only in dev, Vercel previews or with `BLOG_DRAFTS=1`, and are `noindex`, out of the sitemap and RSS. The Blog nav entry shows once a post is published. Post markdown maps to components in `organisms/postComponents.tsx` (code blocks → `CodeBlock`, blockquotes → `Callout`; plus `<Toc />`, `<FigureGallery />`, `<LogoConstruction />`); post images go in `public/blog/<slug>/`.
- `e2e/`: Playwright tests (desktop Chromium, a Pixel 7 viewport, and WebKit for tests tagged `@webkit`). Import `test` from `e2e/fixtures.ts`: it fails a test on any CSP violation or page error and stubs Google Analytics so tests never reach it. `presetConsent` answers the cookie banner up front; `axeViolations` runs axe (WCAG 2.2 AA). `a11y.spec.ts` checks every page in both themes, `pwa.spec.ts` the manifest (icons, screenshots, shortcuts, installability) and the service-worker kill switch. `e2e/storybook/` runs axe on every story (`playwright.storybook.config.ts`).
- `src/hooks/`: `useActiveSection` (scroll-spy) and `useNavActive` (which nav item is current), shared by `SiteNav` (from `md`) and `MobileNav` (the drawer below `md`); `useConsent` (the stored cookie choice, the settings dialog, `saveConsent`).
- `src/components/templates/SiteShell.tsx`: every page's frame (SiteHeader, 1184px content column, SiteFooter). New pages use it, and get a nav entry in `src/data/navigation.ts` (except /tughra, reached by clicking the footer seal, and /privacy and /stats, footer links). Nav entries appear in both the desktop nav and the mobile drawer.

## UI rules

1. **shadcn first.** For any new UI, check shadcn for a matching primitive (`pnpm dlx shadcn@latest search <q>` / `docs <name>`) and add it with `pnpm dlx shadcn@latest add <name>`. Build custom only when nothing fits.
2. **Site look lives in variants.** Don't restyle primitives at call sites with long class lists. Add or reuse a `cva` variant:
   - `Button`: `quiet` (icon controls, 44px target), `footer-link` (mono footer text link), `choice` (equal-weight Accept / Reject), `nav` (header nav item; `data-active` = ink underline), `drawer-nav` (mobile drawer row; `data-active` = ink rule), `brand-link` (ink arrow link), `heading-link` (heading-colour arrow link), `row` (full-width list row that opens something: `ProjectRows` under a job or degree), `archive-row` (an /archive row: opens in place from `md`, a project screen below), `disclosure` (mono ink Show all / Show fewer; also the blog's Previous / Next and RSS link), `chip` (blog topic filter; `data-active` = heading fill), `page` (44px page number; `data-active` = heading fill), `footer-index` (sans link in the footer's columns). Site variants default to size `none` and skip shadcn's box "chrome".
   - `Card`: `interactive` (linked list entry, title turns ink on hover: selected projects), `ruled` (entry under a hairline: blog rows and /stats tables), `stat` (figure panel under a strong hairline: SLO cards).
   - `Badge`: `tag` (mono tech tag); `met` / `missed` / `pending` (SLO status on /stats).
   - `Progress`: `budget` (square hairline bar; `tone="danger"` when spent).
   - `Toggle` / `ToggleGroup`: `ink` (hairline chip; on = ink fill).
   - `DialogContent`: `site` (page-coloured, square, strong hairline; the cookie settings), `project` (bottom sheet below `md`, centred panel from `md`; project details from `ProjectRows`), `screen` (full-screen, slides in from the right; the archive's project screen on phones).
   - /archive is one list for every width (`ProjectsArchive`), not a layout per breakpoint: a second, hidden layout still hydrates on phones, and the Radix accordion version of it took mobile Lighthouse performance under 0.9 in CI. Its rows are server-rendered; `ProjectsArchiveControls` sets their ARIA and handles clicks and the filter (`archiveFilterCss`).
   - `SheetContent`: `site` (page-coloured drawer under a strong hairline; used by `MobileNav` below `md`).
   - Use `asChild` to render a primitive as `Link` / `ExternalLink` / `article`.
3. **Semantic tokens only**, from `src/app/globals.css`: `page`, `card`, `surface`, `media`, `strong`, `heading`, `subtle`, `body`, `faint`, `brand`, `brand-hover`, `indicator`, `line`, `line-strong`, `danger`; `logo` and `logo-eye` are for the logo only. No raw palette colours in components. Light is the default theme; dark applies only with `<html data-theme="dark">` (the `dark:` variant follows that attribute, not a class).
4. **Type:** `font-serif` (Newsreader) for display and titles, `font-sans` (Geist) for body, `font-mono` (Geist Mono) for metadata, nav and labels (`Kicker`), `font-orkhon` for runes (needs `orkhonFont.variable` on an ancestor, as /tughra sets it).
5. **Respect reduced motion** and keep controls keyboard-accessible and labelled (`aria-label`, Radix tooltips).
6. Keep client components minimal (`'use client'` only where interaction needs it).
7. Every new or changed component gets or updates a story. Check both themes.

## Claude Design sync

Components are mirrored to the Claude Design project "Portfolio Design System" via `/design-sync` (config and learnings in `.design-sync/`: `config.json`, `NOTES.md`, `conventions.md`). After adding or changing components or stories, re-run `/design-sync` and commit the `.design-sync/` changes. `.ds-sync/`, `ds-bundle/` and `.design-sync/.cache/` are local working files (gitignored). Images in Claude Design load from the live site, so cards using new `public/` images only verify after deploy. A font change (layout.tsx or `src/lib/fonts.ts`) must also update `.design-sync/fonts/` and `PortfolioRoot.tsx` (see NOTES.md).

## Writing posts

Use `/write-post` (`.claude/skills/write-post/`) to plan, draft, edit and distribute blog posts. Its `playbook.md` is the user's private SEO/GEO research: `publish-public.yml` drops it from the public mirror (add any other private path to `private_paths` there). Drafts go in `drafts/` (gitignored).

Use `/write-about` (`.claude/skills/write-about/`) to write or review the About copy (`src/data/profile.ts`: hero line, `aboutParagraphs`, a short bio). Its `research.md` is the user's private research, also dropped from the public mirror.

## Gotchas

- Security headers and the CSP come from `src/lib/security.ts` (`next.config.ts` `headers()`; why it keeps `'unsafe-inline'`: `docs/adr/0002-security-headers.md`). A new third-party script, image host or API must be allowed there, or the browser blocks it. CI runs `scripts/check-headers.mjs` against `pnpm start`; it also works against production.
- Project screenshots live in `public/projects/`; list rows load the small WebP copies in `public/projects/thumbs/` (`getProjectThumb`). After adding or changing a screenshot, run `pnpm thumbnails` (a test fails if one is missing).
- The manifest screenshots (`public/screenshots/`) are made by `pnpm pwa-screenshots` against a running production build; re-run it after a visible change to the home page. `e2e/pwa.spec.ts` checks their sizes against `src/app/manifest.ts`.
- A table wider than a phone needs `scrollLabel` on `Table` (a focusable, labelled scroll region), or axe fails it in `pnpm e2e`.
- `public/sw.js` is a service-worker kill switch; keep it deployed. `public/<32 hex>.txt` is the IndexNow key (public by design); `.github/workflows/indexnow.yml` runs `scripts/indexnow.mjs` after each production deploy. `ServiceWorkerCleanup` removes old registrations and caches.
- `LAST_UPDATED` in `src/lib/site.ts` is the build time (pages are static).
- Lighthouse runs block Google Analytics URLs; don't remove that from `lighthouserc.cjs`.
- Vercel Web Analytics and Speed Insights (`components/SiteAnalytics.tsx`, Hobby plan, cookieless) drop events when `localStorage['analytics-opt-out']` is `1` (the switch on /privacy). Adding a tool that sets cookies or storage means updating `src/data/privacy.ts`.
- The cookie banner is in the static HTML, first in `<body>`, so it paints with the first frame (on `/archive` it is the LCP element: rendering it after hydration cost ~2.5s of LCP, and last in a long body it painted a frame late, which Lighthouse simulated as a 3-4s LCP in CI). `consentInitScript` (`src/lib/consent.ts`, in `<head>`) sets `<html data-consent="answered">` before first paint to hide it for visitors who already chose; keep it in step with `parseConsent`.
- Shared tughras (`/tughra/[share]`) render on first request and are cached (empty `generateStaticParams`), with their own OG image; `/tughra` stays static. They are `noindex` with a canonical to `/tughra`. The URL holds a name, so every analytics tool reports it as `/tughra/shared` (`redactShareUrl`).
- Google Analytics loads only after the visitor accepts (`components/GoogleAnalytics.tsx`, Consent Mode v2 basic). The choice is the `consent` cookie (180 days); a new consent category or tool means bumping `CONSENT_VERSION` in `src/lib/consent.ts` so everyone is asked again. Withdrawing deletes the `_ga*` cookies and reloads.
- Vitals use `DATABASE_URL` (Neon integration, London; functions run in `lhr1`), `CRON_SECRET` and `VITALS_SALT`, all set in Vercel. Every environment shares the production database, so only the production deployment reports and writes (`VERCEL_ENV`); previews, local runs, CI and Lighthouse drop beacons. `vercel env pull .env.local` gives you `DATABASE_URL`; apply a new migration with `pnpm db:migrate` before merging the code that uses it.
- Storybook's Vercel project only rebuilds when `src/`, `.storybook/` or package files change.

## Workflow

- Development happens in the **private** repo `tugrulsubekci/portfolio-dev` (full history, PRs, Vercel). The **public** repo `tugrulsubekci/portfolio` holds a single commit that `.github/workflows/publish-public.yml` replaces on every push to `main` (uses the write deploy key stored as the `PUBLIC_REPO_DEPLOY_KEY` secret). Never push branches, PRs or history to the public repo.
- Work on a branch, never commit directly to `main`. Open a PR with `gh`; squash-merge only after the user explicitly approves each merge.
- Commit or push only when asked.
- The user prefers short, concise replies.
