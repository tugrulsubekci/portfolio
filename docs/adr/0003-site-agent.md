# ADR 0003: The Ask agent (LangGraph.js + AI SDK UI)

- **Status:** Accepted
- **Date:** December 2026

## Context

The site should answer visitors' questions about Tugrul from its own content, and do things with the site's tools, starting with "make me a tughra". Later it should take actions (for example, sending Tugrul a message) only after the visitor approves them.

Options considered:

- **A self-hosted model on an Oracle Always Free VM.** It costs nothing, but the free tier was cut to 2 OCPUs and 12 GB in 2026, idle VMs are reclaimed, and a 2B-parameter model on CPU handles tool calls poorly. Dropped in favour of hosted models.
- **Agent framework:**
  - The Vercel AI SDK on its own: the most downloaded (`ai`, 44.2M a week on npm, Dec 2026), but rarely named in job ads.
  - LangChain/LangGraph: named in about 34% and 22% of agent job postings in late-2026 analyses. `@langchain/langgraph` is downloaded 4.9M times a week on npm, and `langgraph` 13.5M on PyPI.
  - Mastra: 3.3M a week, built on the AI SDK.
- **Language:** the tools must call the site's TypeScript (the tughra engine, the Orkhon transliterator, the content in `src/data/` and the posts), which rules out a Python service for this agent.

## Decision

- **The agent loop is LangGraph.js**, built with `createAgent` from `langchain` (`src/lib/agent/agent.ts`).
  - The tools are zod-typed (`tools.ts`): `search_site` (hybrid keyword and vector search; see Retrieval below), `read_post`, `get_project`, `make_tughra` and `write_runes` change nothing. `send_message` emails Tugrul, so it waits for the visitor's approval (see Actions with approval below).
  - A fact sheet built from `src/data/` and the post list (`knowledge.ts`) goes into the system prompt, so most answers need no tool call.
  - `modelCallLimitMiddleware` caps a turn at 5 model calls.
- **The UI is the AI SDK's `useChat`** (`AskPanel`).
  - `@ai-sdk/langchain` turns the graph's stream (`values` + `messages` modes) into the AI SDK's UI message stream.
  - Tool results arrive as `dynamic-tool` parts and render as site components: a `TughraFigure` drawn on the client from the returned settings, plus runes and status lines.
  - Replies render through a small Markdown parser (`markdown.ts`) into React, never as HTML. Links go to site paths or https only.
- **Models** come from the environment (`model.ts`):
  - `AGENT_MODEL`, a comma-separated list of models through Vercel AI Gateway (`AI_GATEWAY_API_KEY` or the OIDC token), via `ChatOpenAI` on the gateway's OpenAI-compatible endpoint, tried in order. Every environment uses `alibaba/qwen3.7-flash,openai/gpt-5-mini,google/gemini-2.5-flash-lite`: the free tier allows 5 requests a minute per model, so a busy visitor moves down the list. GPT-5 mini runs with `reasoning_effort: minimal`, since with reasoning on it spent the 700-token cap thinking and answered nothing. Gemini 2.5 Flash Lite is last because it sometimes returns an empty reply after a tool result; `emptyReplyGuard` treats an empty reply as a failed call, so the next model answers or the chat shows Retry;
  - `AGENT_FALLBACK_MODEL`, a comma-separated list of OpenRouter models (`OPENROUTER_API_KEY`), tried after the gateway ones via `modelFallbackMiddleware`. Production uses `google/gemma-4-31b-it:free,nvidia/nemotron-3.5-lightning:free`. OpenRouter's free models allow 50 requests a day per key (failed ones count), and reasoning is turned off (`reasoning.effort: 'none'`): with it on, Nemotron spent the 700-token cap thinking and returned empty answers (9/16 in the eval; 15/16 without reasoning).
  - Without either, the route answers 503 and the panel shows an error.
