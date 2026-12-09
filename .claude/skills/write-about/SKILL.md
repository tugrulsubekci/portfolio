---
name: write-about
description: Write, rewrite or review the About copy on tugrulsubekci.com (the hero line, the home page About section, a short third-person bio), following the user's research on About sections. Use when the user wants to change how they introduce themselves on the site, update the About text after a job or project change, or get a short bio for an event or profile.
---

# Write the About copy for tugrulsubekci.com

`research.md` (next to this file) is the user's own research and the rulebook: structure, length, voice, what recruiters look for, mistakes, framing the career switch, SEO, examples. Read the sections each step names; don't paraphrase it from memory. This file is the workflow on top of it.

`research.md` is private: `.github/workflows/publish-public.yml` leaves it out of the public mirror. Never quote it in the site, PRs or public files.

## The one rule

**Facts come from the user and `src/data/`, never from you.** The research's template and sample drafts were written by a research tool and contain guesses. Check each with the user before using it:

- The employer name is **Sugar Technology** (not "Sugartech"); dates and role titles are in `src/data/experience.ts`, degrees in `src/data/education.ts`, projects in `src/data/projects.ts`.
- The Solitaire "guaranteed-win hint system", the email address, years of experience, languages, the year they moved to London and every number are unverified until the user confirms them.
- **No CV download.** The site is the resume (people share the link), so skip the research's "downloadable CV" advice and CTA.
- Pauzible and Uppar (a sister company with the same owner; Pauzible is the legal employer): describe them in general terms and get sign-off on anything internal (research §Caveats).
- No made-up metrics or outcomes. If a sentence needs a fact you don't have, leave `TODO(tugrul): …` and ask.

## Where the copy lives

All of it is content in `src/data/profile.ts`; components only render it.

| Research block | On the site | Notes |
|---|---|---|
| Hero line (10–20 words) | `profile.title` + `profile.bio` | Also used by the OG image (`src/app/opengraph-image.tsx`), `llms.txt` (`src/lib/llms.ts`) and the Person JSON-LD `jobTitle` (`src/lib/schema.ts`). Check the OG image still reads at thumbnail size. |
| About section | `aboutParagraphs` (rich text: strings and `{ text, href, external? }` links) | Internal links (projects, experience) have no `external`; off-site links set `external: true` only where the existing ones do. |
| Short third-person bio | Not on the site | Give it to the user in chat for events and profiles, unless they ask to add it. |

All of it also reaches the Ask agent and AI search: `profile.title`, `bio` and `aboutParagraphs` are in the agent's fact sheet (`src/lib/agent/knowledge.ts`) and in `siteDocs` (`src/lib/content/docs.ts`), which feeds `/llms-full.txt` and the agent's search index. The index re-embeds changed text in the production build, so nothing needs running by hand; after a change, ask the agent locally (with `.env.local`) a question the new copy answers.

There is no separate /about page: the home page About section does the job of both the research's "snippet" and its "About page". Before changing the length, ask the user which they want (a short 40–80 word section, or the fuller 250–450 word version on the home page). Don't add an /about page unless they ask.

## Workflow

Keep messages short. Ask with `AskUserQuestion` when there are clear options, in plain text otherwise, a few questions at a time.

### 1. Audit the current copy

Read `src/data/profile.ts`, `experience.ts` and `projects.ts`. Report briefly against research §1–§4:
- Does the first sentence say role, focus and London (the first two lines must answer "what, what level, where")?
- Is there a "currently" sentence, and is it still true (the research's "stale content" mistake)?
- Proof: named products, numbers. Buzzwords and adjectives to cut ("passionate", "motivated", "enjoy").
- Word count per paragraph and in total, counted, not estimated.
- One CTA or several?

### 2. Interview

Ask only for what is missing, following the research's block order (§1 table and "Template tailored to Tugrul"):
1. Headline: role, focus, location.
2. Now: what they own at Pauzible and Uppar, in plain English, and what can be said publicly.
3. Proof: one or two outcomes with numbers (Sugar Technology, RapidRender, side projects such as cardgameshub.io).
4. Origin: chemical engineering → MSc Computer Science → software, and what that background gives them (research §5).
5. How they work: 4–6 technologies tied to what they built, plus one working principle.
6. Human detail: one specific fact.
7. CTA: the one action they want (research §6), and what they're open to.

### 3. Draft

Write to the research's structure (inverted pyramid: present and proof before the story), voice (§3: first person, plain, specific, British spelling) and length (§2). One idea per paragraph, 2–4 sentences each. Link the products and the university the way the current paragraphs do. Offer the third-person bio (50–80 words) alongside.

Show the draft in chat with its word counts before editing files.

### 4. Edit pass

- Cut buzzwords and stacked adjectives; prefer numbers over claims.
- Skim test: the first sentence and the first words of each paragraph tell the story on their own (research §1, F-pattern).
- List every factual claim with its source (the user's answer, a file in `src/data/`, a link) so the user can check them in one go.

### 5. Apply

After the user approves:
- Edit `src/data/profile.ts` only (plus `title`/`bio` if the hero changes).
- If the role or headline changed, check it reads the same in the page title, OG image, `llms.txt` and JSON-LD (research §3 "be consistent", §6 SEO), and remind the user to match their LinkedIn headline.
- Run `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`; look at the home page in both themes and at phone width. If the home page changed visibly, re-run `pnpm pwa-screenshots`.
- Don't commit unless asked.
