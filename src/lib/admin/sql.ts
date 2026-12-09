/** SQL for the admin sign-in's housekeeping (`db/migrations/0005_admin_auth.sql`). No imports: the daily job uses it. */

/**
 * Deletes what sign-in no longer needs: expired sessions and verifications, rate-limit counts older than a day, and
 * audit entries older than a year. Returns how many rows went.
 */
export const PRUNE_AUTH = `
WITH sessions AS (DELETE FROM auth_session WHERE "expiresAt" < now() RETURNING 1),
verifications AS (DELETE FROM auth_verification WHERE "expiresAt" < now() RETURNING 1),
limits AS (
  DELETE FROM auth_rate_limit WHERE "lastRequest" < (extract(epoch FROM now() - interval '1 day') * 1000)::bigint RETURNING 1
),
audit AS (DELETE FROM admin_audit WHERE at < now() - interval '1 year' RETURNING 1)
SELECT ((SELECT count(*) FROM sessions) + (SELECT count(*) FROM verifications) + (SELECT count(*) FROM limits)
  + (SELECT count(*) FROM audit))::int AS count`;

/** One row if user $1 holds the owner's GitHub account ($2, GitHub's numeric user id). */
export const OWNER_ACCOUNT = `
SELECT 1 FROM auth_account WHERE "userId" = $1 AND "providerId" = 'github' AND "accountId" = $2`;

/** Records a sign-in event: $1 what happened, $2 the user (if known), $3 detail (browser, or why it was refused). */
export const RECORD_AUDIT = `INSERT INTO admin_audit (event, user_id, detail) VALUES ($1, $2, $3)`;
