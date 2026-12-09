---
name: write-post
description: Plan, draft, edit and prepare a post for the tugrulsubekci.com blog, following the SEO/GEO playbook. Use when the user wants to write, outline, review or distribute a blog post, TIL or case study for the site.
---

# Write a post for tugrulsubekci.com

`playbook.md` (next to this file) is the user's own research and the rulebook for every post: topic choice, structure, SEO/GEO, style, distribution. Read the parts each step names; don't paraphrase it from memory. This file is the workflow on top of it.

`playbook.md` is private: `.github/workflows/publish-public.yml` leaves it out of the public mirror. Never quote it in posts, PRs or public files.

## The one rule

**The substance comes from the user, never from you.** The playbook's main point (Google's "non-commodity" guidance, the GEO study) is that a post wins on first-hand facts no one else could write: real numbers, decisions, failures, constraints. Google treats AI-generated substance at scale as spam. So:

- Ask for facts; don't invent them. No made-up metrics, timelines, quotes, error messages or outcomes. If a section needs a number you don't have, leave a `TODO(tugrul): …` marker and ask.
- Facts about the user come from `src/data/` (profile, experience, projects). The playbook's examples of employers, projects and background were guesses by the research tool: check any of them with the user before using it.
- Respect confidentiality (playbook §5): no client-identifying or proprietary details from any employer without the user's sign-off. Prefer patterns and numbers over code.
- You draft *from the user's answers* and edit. Write in their voice: first person, plain English, honest about trade-offs; "I" for their work, "we" for team work.

## Workflow

Run the steps in order. Keep messages short (the user prefers concise replies). Ask questions with `AskUserQuestion` when there are clear options, in plain text otherwise, a few at a time.

### 1. Frame

Decide with the user (playbook §1):
- **Post type**: case study, postmortem, build log, deep tutorial, TIL, opinion/decision essay, career post.
- **Audience**: engineers, recruiters/hiring managers, clients. One primary.
- **The non-commodity angle**: one sentence on what only they can say. If there isn't one, say so and suggest a sharper angle, or a TIL.
- **Target length** from the type (§2: TIL 200–600 words, standard 1,000–2,000, flagship 2,000–3,500).

### 2. Interview

Get the raw material before writing anything. Cover what the template needs:
- The problem and its stakes: constraints (scale, team, deadline, budget, regulation).
- What they tried first and why it failed: real errors, dead ends.
- What they did, step by step, and why: the decisions and the alternatives they turned down.
- Results: **at least three concrete numbers** (before/after, sizes, times, costs, counts).
- Trade-offs and what they'd do differently.
- Sources: docs, papers, RFCs, people to quote (with permission).
- Questions readers would actually search (for headings and an optional FAQ).
- Assets: code, diagrams, screenshots, interactive figures.

Write the answers into `drafts/<slug>/notes.md` (gitignored) as you go, so a long session survives compaction.

### 3. Outline

Fill the playbook's **Reusable Blog Post Template** as an outline: H1, every H2/H3 as a descriptive statement or searchable question, one line per section on what it says and which facts or numbers back it, where each figure goes. Propose the slug (short, lowercase, hyphenated, no date; permanent once published). Get the user's OK before drafting.

### 4. Draft

Write the post to the template:
- **BLUF**: the result or answer in the first 150 words, then the stakes, then what the reader gets.
- TL;DR box if over ~1,200 words; TOC if 4 or more H2s.
- Each H2 opens with a 1–2 sentence direct answer, then the detail. Define a term the first time it appears.
- Paragraphs of 2–4 sentences, active voice, tables for comparisons.
- Code: minimal, runnable, language-tagged, explained before and after; never in images.
- 3–5 internal links (projects, other posts, home page) in the text itself; the "Keep reading" block at the end doesn't count towards them. Cite primary sources inline with descriptive link text.
- One CTA at the end, matched to the audience.

Cut AI-sounding prose as you go (§5): filler openers, "delve", "leverage", stacked adjectives, empty triplets, a conclusion that repeats the intro. No long em-dash runs.

### 5. Edit

Do the playbook's editing pass in its order: structure → accuracy → clarity (cut 15–20%) → skim test (headings + TL;DR tell the story) → mobile read. Then list every factual claim and number with its source (the user's answer, a link, the code) so the user can check them in one go. Run every code sample.

### 6. Metadata

