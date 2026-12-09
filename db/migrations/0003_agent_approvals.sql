-- The Ask agent's paused turns: a message the agent wants to send Tugrul, waiting for the visitor's Send or Don't
-- send. One row per turn, holding LangGraph's checkpoint (the conversation so far), so the turn can resume on any
-- function instance. A row is deleted when the visitor answers, or by the daily job an hour after it was made.
CREATE TABLE agent_approvals (
  thread_id text PRIMARY KEY,
  kind text NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
