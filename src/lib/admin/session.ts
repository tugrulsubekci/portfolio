import 'server-only';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { getDb } from '@/lib/vitals/neon';
import { adminEnv, getAdminAuth, MAX_SESSION_AGE_MS } from './auth';
import { OWNER_ACCOUNT } from './sql';

export interface AdminSession {
  userId: string;
  name: string;
  sessionId: string;
  /** When this session signed in. */
  signedInAt: Date;
}

/**
 * The data access layer's gate: the signed-in owner, or `null`. Every admin page, Server Action and route handler
 * calls it (or `requireAdmin`) before it reads or changes anything; nothing else (a layout, the URL) is trusted.
 *
 * It reads the session from the database (no cookie cache), refuses one older than 12 hours however recently it was
 * used, and checks again that its user holds the owner's GitHub account. `cache` runs it once per page render; a
 * Server Action or route handler runs it afresh.
 */
export const getAdmin = cache(async (): Promise<AdminSession | null> => {
  const auth = getAdminAuth();
  const env = adminEnv();
  const db = getDb();
  if (!auth || !env || !db) return null;
  const found = await auth.api.getSession({ headers: await headers() });
  if (!found) return null;
  const { session, user } = found;
  if (Date.now() - new Date(session.createdAt).getTime() > MAX_SESSION_AGE_MS) return null;
  if ((await db.query(OWNER_ACCOUNT, [user.id, env.ownerGithubId])).length !== 1) return null;
  return { userId: user.id, name: user.name, sessionId: session.id, signedInAt: new Date(session.createdAt) };
});

/** For admin pages: the owner, or a 404, so the dashboard looks like it isn't there to anyone else. */
export async function verifyAdmin(): Promise<AdminSession> {
  return (await getAdmin()) ?? notFound();
}

/** For Server Actions and route handlers: the owner, or an error (actions are public endpoints anyone can call). */
export async function requireAdmin(): Promise<AdminSession> {
  const admin = await getAdmin();
  if (!admin) throw new Error('Not signed in');
  return admin;
}