- **Guards** in `/api/agent` (`handle.ts`, sharing `src/lib/http.ts` with `/api/vitals`), checked in this order:
  1. same origin;
  2. bot user agents;
  3. 64 KB body;
  4. zod request schema: at most 20 messages, visitor messages text only and at most 1,500 characters;
  5. 10 requests a minute per hashed IP, in the existing `rate_limits` table, production only;
  6. Cloudflare Turnstile (`turnstile.ts`): every message carries a single-use token (`x-turnstile-token`) that siteverify must accept, or the route answers 401 before any model runs. It fails closed (no token, an error or a 3-second timeout is a no), because the check is what keeps scripts from spending the free credits. The widget (`useTurnstile`) loads only when the chat opens, stays invisible unless Cloudflare wants a click, and keeps the next token ready so a message rarely waits. Production has the real keys, previews Cloudflare's always-pass test keys, and local runs, CI and Lighthouse none, which turns the check off.

  Replies also stop after a 30-second timeout and at most 700 output tokens. A daily budget on AI Gateway caps the spend.
- **Loading:** `AskLauncher` is the only part on every page. It shows once the cookie banner is answered and loads the panel with `next/dynamic` on the first click, so the chat's JavaScript (about 350 KB uncompressed) never counts towards a page's Lighthouse score.
- **Privacy:** conversations live in the tab's memory only. Nothing is stored or logged, and `/privacy` says where messages go.

### Retrieval (RAG)

`search_site` started as keyword search (BM25), which misses a question asked in other words ("did an AI tool ever give him wrong advice?"). It is now hybrid, with every part free and in-house:

- **Documents:** `siteDocs` (`src/lib/content/docs.ts`) turns `src/data/` and the posts into one document per post, project, job and degree, plus the About text, each with its URL. The keyword index, the embeddings and `/llms-full.txt` all read these, so they can't drift from the pages.
- **Chunks** (`src/lib/rag/chunk.ts`): posts split at their `##` headings, then into pieces of about 800 characters with 100 of overlap. Each chunk starts with its document's title and section.
- **Embeddings** (`embed.ts`): `bge-small-en-v1.5` (384 dimensions, 34 MB quantized) runs in the function through transformers.js and ONNX Runtime. There is no API, key or rate limit, and visitors' questions go to no one else. A warm query embeds in about 5 ms.
  - `scripts/fetch-model.mjs` downloads the model before the build, and `next.config.ts` ships it with the linux-x64 runtime only. The function is about 94 MB.
- **Store:** pgvector on the existing Neon database (`db/migrations/0002_rag.sql`), with `rag_documents` and `rag_chunks` and an HNSW cosine index.
- **Sync** (`sync.ts`, `scripts/rag-sync.ts`) runs in the production build only, because every environment shares the database.
  - A document whose hash (text + chunker version) and model are unchanged is skipped. A changed one is re-embedded, then its chunks are replaced in one atomic statement. A removed one is deleted.
  - A new model or `CHUNKER_VERSION` re-embeds everything.
  - A failed sync doesn't fail the deploy: the old index stays.
- **Query** (`hybrid.ts`): BM25 and the 20 nearest chunks (one per document, cosine distance ≤ 0.35) are merged with Reciprocal Rank Fusion. A match found by meaning shows its best chunk as the excerpt.
  - Keywords still catch exact names ("Pauzible", "Next.js").
  - Without a database, or if embedding fails or takes over 2 s, search is keyword only.
