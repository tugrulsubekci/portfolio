# design-sync notes (tugrulsubekci/portfolio -> Claude Design "Portfolio Design System")

## Repo shape
- [GENERAL] This is a Next.js app, not a published package: no dist/, no .d.ts. `buildCmd` (`node .design-sync/build-types.mjs`) synthesizes a package at `.design-sync/.cache/pkg/` (gitignored): `index.ts` re-exports src/components/{atoms,molecules,organisms} (bundle entry, `cfg.entry`), tsc declarations under `types/` with `@/` imports rewritten to relative paths (ts-morph can't resolve tsconfig paths), and `tsconfig.bundle.json`. All package-relative config paths (`srcDir`, `tsconfig`, `extraEntries`, `extraFonts`) are therefore relative to `.design-sync/.cache/pkg/`. Always run buildCmd before package-build.mjs / resync.mjs.
- Templates (src/components/templates) and ServiceWorkerCleanup are deliberately NOT synced: no stories, page-level wiring.
- tsc declarations: stories/tests are excluded (their `meta` objects reference unexported Props types -> TS4023).

## Bundle fixes
- [GENERAL] `process is not defined` at bundle load -> next/link + next/image read `process.env.__NEXT_*` and need the Next runtime -> `tsconfig.bundle.json` paths swap them for `.design-sync/shims/next-link.tsx` (plain `<a>`) and `next-image.tsx` (plain `<img>`, next/image `fill` styles; root-relative srcs resolve against https://tugrulsubekci.com because public/ isn't uploaded).
- [GENERAL] SiteHeader `root empty` (2026-11-09) -> SiteNav imports `next/navigation` (`usePathname`) -> `.design-sync/shims/next-navigation.ts` (usePathname is always `/`, so SiteNav stays in home/scroll-spy mode) + its path in build-types.mjs.
- [GENERAL] Don't put `@/*` in `tsconfig.bundle.json`: the converter's paths plugin resolves `@/components/atoms` to the bare directory ("Cannot read file ... Incorrect function"). esbuild's own tsconfig handling already resolves `@/` for files under src/.
- [GENERAL] `.storybook/preview.tsx` decorator can't bundle (`globals.css` -> `@import "tailwindcss"`, plus next/font) -> `cfg.provider` = `PortfolioRoot` (`.design-sync/PortfolioRoot.tsx`, shipped via `extraEntries`). It mirrors the decorator: sets `<html data-theme>` (default `light` since the Broadsheet redesign), the font variables, `text-strong` - and paints `var(--page)` itself, because the preview host page overrides body's background.
- CSS comes from the storybook build (`[CSS_FROM_STORYBOOK]`, compiled Tailwind v4 + globals.css tokens). Only utilities used somewhere in src/ exist in it (Tailwind JIT).

## Fonts
- [GENERAL] The site uses Newsreader (serif), Geist (sans) and Geist Mono via next/font (`--font-newsreader` / `--font-geist-sans` / `--font-geist-mono`, mapped in globals.css to `--font-serif` / `--font-sans` / `--font-mono`). Storybook's nextjs-vite mocks next/font with the variables but NO font files. The real latin variable woff2 files (OFL) are committed in `.design-sync/fonts/` and shipped via `cfg.extraFonts` (`fonts/fonts.css`). They were copied from the `.p.` (preloaded latin) files in `.next/static/media/` after `pnpm build`; map files to families via the `@font-face` rules in `.next/static/chunks/*.css`.
- [GENERAL] The converter ships ONLY the `@font-face` rules from `extraFonts` CSS - a `:root { --font-* }` block in fonts.css is silently dropped (all serif/mono text fell back to system fonts). The font variables are therefore set by `PortfolioRoot`: inline on its wrapper (first paint) and on `<html>` in its layout effect (portals such as TooltipContent render outside the wrapper).
- [GENERAL] Orkhon runes (2026-11-10): `font-orkhon` reads `--font-orkhon-runes` (next/font Noto Sans Old Turkic, `src/lib/fonts.ts`, old-turkic subset only). Shipped as `.design-sync/fonts/NotoSansOldTurkic-runes.woff2` (the `-s.p.` old-turkic file from `.next/static/media/`, unicode-range U+205A, U+2E30, U+10C00-10C48) + an @font-face in `fonts/fonts.css`; PortfolioRoot sets `--font-orkhon-runes`. Without it every rune component falls back to a system font.

## Card overrides
- ProjectCard: `cardMode: column` (stories wider than a grid cell). Tooltip: `cardMode: single` (portal overlay).

## Grading log
- InlineLink: match (solo #1) after the PortfolioRoot background fix.
- [GENERAL] After every sb-reference rebuild, copy `.design-sync/fonts/*.woff2` into `.design-sync/sb-reference/` and inject their @font-face rules before `</head>` of its `iframe.html` (`<style id="ds-sync-fonts">`: Newsreader 200-800, Geist 100-900, Geist Mono 100-900, Noto Sans Old Turkic 400 with its unicode-range, `src:url("./<File>-latin.woff2")`) so the oracle compares with the real fonts on both sides.
- [GENERAL] Reference artifact: in Storybook, portaled content (TooltipContent) renders OUTSIDE the decorator div that carries the font variables, so the reference shows the tooltip in a sans fallback. The preview (vars on `<html>`, as the site has them on `<body>`) is correct - grade the component, not the reference.
- Responsive organisms need explicit capture viewports (`cfg.overrides.<Name>.viewport`): SiteHeader -> 1280x200; ProjectsArchiveList is `md:hidden` -> 390x3400 (the preview capture caps at 2000px tall - its tail rows are ProjectArchiveCard, graded on its own). The default 900x700 capture lands between the two breakpoints, so both showed `sb-error: no storybook root content`.
- Tall organisms (AboutSection 900x1050, ExperienceSection, ProjectsArchiveTable, ProjectsSection 900x2000) get taller viewports so the preview side isn't clipped (storybook side captures the full element). When a section grows, compare the raw `__sb.png` height and bump the viewport past it.
- [GENERAL] Windows: never leave the shell cwd inside ds-bundle/ - the next package-build can't rm it (EPERM), leaves it half-deleted, and then refuses with [OUT_UNSAFE]. Fix: `rm -rf ds-bundle` from the repo root and rebuild.
- All 25 components graded match on the first sync (2026-11-06). No owned previews were needed.
- Re-sync #3 (2026-11-09, Broadsheet redesign): 32 components; removed Sidebar, MobileHeader, SectionNav, Spotlight; added Kicker, PageTitle, SiteHeader, SiteFooter. 29 match, 3 close: ProjectCard `With Thumbnail` + ProjectsSection `With Images` (rapidRender.webp / booking.webp 404 on the live site until PR #11 deploys - re-verify then), SiteHeader `Archive Page` (shim pathname is always `/`, so ABOUT is active instead of ARCHIVE - accepted).
- Re-sync #4 (2026-11-09, after PR #11 merge): 33 components; added Avatar (shadcn, `size="portrait"`). All graded match except SiteHeader `Archive Page` (close, as before). ProjectCard/ProjectsSection thumbnails now load from the live site -> match.
- [GENERAL] Avatar (Radix `<img>`, not next/image) gets no shim URL rewrite: a root-relative `src` like `/portrait.webp` 404s in previews and the Portrait story showed the fallback. The story uses `${SITE_URL}${profile.portrait}`; any new story with a raw `<img>` / AvatarImage needs an absolute URL too.
- Card overrides added: ProfileIntro, ProjectsSection, SiteHeader -> `cardMode: column` (`[GRID_OVERFLOW] wide`).
- Re-sync #5 (2026-11-10, Orkhon writer + tughra maker + mobile drawer): 55 components; added CopyButton, Input, Label, MobileNav, OrkhonAlphabet, OrkhonScriptNotes, Prose, RuneOutput, RuneSkeleton, Sheet, Slider, SourcedFigure, SourceList, Switch, Textarea, Toggle, ToggleGroup, TughraAnatomy, TughraFigure, TughraInspiration, TughraMaker, TughraSeal. All match except SiteHeader `Archive Page` close (as before). SourcedFigure, TughraInspiration, OrkhonScriptNotes were `close` until PR #15 deployed the images; re-verified after the deploy: match. SiteFooter was carried forward but audited by spot-check after the seal-link change: match.
- [GENERAL] Portaled overlays (MobileNav `Open`, Sheet stories): the storybook reference crops the capture to the story root's box (the trigger), so the drawer is cut off on the reference side. Grade the preview on its own (it matches the live site). Both use `cardMode: single`; MobileNav captures at 390x844. Sheet stories render with `<Sheet defaultOpen>` so cards show the panel, not just the trigger.
- Slider: the reference crop also cuts the thumb (it overflows the track box). Not a preview bug.
- Tall organisms added viewports: TughraMaker 900x1300, OrkhonAlphabet 900x1400, RuneSkeleton 900x1050, Prose 900x800, TughraInspiration + OrkhonScriptNotes 900x2000 (preview capture cap; their tails are Table/OrkhonAlphabet/SourceList, graded on their own).
- [GENERAL] Windows EPERM hit again (2026-11-10) after a Bash `cd` into `ds-bundle/_screenshots/compare/raw` - the shell cwd persists between calls. Always use absolute paths or `cd` back to the repo root in the same command.

## Known validate warnings (triaged - not regressions)
- `[RENDER_THIN]` ProjectsArchiveList (`md:hidden`): the validator's render check runs at 1200px wide, where it is hidden by design. Compare grades it at 390px (match).
- `[RENDER_THIN] variants render identically` ProfileIntro (Default vs Mobile) and SiteHeader (Home / Archive Page / Mobile): those stories differ only by Storybook viewport/navigation parameters, which previews can't apply. Expected.
- `[ASSETS_BLOCKED] tugrulsubekci.com` also fires when a project image exists locally but isn't deployed yet - curl the URLs before assuming a network sandbox.

## Re-sync risks
- `.design-sync/fonts/*.woff2` are copies of next/font's downloads - if layout.tsx changes fonts (or weights/subsets), replace them, `fonts/fonts.css`, and `fontVars` in PortfolioRoot.
- `PortfolioRoot.tsx` mirrors `.storybook/preview.tsx` + `src/app/layout.tsx` + body rules in globals.css. If the decorator/theme setup changes (new theme, new font var, different text class), update PortfolioRoot - it is the provider every preview and design uses.
- Shims (`shims/next-link.tsx`, `shims/next-image.tsx`, `shims/next-navigation.ts`) stand in for next/link, next/image and next/navigation. New next/* imports in components (e.g. next/navigation, next/font in a component) will break the bundle (`process is not defined`) - add a shim + `tsconfig.bundle.json` path in build-types.mjs.
- `public/portrait.webp` is loaded by the Avatar Portrait preview from the live site; renaming it breaks that card.
- SourcedFigure / TughraInspiration / OrkhonScriptNotes load `public/tughra/*` and `public/orkhon/*` from the live site (next-image shim). Renames there break those cards.
- `next-navigation.ts` shim: MobileNav uses `useRouter().push` for same-page section links; the shim's `push` is `location.assign`.
- Project thumbnails load from https://tugrulsubekci.com/projects/* (next-image shim). Renaming/removing files in public/projects breaks them in Claude Design even though Storybook (staticDirs) still shows them.
- The sb-reference font injection must be redone after every reference rebuild (see Grading log).
- Story caps: all components have <=3 stories, so nothing is capped. ProjectsArchiveList was compared for its first ~2000px only (capture height cap).
- CSS is the storybook build's compiled Tailwind - utilities used nowhere in src/ don't exist. conventions.md enumerates the verified set; re-validate it if components change their classes.
- Toolchain at first sync: Next 16.1.6, React 19.2.3, Storybook 10.6.5 (nextjs-vite), Tailwind 4, Node 24.20.
- conventions.md was rewritten for the Broadsheet redesign (2026-11-09, user-approved) and validated against the build. Re-validate its class list when components change classes (`hover:text-brand-hover` is compiled; `gap-6`, `space-y-*`, `text-danger` are NOT).

## shadcn/ui (added 2026-11-06, re-sync #2)
- shadcn (radix-nova, CLI v4) lives in `src/components/ui/` with no barrel; `build-types.mjs` re-exports each non-story `ui/*.tsx` into the package entry. Stories are titled `UI/*` -> group `ui`.
- Token collision: shadcn's `--muted`/`--accent` collided with the site's. Site tokens were renamed (`muted`->`body`, `accent`->`brand`, `accent-hover`->`brand-hover`); shadcn vars are mapped onto site vars in `:root` (primary=brand, secondary/muted/accent=surface, muted-foreground=body, border/input=line-strong, ring=brand), so they follow `data-theme`. `--card` is shared (same meaning).
- `@custom-variant dark` follows `:root:not([data-theme=light])` so shadcn's `dark:` classes match the site theme (no `.dark` class).
- `PortfolioRoot` wraps a `TooltipProvider`. Tooltip: `cardMode: single` (portal overlay), story uses `defaultOpen`.
- In bundle CSS, `bg-surface`, `bg-accent` and `border-input` are NOT compiled (unused in src); conventions.md points to `bg-secondary`/`var(--surface)` instead. Re-check when the ui components change.
- [GENERAL] `cfg.storyImports.shim: ["src/components/ui/"]`: shadcn files are lowercase (`tooltip.tsx`), so the converter's "file named like an export" rule never routed `./tooltip` story imports to the shipped bundle - previews compiled a second copy, whose Tooltip context didn't see PortfolioRoot's TooltipProvider (`Tooltip must be used within TooltipProvider`, root empty). The shim makes every ui/* import use `window.Portfolio`.
- Tooltip is used inside ThemeToggle and SocialLinks (since #7); PortfolioRoot's TooltipProvider covers them. The site provides it in layout.tsx, Storybook in .storybook/preview.tsx.

## Logo (added 2026-11-11, re-sync after PR #17)
- `Logo` atom (falcon head + rune 𐱃, `src/lib/logo`) synced with `overrides.Logo.cardMode: "column"` (its stories are size/lockup rows, too wide for a grid). All 4 stories match.
- It draws with SVG masks whose ids come from `useId`, so several Logos on one card don't share a mask. If a preview ever shows a solid head with no rune cut-out, check that the ids are still unique.
- conventions.md has a `## Logo` section (don't recolour; `logo` / `logo-eye` tokens are logo-only), and the page frame now says SiteFooter shows `TughraSeal`, not a copyright. `size-7` and `fill-logo*` are compiled.

## Blog + privacy (re-sync #6, 2026-11-13, after PRs #20-#26)
- 69 components; added AnalyticsOptOut, Callout, CodeBlock, ConsentBanner, CookieSettingsButton, Dialog, FigureGallery, LogoConstruction, PolicySection, PostCard, PostList, StorageTable, TableOfContents. All match; SiteHeader `Archive Page` still close (as before).
- Owned previews `.design-sync/previews/ConsentBanner.tsx` and `AnalyticsOptOut.tsx`: their stories set state in `beforeEach` (the `consent` cookie / `analytics-opt-out` localStorage) and `play` (opening settings), which generated previews don't run. The owned files set the same state in a `useState` initialiser before the first render; ConsentBanner `Settings` clicks the bundle's own "Cookie settings" button. If those stories change, mirror them here.
- Overrides: ConsentBanner (`single`, primary `FirstVisit`), Dialog (`single`, primary `Site`), AnalyticsOptOut (`single`, primary `Counted`): overlays / portals.
- [GENERAL] A run on 2026-11-12 uploaded content but stopped before `_ds_sync.json`; the next driver run saw everything as new against the old anchor and just re-uploaded. Safe, as designed.
- Deleted the orphan `fonts/Inter-latin.woff2` (named explicitly in the plan's deletes).
- conventions.md (user-approved): dropped `px-8` `py-6` `py-10` (no longer compiled); added Button `footer-link` / `drawer-nav` / `choice`, Toggle `ink`, DialogContent / SheetContent `site`, and a blog + privacy component section.