Prepare the frontmatter (playbook §3 and the template):
- `title` (H1), `seoTitle` 50–60 characters with the key phrase first and ` | Tugrul Subekci` last.
- `description` 140–160 characters with the payoff in the first 120.
- `slug`, `date`, `updated` (bump only for substantive changes), `tags`, `toc`.
- "Keep reading": every post ends with three related posts, picked at build time by one score: 0.5 per shared tag plus how alike the texts are (TF-IDF, `src/lib/blog/related.ts`). Tags drive it, so reuse existing tags where they fit rather than inventing near-duplicates. Check the picks for the new post and for the posts it would now appear under. Pin them only when the automatic choice is wrong or a post is a direct sequel or prequel: optional `related: [slug, …]` (up to three, shown first in that order). This is the playbook's "2 to 3 related posts at the end, by tag": it is done by the site, not by hand-written links.
- OG image: generated per post by the site; check the title reads at thumbnail size.
- Image alt text for every figure.

Count the characters; don't estimate them.

### 7. Pre-publish checklist

Go through every box of the playbook's **Pre-Publish Checklist** and report it as done / not done / not applicable, with a reason for each not done. Site-level items (schema, canonical, RSS, sitemap, Core Web Vitals) are the blog's job: check them on the built page (`pnpm build`, then `pnpm lighthouse`), not just in the source.

### 8. Distribution kit

No social posts: the user doesn't share posts on LinkedIn, X or Bluesky, so skip the playbook's social-media steps and checklist boxes (report them as not applicable). Prepare:
- **Cross-posts** (dev.to, Hashnode, Medium), drafted right away and published once the original is indexed, each with its canonical-URL step (playbook §7 has the gotchas). Build each from the post: absolute image and link URLs, `<FigureGallery>` as images, interactive figures as a link back to the post, no `<Toc />` (`drafts/<slug>/devto.md` is the model).

### 9. Cross-post (dev.to and Hashnode)

The user wants these published for them, with Chrome (claude-in-chrome). The user's own work identity stays off their personal social feeds; these developer sites are the low-profile channel.
- **Sign-in is the user's job.** If a site shows a login or bot check, stop and ask them to sign in; never create accounts, enter passwords or solve checks.
- **Paste, then verify before publishing.** dev.to: new post, markdown editor, front matter with `canonical_url` and `published: false`, preview. Hashnode: new draft, set "Are you republishing?" to the post URL *before* publishing (the canonical is lost otherwise), tags, cover from `/opengraph-image`.
- **Order:** save both copies as unpublished drafts as soon as the post is ready (before or right after it goes live). Publish them only once Search Console shows the original indexed ("URL is on Google"), and confirm with the user before the final publish click.
- After publishing, view source on each and check `rel="canonical"` points to tugrulsubekci.com. Record the URLs in `drafts/<slug>/distribution.md`.
- Communities that fit (HN, Lobsters, a subreddit), with their self-promotion rules. Blog posts can't go on Show HN.
- 30- and 90-day review reminders (playbook §8).

## Where posts live

- Draft in `drafts/<slug>/` (gitignored): `notes.md`, `outline.md`, `post.mdx`.
- Ship as `src/content/blog/<slug>.mdx` with `draft: true` until the user approves publishing; then set `draft: false` and `date`/`updated` to the publish day (quoted `"YYYY-MM-DD"`).
- Frontmatter: `title`, `seoTitle`, `description`, `slug`, `date`, `updated`, `tags`, `toc`, `draft`, and optionally `related` (slugs of posts to suggest first; the test fails on one that doesn't exist). `src/lib/blog/frontmatter.ts` enforces the lengths, suffix, slug and dates; `src/lib/blog/blog.test.tsx` runs it over every post and checks rendering, so `pnpm test` catches a bad post. A post with 4+ H2s must set `toc: true` and place `<Toc />` after the intro.
- In MDX: `> blockquote` renders as a callout (TL;DR box), ```` ```ts title="path" ```` gives a titled code block, `<FigureGallery caption images={[…]} />` for image rows (files in `public/blog/<slug>/`), and new interactive figures are molecules added to `postComponents.tsx` with a story.
- Preview drafts with `BLOG_DRAFTS=1 pnpm build && pnpm start`, or on the Vercel preview.

Posts follow the site's rules in `CLAUDE.md`: content lives in data/content files, not components; interactive figures are components with stories; both themes are checked.
