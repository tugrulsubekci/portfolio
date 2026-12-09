# ADR 0004: Keeping Ask chats, and an owner-only dashboard to read them

- **Status:** Accepted
- **Date:** December 2026

## Context

Tugrul wants to read what visitors ask the Ask agent (ADR 0003) and how it answers: which questions it handles badly, how often a fallback model answers, what fails. Until now the site kept no conversations. Chats are to be kept for a year.

The repo is a public showcase, so the sign-in and the dashboard have to be done properly: one person (the owner) only, phishing-resistant, no session that outlives its use, and nothing that slows or changes the public pages.

Options considered for sign-in (research in December 2026):

- **Clerk:** its free plan leaves out passkeys, MFA and custom session lifetimes, and it loads its own scripts, which the CSP would have to allow.
- **WorkOS AuthKit:** free with passkeys, but a hosted redirect on WorkOS's domain unless you pay for a custom one. More than one person needs.
- **Vercel Deployment Protection:** protects whole domains, not a path; password protection isn't on the Hobby plan.
- **Cloudflare Access:** free for one path, but only if Cloudflare proxies the site in front of Vercel, which Vercel advises against (it weakens Vercel's firewall and bot protection, and adds a second cache).
- **Auth.js:** joined Better Auth in September 2025 and gets security fixes only; new projects are pointed to Better Auth.
- **Better Auth** (open source, part of Vercel since July 2026): runs in the app on the existing Neon database, with GitHub sign-in, a passkey plugin built on SimpleWebAuthn, database sessions and database rate limits. No third-party scripts, so no CSP change.
- **Writing it by hand** (`arctic`, SimpleWebAuthn, a sessions table): the same design with fewer dependencies, but more security-critical code to own.

## Decision

### Keeping chats (`src/lib/agent/transcripts.ts`, `db/migrations/0004_ask_transcripts.sql`)

- **Three tables:**
  - `ask_threads`: one per conversation, keyed by `useChat`'s chat id. Each New chat starts a new one.
  - `ask_messages`: the AI SDK UI messages as JSONB, so the dashboard renders them with the Ask panel's own `AskMessage`. Each message also has a plain-text copy, trigram-indexed for search.
  - `ask_runs`: one per reply. It records every model call (time, first token, tokens, why one failed), the model that answered, the tools used, Send or Don't send, the timings and how the reply ended. A reply that waited for Send has two runs.
- **How a turn is saved:** `handle.ts` rebuilds the reply from the chunks it streamed (`readUIMessageStream`), the same way the visitor's chat does. It saves the turn in one statement before the stream closes, after the visitor has every word, since the function may stop once the response ends. A failed save is logged and never reaches the visitor.
- **A reply that waited for Send:** it continues from the paused version that was kept, never from the copy the browser sends back.
- **Production only.** Every environment shares the production database, so previews, local runs and CI keep nothing, as with vitals and rate limits.
- **What is kept, and for how long:**
  - No IP address, cookie or visitor id; the country comes from Vercel's geolocation.
  - The visitor's email address is removed from `send_message` calls. The email in Tugrul's inbox is the only copy.
  - Tool output over 8,000 characters is cut.
  - The daily job deletes a chat a year after its last message, with its messages and runs.
- **Legal basis:** legitimate interests under UK GDPR (improving the answers). The Ask panel says chats are kept and links to /privacy. It shows the chat id, so a visitor can have that chat deleted (the Delete chat button on the dashboard).

### Sign-in (`src/lib/admin/`, `db/migrations/0005_admin_auth.sql`)

- **Better Auth on Neon:** its tables are prefixed `auth_`. There is GitHub sign-in (scopes `read:user user:email`, no repository access) and passkeys, added on /admin/security after the first GitHub sign-in. There are no passwords, and the endpoints one person never needs are disabled.
- **Three gates, each on the owner's fixed GitHub user id (`ADMIN_GITHUB_ID`):**
  1. GitHub's profile must carry that id before anything is written (`mapProfileToUser`).
  2. A session is only created for the user holding that GitHub account, passkey sign-ins included (`databaseHooks.session.create.before`).
  3. `getAdmin()` checks again on every request.

  A username or email address can change or be reassigned; the numeric id can't.
- **Sessions:**
  - They live in the database with Better Auth's cookie cache off, so signing out ends them at once.
  - A session ends after an hour without use, and `getAdmin()` refuses any older than 12 hours.
  - Passkeys can only be added or removed within 10 minutes of signing in.
  - The cookie is `__Secure-admin.session_token`: HttpOnly, SameSite=Lax, host-only (no Domain), Path=/. Better Auth has no `__Host-` prefix, but the effect is the same.
- **The data access layer:** `getAdmin()` / `verifyAdmin()` / `requireAdmin()` in `src/lib/admin/session.ts` are the only gate. Every admin page and Server Action calls them. The layout is not a gate, and there is no `proxy.ts`. After the 2025 middleware bypass (CVE-2025-29927), the Next.js docs say a proxy must never be the only check, and a page that checks for itself needs none.
- **Every admin page renders per request** (`dynamic = 'force-dynamic'` on the admin layout). A page built where sign-in is off would otherwise be a static 404 forever.
- **Rate limits and the audit log:** sign-in is rate-limited in the database (5 a minute), as serverless instances share no memory. Every sign-in, sign-out and refusal goes to `admin_audit`, kept a year and shown on /admin/security. Every sign-in also emails Tugrul through Cloudflare Email Service.
- **Production and local development only.** Previews never have sign-in: they share the production database, and a preview URL can be passed around. Where any variable is missing, `/admin/*` and `/api/auth/*` are 404s.

### The dashboard (`src/app/admin/`)

- **To anyone else, a plain 404.** A visitor who isn't signed in gets the site's 404, with a 404 status (the check runs before anything streams).
- **Never indexed or cached:**
  - `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private, no-store` on `/admin/*` and `/api/auth/*`, plus `noindex` metadata.
  - /admin stays out of robots.txt, which would only advertise it, and out of the sitemap, `llms.txt` and the agent's search.
- **No public extras:** `PublicOnly` keeps the cookie banner, the Ask button and every analytics script off /admin, so no admin URL ever reaches Vercel Analytics, the vitals or Google Analytics. Public pages render exactly as before.
- **The pages:**
  - Every page sits beside a dark sidebar: Overview, Chats, Security.
  - /admin: the overview over 7, 30 or 90 days (`?days=`; 30 by default): chats (against the period before), questions, median time to the first word, the answered share (fallbacks beside it), messages sent, chats per day as server-drawn SVG, the latest chats that need a look (an error, a fallback or a message sent), models and tools as bars, and the latest chats.
  - /admin/chats: every chat, newest first. The list pages on `(last_message_at, id)`, its search uses trigram ILIKE (it handles Turkish and English alike), and filters live in the URL as a plain GET form.
  - /admin/chats/[id]: the conversation as the visitor saw it, each reply with its run details, and Delete chat.
  - /admin/security: passkeys, sign out everywhere, and the sign-in log.
- **Speed:** admin code is kept out of the component barrels and the public bundles. The queries for a page run in parallel, and the page renders on the server with almost no client JavaScript (sign-in, sign-out, passkeys and the delete dialog).

## Consequences

- **The setup needs:**
  - A GitHub OAuth app per environment (production at `https://tugrulsubekci.com/api/auth/callback/github`; local development needs its own with `http://localhost:3737/...`).
  - `BETTER_AUTH_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` and `ADMIN_GITHUB_ID` set in Vercel for production (and in `.env.local` to sign in locally).
  - `pnpm db:migrate` run before merging.
- **The owner's GitHub account becomes the dashboard's security** until a passkey is added, so it needs its own passkey or 2FA.
- **Saving a turn adds one round trip to Neon** at the end of each reply, after the visitor has the whole answer.
- **Better Auth stores the session token in the database as is** (the cookie carries it signed). Anyone who could read the database could use a live session for up to an hour. Reading the database already exposes the chats, so this adds little.
- **Tests:**
  - `transcripts.test.ts`, `approvals.test.ts` (a paused turn's transcript), `queries.test.ts` and `rollup.test.ts` run the SQL on PGlite with `pg_trgm`.
  - `e2e/admin.spec.ts` checks that every admin path is a noindex, no-store 404 without sign-in, with none of the public extras.

## Update (2026-12)

- **Local sign-in** uses `.env.development.local`, which overrides `.env.local` under `pnpm dev`, with the local GitHub OAuth app's id and secret. `BETTER_AUTH_URL` defaults to `http://localhost:3737`. Sign-in also stays off unless `ADMIN_GITHUB_ID` is numeric and `BETTER_AUTH_SECRET` has at least 32 characters (`adminEnv` in `auth.ts`).
- **Rate limits:** 5 a minute on sign-in and on the OAuth callback, 10 a minute on passkey endpoints, and 30 a minute overall, stored in `auth_rate_limit`.
- **The dashboard was redesigned as a control room:**
  - A sidebar (Overview, Chats, Security) that stays dark in either theme.
  - /admin is now an overview over 7, 30 or 90 days, with the change from the previous period and a "Needs a look" panel.
  - The chat list moved to /admin/chats. Its filters are all, needs a look (`attention`: a message sent, a fallback or a failed reply), sent, fallback and errors.
- **More tests:** `signInErrors.test.ts` (the refused-account redirect) and `PublicOnly.test.tsx` (no public extras on admin paths).
