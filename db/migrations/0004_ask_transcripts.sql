-- Ask chats, kept for a year so Tugrul can read what visitors asked and how the agent answered (design in
-- docs/adr/0004-ask-admin.md). Production only writes them; the daily job deletes a chat a year after its last
-- message, and with it its messages and runs. No IP address or other visitor id is stored.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- One per conversation: the chat id `useChat` makes when the Ask panel opens (shown to the visitor, so they can ask
-- for their chat to be deleted).
CREATE TABLE ask_threads (
  id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_message_at timestamptz NOT NULL DEFAULT now(),
  -- Questions the visitor asked.
  turns integer NOT NULL DEFAULT 0,
  -- Two-letter country from Vercel's geolocation, if known.
  country text,
  -- Whether the visitor chose Send on a message to Tugrul.
  sent_message boolean NOT NULL DEFAULT false
);
CREATE INDEX ask_threads_recent ON ask_threads (last_message_at DESC, id DESC);

-- The conversation in the AI SDK's UI message format, so the dashboard renders it with the Ask panel's own components.
-- Reply addresses are removed from `send_message` calls and long tool output is cut before it is stored.
CREATE TABLE ask_messages (
  thread_id text NOT NULL REFERENCES ask_threads (id) ON DELETE CASCADE,
  id text NOT NULL,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  parts jsonb NOT NULL,
  -- The message's text, for search.
  text_content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (thread_id, id)
);
CREATE INDEX ask_messages_order ON ask_messages (thread_id, created_at);
CREATE INDEX ask_messages_search ON ask_messages USING gin (text_content gin_trgm_ops);

-- One per reply (a reply paused for Send or Don't send has two): which models were tried and which answered, the
-- tools it used, how long it took, and how it ended.
CREATE TABLE ask_runs (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  thread_id text NOT NULL REFERENCES ask_threads (id) ON DELETE CASCADE,
  message_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  -- done | paused | error | cancelled | failed
  outcome text NOT NULL,
  -- The model whose answer the visitor got; null if none did.
  answered_by text,
  -- Every model call: [{ model, ms, firstTokenMs, inputTokens, outputTokens, error }].
  models jsonb NOT NULL DEFAULT '[]',
  tools text[] NOT NULL DEFAULT '{}',
  -- sent | declined | over-limit, when the visitor answered a message to Tugrul.
  approval text,
  total_ms integer NOT NULL,
  first_word_ms integer,
  error text
);
CREATE INDEX ask_runs_thread ON ask_runs (thread_id, created_at);
CREATE INDEX ask_runs_recent ON ask_runs (created_at);
