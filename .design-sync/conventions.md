# Portfolio components — how to build with them

These are the real components of tugrulsubekci.com: an editorial, light-first developer portfolio ("Broadsheet": warm paper background, near-black ink, one deep-teal accent, hairline rules instead of boxes). Type is Newsreader (serif display/titles), Geist (sans body) and Geist Mono (metadata, nav, labels). Components are data-driven: most take a typed data object, not children.

## Wrap every screen in `PortfolioRoot`

```jsx
const { PortfolioRoot } = window.Portfolio;
<PortfolioRoot theme="light">{/* screen */}</PortfolioRoot>
```

It sets `<html data-theme>` (the colour tokens switch on it), the three font families, the paper background (`var(--page)`), default ink colour, and the `TooltipProvider`. Without it, serif/mono text falls back to system fonts and tooltips throw. `theme` is `"light"` (default, the site's look) or `"dark"`.

## Styling: semantic Tailwind tokens only

Never raw palette colours; the tokens are what switch with the theme:

| Role | Classes |
|---|---|
| Backgrounds | `bg-page` (paper) `bg-card` `bg-surface` `bg-media` (image slots) |
| Text | `text-strong` (ink) `text-heading` `text-body` (body copy) `text-subtle` `text-faint` (metadata) `text-brand` / `hover:text-brand-hover` (teal accent) |
| Rules | `border-line` (hairline) `border-line-strong` `border-t` |
| Status | `bg-brand` (good) `bg-caution` (needs work) `bg-danger` (poor), and the matching `fill-*` / `text-*` |
| Indicator | `bg-indicator` `bg-indicator-idle` |
| Type | `font-serif` (titles) `font-sans` (body) `font-mono` (metadata, labels, nav) |

Only utilities the site already uses are compiled in (Tailwind JIT). Safe layout set: `flex` `gap-1..4` `gap-7` `p-2|4|6|12` `px-2|3|4|6` `py-2|4|5|8|16|20|24` `mt-1..6` `mt-10` `mb-4|8` `max-w-2xl` `max-w-328` (the site's 1184px column) `text-xs|sm|base|lg|xl|2xl` `uppercase` `leading-relaxed`, plus the site's editorial sizes `text-[15px] leading-[1.65] max-w-[62ch]` (body) and `text-[21px]` (entry titles). Anything else: inline styles with the CSS variables (`var(--page)` `var(--strong)` `var(--body)` `var(--brand)` `var(--line)` …).

Typography components: `PageTitle` (large serif page title), `Kicker` (small mono uppercase label above titles; `as` picks the tag), `SectionHeading` (`number="02"` + serif title — a mono numeral before the heading), `ProfileIntro` (`name` / `title` / `bio`). Emphasis inside prose is `InlineLink`.

## shadcn/ui primitives and site variants

Stock: `Button` (`default | outline | secondary | ghost | link | destructive`; sizes `default | xs | sm | lg | icon`), `Badge` (`default | secondary | outline | destructive | ghost | link`), `Card` + `CardHeader` / `CardTitle` / `CardDescription` / `CardAction` / `CardContent` / `CardFooter`, `Separator`, `Tooltip` + `TooltipTrigger` / `TooltipContent`, `Table` family, `Breadcrumb` family, `Avatar` + `AvatarImage` / `AvatarFallback` (`size="portrait"` is the site's round masthead photo, 96px, 144px at lg; use an absolute image URL such as `https://tugrulsubekci.com/portrait.webp`, since root-relative paths do not resolve in designs). shadcn's semantic classes follow the site tokens (`bg-primary` = teal brand, `bg-secondary` / `bg-muted` = surface, `text-muted-foreground` = body, `border-border` = line-strong).

**Use the site variants to match the portfolio:** `Button` `variant="quiet"` (icon control, 44px target), `"nav"` (mono uppercase header nav item; `data-active` draws the ink underline), `"brand-link"` (teal brand link + `ArrowIcon`), `"heading-link"` (heading-colour link), `"footer-link"` (mono footer text link), `"drawer-nav"` (mobile drawer row; `data-active` draws an ink rule), `"choice"` (equal-weight pair such as Accept / Reject), `"row"` (full-width list row that opens something), `"disclosure"` (mono Show all / Previous / Next), `"chip"` (topic filter; `data-active` = heading fill), `"page"` (44px page number), `"footer-index"` (sans footer column link), `"ask"` (the floating brand-square chat button), `"send"` (44px ink icon button). The full list, with what each is for, is in the repo's CLAUDE.md (UI rule 2). They have no box or padding; render links with `asChild`: `<Button variant="brand-link" asChild><a href="/archive">…</a></Button>`. `Card` `variant="interactive"` (borderless linked list entry; children use `group-hover:text-brand`) and `variant="ruled"` (entry under a hairline). `Badge` `variant="tag"` (mono tech tag with a hairline border) — use it for tech stacks in a `flex flex-wrap gap-2` row; `met` / `missed` / `pending` for a target's status. `Card` `variant="stat"` (figure panel under a strong hairline). `Progress` `variant="budget"` (square hairline bar; `tone="danger"` when spent). `Toggle` / `ToggleGroup` `variant="ink"` (hairline chip; on = ink fill). `DialogContent` and `SheetContent` `variant="site"` (paper-coloured, square, strong hairline) for site dialogs and drawers; `DialogContent` `variant="project"` (bottom sheet on phones, centred panel from md) for a project's details.

## Blog and privacy components

Blog: `BlogIndex` lists `PostRow` entries (`PostSummary { slug; title; description; date: 'YYYY-MM-DD'; readingMinutes; tags: string[] }`) with a `TopicFilter` of `chip` buttons and `PostPagination`; a post ends with `RelatedPosts` ("Keep reading", three `PostRow`s); inside a post, `TableOfContents` (`variant="sidebar" | "inline"`), `Callout` (aside between hairlines, e.g. a TL;DR; leading bold text is its label), `CodeBlock`, `FigureGallery`, `Prose` for body copy. Privacy: `ConsentBanner` (cookie banner, reads the `consent` cookie), `CookieSettingsButton`, `AnalyticsOptOut` (switch), `PolicySection`, `StorageTable`.

## Stats, Ask and 404 components

/stats: `SloBoard` (a strip of rated days per Web Vital, built from `DayStrip`, with the p75, a status `Badge` and the error budget), `VitalsTable` and `DeviceShares` (value cells filled by rating), `StatsSummary` (targets met, page views), `AskStats` (the Ask agent's totals in `stat` cards). The Ask chat (`AskLauncher`, `AskPanel`, `AskMessage`) needs the site's API and is not for designs. 404: `NotFoundIndex` (`pages`, `posts`: pages, latest posts and an `AskPrompt` panel; the prompt shows only under `data-consent="answered"`).

## Logo

`Logo` is the site's mark: a falcon's head whose face marking is the Orkhon rune 𐱃. `variant="mark"` (default) for headers and lockups, `variant="tile"` (falcon reversed out of a turquoise square) for icons and avatars; `detail="small"` below 24px. Size it with `size-*` (`<Logo className="size-7" />` in the header). Never recolour, stretch or redraw it: its colours are the `logo` / `logo-eye` tokens (`fill-logo`, `fill-logo-eye`), which are for the logo only, not for UI.

## Data shapes (referenced by the `.d.ts` props)

```ts
Project    { date: 'MM/DD/YYYY'; title; summary /* one line, < 90 chars */; description; kind: 'Product' | 'Prototype' | 'Dissertation' | 'Coursework' | 'Group project' | 'Game' | 'Game jam' | …; tech: string[]; madeAt; image?: string /* URL */; url }
Experience { period: 'OCT 2022 — APR 2025'; title; company; url; bullets: string[]; projects?: { title; shortTitle? }[] }
NavItem    { label; href; sectionId? }   // SiteHeader nav; sectionId = home-page scroll target
SocialLink { name; url; icon: 'github' | 'linkedin' | 'email' }
```

## Page frame

Every page is `SiteHeader` (sticky: logo + `tugrulsubekci.com` wordmark, nav, socials, theme toggle) → content in a `mx-auto w-full max-w-328 px-6 md:px-16` column → `SiteFooter` (`navItems`, `socialLinks`, `lastUpdated`: a site index of columns (site, elsewhere, this site, legal), a `©` line, and `TughraSeal`, the runic signature linking to /tughra). Sections stack vertically separated by hairlines; there is no sidebar. `AboutSection`, `ExperienceSection`, `EducationSection` and `ProjectsSection` (`showImages` adds 192px thumbnails) are the home-page sections; each job and degree is a `TimelineEntry`, and they list their projects with `ProjectRows` (each row opens a `DialogContent variant="project"`). `ProjectsArchive` (`projects`) is the /archive list for every width: rows open in place from md, and a full-screen project screen on phones.

## Where the truth lives

Read `styles.css` → `_ds_bundle.css` (compiled site CSS, all tokens under `:root[data-theme]`) before inventing styles, and each component's `<Name>.prompt.md` / `<Name>.d.ts` for its API.

## Example

```jsx
const { PortfolioRoot, SiteHeader, SectionHeading, TimelineEntry, InlineLink, SiteFooter } = window.Portfolio;
const nav = [{ label: 'About', href: '/#about', sectionId: 'about' }, { label: 'Archive', href: '/archive' }];
const socials = [{ name: 'GitHub', url: 'https://github.com/tugrulsubekci', icon: 'github' }];
<PortfolioRoot theme="light">
  <SiteHeader navItems={nav} socialLinks={socials} />
  <main className="mx-auto w-full max-w-328 px-6 md:px-16 py-16">
    <SectionHeading number="02">Experience</SectionHeading>
    <p className="mt-4 max-w-[62ch] text-[15px] leading-[1.65] text-body">
      At <InlineLink href="https://sugartech.io/" external>Sugar Technology</InlineLink>, I joined when the company was five people.
    </p>
    <TimelineEntry period="OCT 2022 — APR 2025" title="Software Engineer · Sugar Technology" href="https://sugartech.io/" bullets={['Built and maintained scalable applications.']} />
  </main>
  <SiteFooter navItems={nav} socialLinks={socials} lastUpdated={new Date()} />
</PortfolioRoot>
```
