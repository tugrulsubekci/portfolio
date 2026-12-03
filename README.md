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

[**Live site**](https://tugrulsubekci.com) · [**Storybook**](https://storybook.tugrulsubekci.com) · [**Blog**](https://tugrulsubekci.com/blog) · [**Project archive**](https://tugrulsubekci.com/archive) · [**Tughra maker**](https://tugrulsubekci.com/tughra)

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
| **Quality gates on every PR** | Lint, typecheck, unit tests, production build, Storybook build, and Lighthouse CI on mobile *and* desktop. A PR that regresses accessibility or SEO below 100 fails. |
| **A real design system** | Every UI part is built on [shadcn/ui](https://ui.shadcn.com) primitives (Radix under the hood). The site's own look lives in typed `cva` variants, so the primitives stay stock and upgradeable. |
| **Documented in Storybook** | Each component has stories in dark and light themes, deployed to [storybook.tugrulsubekci.com](https://storybook.tugrulsubekci.com). |
| **Synced to Claude Design** | The same compiled components are published to a Claude Design project, and each preview there is checked pixel by pixel against Storybook. AI-generated designs use the real components, not lookalikes. |
| **Editorial design system** | "Broadsheet": warm paper neutrals, near-black ink and a single ink-blue accent, set in Newsreader, Geist and Geist Mono. Explored in Claude Design, then built as tokens and variants. |
| **Themes without a flash** | Light and dark themes run on semantic CSS tokens. A tiny inline script applies the saved choice (light by default) before first paint. |
| **Accessible by default** | Keyboard-reachable controls, Radix tooltips, landmark navigation, and full respect for `prefers-reduced-motion`. |
| **SEO and AI search** | Per-page metadata and canonicals, a Person + WebSite + ProfilePage JSON-LD graph, a generated sitemap, robots rules that name the AI search crawlers, an [`llms.txt`](https://tugrulsubekci.com/llms.txt), IndexNow pings after every production deploy, and Open Graph / Twitter images generated at build time. |
| **Privacy-friendly analytics** | Cookieless Vercel Web Analytics and Speed Insights, plus Google Analytics only after consent, through a hand-built cookie banner: Accept and Reject with equal weight, a settings dialog, a footer link to change the choice, and Consent Mode v2 in basic mode. A [privacy page](https://tugrulsubekci.com/privacy) lists everything stored in the browser. |
| **A logo drawn in code** | The mark, a falcon's head marked with the Orkhon rune 𐱃, is built from named construction numbers in TypeScript. The header logo, `icon.svg`, the favicon, the Apple and PWA icons and the Open Graph cards all come from that one source, and a file snapshot test keeps the committed `icon.svg` in step with it. |
| **An MDX blog** | Posts are MDX files with typed frontmatter, highlighted with Shiki at build time. A test checks every post on disk (SEO title and description lengths, slug, dates), so a bad post fails CI. Each post gets a table of contents, `BlogPosting` JSON-LD, its own OG image, and a place in the sitemap and [RSS feed](https://tugrulsubekci.com/rss.xml). Drafts build only in previews and are `noindex`. |
| **A tughra in Orkhon runes** | [/tughra](https://tugrulsubekci.com/tughra) writes any name in Göktürk (Orkhon) runes and draws it as an Ottoman-style tughra, downloadable as SVG. A pure, tested TypeScript engine draws it, the same one that draws the seal in the site's footer. The page also explains tughra anatomy and the Orkhon inscriptions, with sourced images. |
| **Content as data** | Profile, experience and projects are typed TypeScript modules. Adding a project is one object, and `featured: true` puts it on the home page. |

## Performance budget

Lighthouse CI runs three times per page (`/`, `/archive`, `/tughra`, `/blog` and `/privacy`) against the production build. The build fails below these scores:

| Category | Mobile | Desktop |
|---|:-:|:-:|
| Performance | ≥ 90 | ≥ 95 |
| Accessibility | **100** | **100** |
| Best practices | ≥ 95 | ≥ 95 |
| SEO | **100** | **100** |

Reports are uploaded as CI artifacts on every run.

## Architecture

```text
src/
├── app/                 App Router pages, layout, sitemap, RSS, manifest, icons, OG/Twitter images
├── components/
│   ├── ui/              shadcn/ui primitives + site-style variants (button, card, table, breadcrumb, tooltip…)
│   ├── atoms/           smallest site pieces: links, icons, kicker, section/page titles, theme toggle
│   ├── molecules/       cards, rows, nav links, breadcrumbs, social links, tughra figure + seal, Orkhon alphabet,
│   │                    post pieces (post card, code block, callout, table of contents, figure gallery, logo construction)
│   ├── organisms/       site header, desktop nav + mobile drawer, footer, home sections, archive table, tughra maker,
│   │                    post list, MDX component map
│   └── templates/       page layouts (site shell, home, archive, post)
├── content/blog/        blog posts as MDX (YAML frontmatter)
├── data/                typed site content: profile, experience, projects, navigation, social
├── hooks/               useActiveSection (IntersectionObserver scroll-spy), useNavActive
└── lib/                 site constants, theme script, fonts, project helpers, OG image renderer
    ├── blog/            frontmatter rules, MDX + Shiki compile, table of contents, JSON-LD, RSS
    ├── logo/            the logo's construction geometry → SVG / PNG
    ├── orkhon/          Latin (Turkish / English) → Orkhon runes
    └── tughra/          the tughra engine: runes → SVG paths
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

Site variants (`quiet`, `nav`, `drawer-nav`, `brand-link`, `heading-link`, `interactive`, `ruled`, `tag`, `ink`, `site`) carry no shadcn box or padding, and `tailwind-merge` resolves overrides, so call sites stay short and predictable.

**Semantic tokens.** Colours are named by role (`page`, `surface`, `heading`, `body`, `brand`, `indicator`, `line`…) in `src/app/globals.css` and swapped per theme with `data-theme`. Components never reference raw palette colours, and shadcn's own tokens are mapped onto the same set.

**Small, deliberate client JavaScript.** Pages are statically generated. Client components are limited to what has to be interactive: the theme toggle, the cookie banner and analytics opt-out, the tughra maker, the blog's copy buttons, table of contents and interactive logo construction, and the site navigation (a header nav from `md`, a drawer below it), which marks the current page and, on the home page, follows the section in view (an `IntersectionObserver` scroll-spy).

## Screenshots

<table>
  <tr>
    <td width="70%"><img src="docs/archive-dark.png" alt="Project archive table, dark theme" /></td>
    <td width="15%"><img src="docs/mobile-light.png" alt="Home page on mobile, light theme" /></td>
    <td width="15%"><img src="docs/mobile-dark.png" alt="Mobile navigation drawer, dark theme" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Project archive</sub></td>
    <td align="center"><sub>Mobile · light</sub></td>
    <td align="center"><sub>Mobile drawer · dark</sub></td>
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
| Docs | Storybook 10 (`@storybook/nextjs-vite`) |
| Testing | Vitest, ESLint (flat config, Next + Storybook rules), `tsc --noEmit` |
| Quality | Lighthouse CI (mobile + desktop budgets) |
| CI/CD | GitHub Actions; Vercel previews per PR and production on `main` |
| Hosting | Vercel (site and Storybook as separate projects), Cloudflare DNS |
| Design | Claude Design project synced from the component library |

## Getting started

Requires **Node.js 24**.

```bash
pnpm install
pnpm dev        # http://localhost:3737
```

| Command | What it does |
|---|---|
| `pnpm dev` | Start the dev server |
| `pnpm build` / `pnpm start` | Production build and serve |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript, no emit |
| `pnpm test` | Vitest unit tests (`pnpm test:watch` for watch mode) |
| `pnpm storybook` | Component catalogue on http://localhost:6006 |
| `pnpm build-storybook` | Static Storybook build |
| `pnpm lighthouse` | Lighthouse CI, mobile then desktop (run after `pnpm build`) |
| `pnpm favicon` | Regenerate `favicon.ico` from the logo (after `pnpm vitest run -u` rewrites `icon.svg`) |

### Editing content

- **Projects:** add an entry to `src/data/projects.ts`; `featured: true` shows it on the home page, and every project appears in the archive.
- **Experience / profile / links:** `src/data/experience.ts`, `profile.ts`, `social.ts`.
- **Blog posts:** add `src/content/blog/<slug>.mdx` (frontmatter: title, seoTitle, description, dates, tags; `draft: true` keeps it out of production) and put its images in `public/blog/<slug>/`. `pnpm test` validates the frontmatter.
- **Navigation:** `src/data/navigation.ts` feeds both the header nav and the mobile drawer.
- **/tughra texts and images:** `src/data/tughra.ts` and `orkhon.ts`; images live in `public/tughra/` and `public/orkhon/`, each with its source and licence.
- **Colours:** theme tokens in `src/app/globals.css`.

### Adding UI

Check [shadcn/ui](https://ui.shadcn.com/docs/components) first. If a primitive fits, add it with `pnpm dlx shadcn@latest add <name>`, give it a site-style variant where needed, and write a story. Build a custom component only when nothing fits.

## Delivery

```text
PR ─▶ GitHub Actions: lint · typecheck · test · build · Storybook · Lighthouse (mobile + desktop)
   └▶ Vercel preview deployments for the site and Storybook
main ─▶ Vercel production: tugrulsubekci.com + storybook.tugrulsubekci.com
```

Storybook redeploys only when components, stories or their config change, and it is kept out of search engines.

---

<div align="center">

Designed and built by **Tugrul Subekci** · [tugrulsubekci.com](https://tugrulsubekci.com) · [GitHub](https://github.com/tugrulsubekci) · [LinkedIn](https://linkedin.com/in/tugrulsubekci)

</div>