- **Limits:** previews and local runs read the production index (`main`'s content), and keyword search covers what a branch adds. A real match led at 0.23–0.33 while unrelated questions sat in a flat band from 0.34, so the cutoff is 0.35; "Unity projects" still matches the game projects at 0.34, and the prompt's "say you don't know" rule still matters. In the eval (Qwen, 19 prompts), hybrid search matched keyword search on the paraphrase questions: most answers come from the fact sheet, and the gain grows with the content.

### Actions with approval

`send_message` sends Tugrul a message from the visitor. Nothing goes until the visitor has seen it and chosen Send.

- **Pause:** `humanInTheLoopMiddleware` (batched mode, `approve` or `reject`) interrupts the turn after the model calls `send_message`. The adapter streams the interrupt as a `tool-approval-request`, and `AskMessage` shows the message as Tugrul would get it, with Send and Don't send.
- **Threads:** every turn is a new LangGraph thread named by a random id, which the route sends as the reply's message id (the stream's `start` chunk). The chat still sends the whole history, so a turn that doesn't pause needs nothing kept.
- **Checkpointer** (`ApprovalStore`, `approvals.ts`): a `MemorySaver` that writes only a paused turn to the database, as one row of `agent_approvals` (`db/migrations/0003_agent_approvals.sql`) holding its latest checkpoint. `@langchain/langgraph-checkpoint-postgres` was the first idea, but it writes every step of every turn (about 20 round trips to Neon) and would store every conversation; this keeps only the few that wait for an answer. Previews use the table too, since the answer may reach another function instance.
- **Resume:** `useChat`'s `sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses` sends the reply back with the visitor's answer. The route takes the row (`DELETE … RETURNING`, so a replayed or doubled answer finds nothing and gets 409), matches each answer to its tool call by id, and continues with `new Command({ resume: { decisions } })`. It drops the adapter's re-announced tool call, which would reset the chat's part and lose the answer.
- **Limits:** a visitor (hashed IP) can send 3 messages a UTC day, counted in `rate_limits` on Send (production only); over it, Send turns into a rejection that tells the agent to point at the contact links. Messages are at most 1,000 characters. Unanswered rows are deleted after an hour by the daily job.
- **Delivery:** Cloudflare Email Service's REST API (`message.ts`), from `ask@tugrulsubekci.com` to Tugrul's verified address, with Reply-To set to the visitor's address, which is required: the approval pause only asks about a message with a valid address, so the model has to get one first. Sending to a verified address is free on Workers Free, which SES no longer is: its free tier ended for new accounts in July 2026. The token (`CLOUDFLARE_EMAIL_TOKEN`) has only Email Sending Write; with `CLOUDFLARE_ACCOUNT_ID` and `ASK_MESSAGE_TO` it is set for production and previews. Without them (local runs, CI) there is no `send_message` tool and no checkpointer.

## Consequences

- **CSP:** zod (inside the AI SDK) probes `new Function` the first time a schema parses, which the CSP blocks and reports. `src/lib/agent/zodJitless.ts` turns that off and must stay `AskPanel`'s first import.
- **Posts at runtime:** the route reads the posts from disk, so `next.config.ts` adds them to the function with `outputFileTracingIncludes`, along with the embedding model and the ONNX runtime's binary (loaded by platform at runtime, so tracing misses it).
- **Schema first:** a migration that changes the `rag_` or `agent_approvals` tables must be applied (`pnpm db:migrate`) before the code that uses it is merged, as with vitals.
- **Trust:** the client sends the whole history, so a visitor can forge earlier replies. That only misleads their own session. The system prompt treats tool results as content, not instructions.
- **Tests:** they run the real graph against a scripted model (`testModel.ts`) and the Ask panel against a stubbed stream, so CI never calls a model.

- **Trust in approvals:** the message that goes out comes from the saved checkpoint, never from the request, so a forged history can't change what is sent; the visitor can only answer Send or Don't send for their own paused turn.

## Update (2026-12)

- **Privacy: superseded.** "Conversations live in the tab's memory only" is no longer true. Production keeps every turn for a year, with reply addresses removed, so the owner can see what the agent gets wrong (ADR 0004). The chat says so under the question field, and /privacy lists it.
- **Email settings** (`CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_EMAIL_TOKEN`, `ASK_MESSAGE_TO`) are set in every Vercel environment, development included, so `vercel env pull` brings them. CI still has none.
- **More files are traced into the function:** besides the posts, the model and the ONNX binary, `next.config.ts` ships onnxruntime-common's CommonJS build and sharp's linux-x64 libvips (all loaded by path at runtime), and excludes every other platform's binaries.
- **Public totals:** /stats shows how the agent is doing (chats, answered share, tools used, fallbacks) from the saved transcripts (`loadAskStats` in `src/lib/agent/stats.ts`).
- **Opening the chat from a page:** `openAsk()` (`src/lib/agent/openAsk.ts`) opens it as the Ask button would, without loading the chat code first; the 404 page's `AskPrompt` uses it.
