/** SQL for the Ask agent's paused turns (`db/migrations/0003_agent_approvals.sql`). No imports: the daily job uses it. */

/** Saves (or replaces) thread $1's paused turn: $2 the serializer's type, $3 the checkpoint, base64. */
export const SAVE_APPROVAL = `
INSERT INTO agent_approvals (thread_id, kind, state) VALUES ($1, $2, $3)
ON CONFLICT (thread_id) DO UPDATE SET kind = EXCLUDED.kind, state = EXCLUDED.state, created_at = now()`;

/**
 * Takes thread $1's paused turn if it is younger than $2 minutes, deleting it in the same statement: an answer is
 * used once, so a replayed or doubled request can't send the message twice.
 */
export const TAKE_APPROVAL = `
DELETE FROM agent_approvals WHERE thread_id = $1 AND created_at > now() - make_interval(mins => $2)
RETURNING kind, state`;

/** Deletes paused turns nobody answered within $1 minutes; returns how many. */
export const PRUNE_APPROVALS = `
WITH deleted AS (DELETE FROM agent_approvals WHERE created_at < now() - make_interval(mins => $1) RETURNING 1)
SELECT count(*)::int AS count FROM deleted`;
