# ADR 0002: Security headers and a practical CSP

- **Status:** Accepted
- **Date:** November 2026

## Context

Until now the site sent no security headers except the HSTS that Vercel adds by default. The roadmap (`docs/engineering-roadmap.md` §2.1) asked for a strict Content Security Policy built from script hashes generated at build time.

A build shows why that doesn't work. Each App Router page carries about 44 inline scripts (`self.__next_f.push(...)`, the React Server Components payload) besides the site's own theme and consent scripts. Their content changes with every build, and on `/stats` and shared tughras with every regeneration. Hashes computed at build time would soon stop matching. The other route to a strict policy, a nonce per request, means rendering every page on demand instead of serving it from the CDN: slower first loads, more function time, and the Lighthouse budgets at risk.

## Decision

Send a practical CSP plus the standard headers on every response, from `src/lib/security.ts` through `next.config.ts` `headers()`:

- **CSP:** `script-src` keeps `'unsafe-inline'`, but scripts load only from this origin and Google Analytics (`*.googletagmanager.com`), and there is no `'unsafe-eval'` in production. Everything else is strict:
  - `default-src 'self'`; `object-src 'none'`; `frame-src 'none'`; `frame-ancestors 'none'`; `base-uri 'self'`; `form-action 'self'`.
  - `connect-src` allows only this origin and Google Analytics.
  - Preview builds also allow the Vercel toolbar (`vercel.live`); development builds allow `'unsafe-eval'` for React Refresh.
- **HSTS:** two years with `includeSubDomains` (www and storybook are HTTPS-only), without `preload`, which would commit future subdomains.
- **Others:** `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, a `Permissions-Policy` that disables unused features (keeping clipboard and Web Share for the tughra maker), and `Cross-Origin-Opener-Policy: same-origin`.
- **Not added:**
  - `Cross-Origin-Resource-Policy`: Claude Design loads the site's images cross-origin.
  - `upgrade-insecure-requests`: it would break `next start` over plain HTTP in Lighthouse CI, and every resource is same-origin and relative, with HSTS already in place.

## Consequences

- An injected `<script src>` from another origin, framing, plugins and form or `<base>` hijacking are blocked, but an inline injection would still run. Mozilla Observatory marks the CSP down for `'unsafe-inline'`, so the site won't reach A+ while it stays static.
- A new third-party script, image host or API must be added to `src/lib/security.ts`, or the browser will block it.
- `security.test.ts` pins the policy, and CI runs `scripts/check-headers.mjs` against `pnpm start` across page, feed, image and 404 routes. The same script works against production: `node scripts/check-headers.mjs https://tugrulsubekci.com`.
- If Next gains hash support for its inline payload scripts, revisit this: a hash-based strict policy would then fit static pages.

## Update (2026-12)

The decision (a practical CSP with `'unsafe-inline'`) stands. The policy grew with the site:

- **Cloudflare Turnstile** (the Ask chat's bot check): `script-src` and `frame-src` allow `https://challenges.cloudflare.com`, so `frame-src` is no longer `'none'`.
- **`worker-src 'self'` and `manifest-src 'self'`** are set explicitly.
- **Private paths:** `/admin/*` and `/api/auth/*` also get `X-Robots-Tag: noindex` and `Cache-Control: private, no-store` (`PRIVATE_PATHS` / `PRIVATE_HEADERS` in `src/lib/security.ts`); see ADR 0004.
- **CSP violations fail the browser tests:** every Playwright test (`e2e/fixtures.ts`) fails on a violation, so a blocked script is caught before it ships.
