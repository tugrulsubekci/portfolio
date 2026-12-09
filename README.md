<div align="center">

# Tugrul Subekci — Portfolio

**The source of [tugrulsubekci.com](https://tugrulsubekci.com)**: a fast, accessible personal site, built and shipped like a production product.

[![CI](https://github.com/tugrulsubekci/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/tugrulsubekci/portfolio/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-v4-38bdf8?logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-radix-111?logo=shadcnui)
![Storybook 10](https://img.shields.io/badge/Storybook-10-ff4785?logo=storybook&logoColor=white)

[**Live site**](https://tugrulsubekci.com) · [**Storybook**](https://storybook.tugrulsubekci.com) · [**Blog**](https://tugrulsubekci.com/blog) · [**Project archive**](https://tugrulsubekci.com/archive) · [**Tughra maker**](https://tugrulsubekci.com/tughra) · [**Stats**](https://tugrulsubekci.com/stats)

<br />

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/home-light.png" />
  <img src="docs/home-dark.png" alt="Home page of tugrulsubekci.com" width="900" />
</picture>

</div>

---

## Highlights

| | |
|---|---|
| **Quality gates on every PR** | Lint, typecheck, unit tests, a production build, browser tests with axe on every page and every story, a security-headers check, and Lighthouse CI on mobile *and* desktop. A PR that regresses accessibility or SEO below 100 fails. |
| **A real design system** | Every UI part is built on [shadcn/ui](https://ui.shadcn.com) primitives (Radix under the hood). The site's own look lives in typed `cva` variants, so the primitives stay stock and upgradeable. |
| **Documented in Storybook** | Each component has stories in dark and light themes, deployed to [storybook.tugrulsubekci.com](https://storybook.tugrulsubekci.com). |
| **Synced to Claude Design** | The same compiled components are published to a Claude Design project, and each preview there is checked pixel by pixel against Storybook. AI-generated designs use the real components, not lookalikes. |
| **Editorial design system** | "Broadsheet": warm paper neutrals, near-black ink and a single deep-teal accent, set in Newsreader, Geist and Geist Mono. Explored in Claude Design, then built as tokens and variants. |
| **Themes without a flash** | Light and dark themes run on semantic CSS tokens. A tiny inline script applies the saved choice (light by default) before first paint. |
| **Accessible by default** | Keyboard-reachable controls, Radix tooltips, landmark navigation, full respect for `prefers-reduced-motion`, and axe (WCAG 2.2 AA) run in CI on every page in both themes. |
| **An agent that answers from the site** | The **Ask** button opens a chat with an agent (LangGraph.js) whose tools read the site's own code: hybrid search over every page and post (BM25 plus pgvector embeddings), posts, projects, a tughra and rune writer, and a message to me that the visitor approves before it is sent. Cloudflare Turnstile, rate limits and daily caps keep it cheap. [ADR 0003](docs/adr/0003-site-agent.md) |
| **Real-user performance, in public** | Every visit reports its Core Web Vitals to my own endpoint. [/stats](https://tugrulsubekci.com/stats) is a status board: a 28-day strip per metric, each day rated by its 75th percentile, service-level targets with an error budget, pages and devices, and how the Ask agent is doing. [ADR 0001](docs/adr/0001-real-user-vitals.md) |
| **An owner-only dashboard** | `/admin` shows every Ask chat, the tools the agent called, which model answered and what needs a look, behind GitHub or passkey sign-in (Better Auth) for one account only. [ADR 0004](docs/adr/0004-ask-admin.md) |
| **Locked-down headers** | A strict Content Security Policy, HSTS and the rest come from one typed module, and CI checks them against the running build. [ADR 0002](docs/adr/0002-security-headers.md) |
| **SEO and AI search** | Per-page metadata and canonicals, a Person + WebSite + ProfilePage JSON-LD graph, a generated sitemap, robots rules that name the AI search crawlers, [`llms.txt`](https://tugrulsubekci.com/llms.txt) and `llms-full.txt`, IndexNow pings after every production deploy, and Open Graph / Twitter images generated at build time. |
| **Privacy-friendly analytics** | Cookieless Vercel Web Analytics and Speed Insights, plus Google Analytics only after consent, through a hand-built cookie banner: Accept and Reject with equal weight, a settings dialog, a footer link to change the choice, and Consent Mode v2 in basic mode. A [privacy page](https://tugrulsubekci.com/privacy) lists everything stored in the browser. |
| **A logo drawn in code** | The mark, a falcon's head marked with the Orkhon rune 𐱃, is built from named construction numbers in TypeScript. The header logo, `icon.svg`, the favicon, the Apple and PWA icons and the Open Graph cards all come from that one source, and a file snapshot test keeps the committed `icon.svg` in step with it. |
| **An MDX blog** | Posts are MDX files with typed frontmatter, highlighted with Shiki at build time. A test checks every post on disk (SEO title and description lengths, slug, dates, tags), so a bad post fails CI. Posts have topic pages and pagination, a table of contents, `BlogPosting` JSON-LD, their own OG image, a place in the sitemap and [RSS feed](https://tugrulsubekci.com/rss.xml), and end with three related posts picked at build time (shared tags plus TF-IDF). Drafts build only in development and previews, and are `noindex`. |
| **A tughra in Orkhon runes** | [/tughra](https://tugrulsubekci.com/tughra) writes any name in Göktürk (Orkhon) runes and draws it as an Ottoman-style tughra, downloadable as SVG and shareable by link. A pure, tested TypeScript engine draws it, the same one that draws the seal in the site's footer. The page also explains tughra anatomy and the Orkhon inscriptions, with sourced images. |
| **No dead ends** | The 404 page lists every page, the latest posts, and offers to open the Ask chat. |
| **Content as data** | Profile, experience, education and projects are typed TypeScript modules. Adding a project is one object; a job or degree names its projects by title, and a typo fails the build. |

## Performance budget

Lighthouse CI runs three times per page (`/`, `/archive`, `/tughra`, `/blog`, `/privacy` and `/stats`) against the production build. The build fails below these scores:

| Category | Mobile | Desktop |
|---|:-:|:-:|
| Performance | ≥ 90 | ≥ 95 |
| Accessibility | **100** | **100** |
| Best practices | ≥ 95 | ≥ 95 |
| SEO | **100** | **100** |

Every run's scores, TBT and LCP go to the job summary, and the reports are kept as CI artifacts, even when a run fails. Real visitors' numbers are on [/stats](https://tugrulsubekci.com/stats).

## Architecture

```text
src/
├── app/                 App Router pages (home, archive, blog with topic and page routes, posts, tughra, stats,
│                        privacy, 404), admin pages, API routes (agent, auth, vitals, cron), sitemap, robots, RSS,
│                        llms.txt, manifest, icons, OG/Twitter images
├── components/
│   ├── ui/              shadcn/ui primitives + site-style variants (button, card, badge, dialog, table, progress…)
│   ├── atoms/           smallest site pieces: links, icons, kicker, section/page titles, theme toggle, post meta
│   ├── molecules/       rows, nav links, social links, tughra figure + seal, post pieces (code block, callout,
│   │                    table of contents, figure gallery, logo construction), Ask messages, day strips, stat panels
│   ├── organisms/       site header, desktop nav + mobile drawer, footer, home sections, project archive,
│   │                    tughra maker, blog index, related posts, Ask chat, /stats board and tables, 404 index
│   └── templates/       page layouts (site shell, home, archive, post, admin shell)
├── content/blog/        blog posts as MDX (YAML frontmatter)
├── data/                typed site content: profile, experience, education, projects, navigation, social, page copy
├── hooks/               scroll-spy, current nav item, cookie consent, Turnstile, media queries
└── lib/                 site constants, theme and consent scripts, security headers, JSON-LD, fonts, OG renderer
    ├── agent/           the Ask agent: tools, fact sheet, request checks, limits, transcripts, approvals
    ├── admin/           owner-only dashboard: sign-in, the session gate, queries
    ├── blog/            frontmatter rules, MDX + Shiki compile, listing, related posts, JSON-LD, RSS
    ├── content/ + rag/  every page and post as plain text; chunking, embeddings and hybrid search
    ├── vitals/          real-user Web Vitals: ingest, SQL, daily rollup, SLOs, per-day ratings
    ├── logo/            the logo's construction geometry → SVG / PNG
    ├── orkhon/          Latin (Turkish / English) → Orkhon runes
    └── tughra/          the tughra engine (runes → SVG paths) and share links
```

**Atomic design on top of shadcn.** Site components are composed from the `ui/` primitives rather than hand-rolled markup. The site's visual language lives in variants:

```tsx
// A stock shadcn Button, rendering the site's ink arrow link
<Button variant="brand-link" asChild>
  <Link href="/archive">View full project archive <ArrowIcon /></Link>
</Button>

// A shadcn Card as a quiet, linked project entry
<Card variant="interactive" asChild>
  <ExternalLink href={project.url}>…</ExternalLink>
</Card>
```

Site variants (Button's `nav`, `brand-link`, `row`, `ask`, `chip`…, Card's `interactive` and `ruled`, Badge's `tag` and `met`/`missed`, Dialog's `project` and `ask`, and more; the full list is in [CLAUDE.md](CLAUDE.md)) carry no shadcn box or padding, and `tailwind-merge` resolves overrides, so call sites stay short and predictable.

**Semantic tokens.** Colours are named by role (`page`, `surface`, `heading`, `body`, `brand`, `caution`, `danger`, `line`…) in `src/app/globals.css` and swapped per theme with `data-theme`, which works on any element (the admin sidebar stays dark in either theme). Components never reference raw palette colours, and shadcn's own tokens are mapped onto the same set.

**Static first, small client JavaScript.** Public pages are statically generated; `/stats` regenerates hourly, shared tughras render on first request and are cached, and only `/admin` and the API routes run per request. Client components are limited to what has to be interactive: the theme toggle, the cookie banner and analytics opt-out, the vitals reporter, the tughra maker, the archive's rows and dialogs, the blog's copy buttons, table of contents and interactive logo construction, the site navigation (a header nav from `md`, a drawer below it, with an `IntersectionObserver` scroll-spy on the home page), and the Ask chat, which loads only when it is first opened.

**A small backend.** Neon Postgres holds the vitals, the Ask agent's embeddings (pgvector), transcripts and approvals, and the admin sessions. A daily Vercel Cron job rolls up and prunes. The agent's models come through Vercel AI Gateway with an OpenRouter fallback, and messages to me go through Cloudflare Email Service. SQL is tested against PGlite, an in-process Postgres.

## Screenshots

<table>
  <tr>
    <td width="70%"><img src="docs/archive-dark.png" alt="Project archive, dark theme" /></td>
    <td width="15%"><img src="docs/mobile-light.png" alt="Home page on mobile, light theme" /></td>
    <td width="15%"><img src="docs/mobile-dark.png" alt="Mobile navigation drawer, dark theme" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Project archive</sub></td>
    <td align="center"><sub>Mobile · light</sub></td>
    <td align="center"><sub>Mobile drawer · dark</sub></td>
  </tr>
  <tr>
    <td colspan="3"><img src="docs/stats-light.png" alt="The /stats status board: a strip of rated days for each Web Vital" /></td>
  </tr>
  <tr>
    <td colspan="3" align="center"><sub>Stats</sub></td>
  </tr>
  <tr>
    <td colspan="3"><img src="docs/tughra-light.png" alt="The tughra maker drawing a name in Orkhon runes" /></td>
  </tr>
  <tr>
    <td colspan="3" align="center"><sub>Tughra maker</sub></td>
  </tr>
  <tr>
    <td colspan="3"><img src="docs/blog-light.png" alt="A blog post with its table of contents" /></td>
  </tr>
  <tr>
    <td colspan="3" align="center"><sub>Blog post</sub></td>
  </tr>
</table>

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js 16 (App Router, static generation), React 19, TypeScript |
| Styling | Tailwind CSS v4, semantic CSS custom properties, `tw-animate-css` |
| Components | shadcn/ui (Radix primitives), class-variance-authority, lucide icons |
| AI | LangGraph.js, AI SDK UI, Vercel AI Gateway + OpenRouter, transformers.js (`bge-small-en-v1.5`), pgvector |
| Data | Neon Postgres, zod, Better Auth (GitHub + passkeys) |
| Docs | Storybook 10 (`@storybook/nextjs-vite`), architecture decision records in [`docs/adr/`](docs/adr) |
| Testing | Vitest (with PGlite for SQL), Playwright + axe, ESLint (flat config, Next + Storybook rules), `tsc --noEmit` |
| Quality | Lighthouse CI (mobile + desktop budgets), a security-headers check |
| CI/CD | GitHub Actions; Vercel previews per PR and production on `main` |
| Hosting | Vercel (site and Storybook as separate projects), Cloudflare DNS, Turnstile and Email Service |
| Design | Claude Design project synced from the component library |

## Getting started

Requires **Node.js 24**.

```bash
pnpm install
pnpm dev        # http://localhost:3737
```

The site runs without any environment variables: the Ask agent answers 503, /stats shows its empty state and /admin is a 404. With access to the Vercel project, `vercel env pull .env.local` brings the database, model and email settings. To sign in to /admin locally, put a second GitHub OAuth app (callback `http://localhost:3737/api/auth/callback/github`) in `.env.development.local`.

| Command | What it does |
|---|---|
| `pnpm dev` | Start the dev server |
| `pnpm build` / `pnpm start` | Production build and serve (the build first fetches the embedding model and syncs the search index) |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript, no emit |
| `pnpm test` | Vitest unit tests (`pnpm test:watch` for watch mode) |
| `pnpm e2e` | Playwright browser tests against `pnpm start` (after `pnpm build`) |
| `pnpm e2e:storybook` | axe on every story, both themes (after `pnpm build-storybook`) |
| `pnpm storybook` | Component catalogue on http://localhost:6006 |
| `pnpm build-storybook` | Static Storybook build |
| `pnpm lighthouse` | Lighthouse CI, mobile then desktop (run after `pnpm build`) |
| `pnpm db:migrate` | Apply new SQL migrations in `db/migrations/` |
| `pnpm rag:sync` | Re-embed changed content into the Ask agent's search index |
| `pnpm thumbnails` | Make the small WebP copies of project screenshots |
| `pnpm favicon` | Regenerate `favicon.ico` from the logo (after `pnpm vitest run -u` rewrites `icon.svg`) |
| `pnpm pwa-screenshots` / `pnpm readme-screenshots` | Retake the manifest or README screenshots against a running production build |

### Editing content

- **Projects:** add an entry to `src/data/projects.ts`. Every project appears in the archive; `selectedProjectTitles` in the same file picks the ones on the home page.
- **Experience / education / profile / links:** `src/data/experience.ts`, `education.ts`, `profile.ts`, `social.ts`. Jobs and degrees name their projects by title.
- **Blog posts:** add `src/content/blog/<slug>.mdx` (frontmatter: title, seoTitle, description, slug, dates, tags; optional `toc`, `related`, and `draft: true` to keep it out of production) and put its images in `public/blog/<slug>/`. `pnpm test` validates the frontmatter.
- **Navigation:** `src/data/navigation.ts` feeds both the header nav and the mobile drawer.
- **/tughra texts and images:** `src/data/tughra.ts` and `orkhon.ts`; images live in `public/tughra/` and `public/orkhon/`, each with its source and licence.
- **Colours:** theme tokens in `src/app/globals.css`.

### Adding UI

Check [shadcn/ui](https://ui.shadcn.com/docs/components) first. If a primitive fits, add it with `pnpm dlx shadcn@latest add <name>`, give it a site-style variant where needed, and write a story. Build a custom component only when nothing fits.

## Delivery

```text
PR ─▶ GitHub Actions: lint · typecheck · test · build · e2e + axe · story axe (3 shards) · headers · Lighthouse
   └▶ Vercel preview deployments for the site and Storybook
main ─▶ Vercel production: tugrulsubekci.com + storybook.tugrulsubekci.com
     └▶ IndexNow ping, and the search index re-embeds changed content during the build
```

Storybook redeploys only when components, stories or their config change, and it is kept out of search engines.

---

<div align="center">

Designed and built by **Tugrul Subekci** · [tugrulsubekci.com](https://tugrulsubekci.com) · [GitHub](https://github.com/tugrulsubekci) · [LinkedIn](https://linkedin.com/in/tugrulsubekci)

</div>
