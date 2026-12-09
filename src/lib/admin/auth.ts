import 'server-only';
import { passkey } from '@better-auth/passkey';
import { Pool } from '@neondatabase/serverless';
import { betterAuth } from 'better-auth';
import { APIError } from 'better-auth/api';
import { nextCookies } from 'better-auth/next-js';
import { cloudflareEmailOptions, createCloudflareSender } from '@/lib/agent/message';
import { SITE_URL } from '@/lib/site';
import { getDb } from '@/lib/vitals/neon';
import { NOT_THE_OWNER } from './signInErrors';
import { OWNER_ACCOUNT, RECORD_AUDIT } from './sql';

/** How long a session lasts without use: each request within it extends it. */
export const IDLE_TIMEOUT_SECONDS = 60 * 60;
/** How long a session lasts at most, however much it is used (checked by `getAdmin`). */
export const MAX_SESSION_AGE_MS = 12 * 60 * 60 * 1000;
/** How recent a sign-in must be to add or remove a passkey or sign out everywhere. */
export const FRESH_SESSION_SECONDS = 10 * 60;

/** What /admin sign-in needs; all of it, or sign-in is off. */
export interface AdminEnv {
  databaseUrl: string;
  secret: string;
  githubClientId: string;
  githubClientSecret: string;
  /** The owner's GitHub user id: a number that never changes, unlike a username or email address. */
  ownerGithubId: string;
  /** Where the site runs: the production domain, or localhost in development. */
  baseUrl: string;
}

/**
 * Sign-in is on in production and local development when every variable is set. Previews never have it: they share
 * the production database, so a preview's sign-in would open the real dashboard on a URL anyone with a link can reach.
 */
export function adminEnv(env: Record<string, string | undefined> = process.env): AdminEnv | null {
  if (env.VERCEL_ENV === 'preview') return null;
  const { DATABASE_URL, BETTER_AUTH_SECRET, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, ADMIN_GITHUB_ID } = env;
  if (!DATABASE_URL || !BETTER_AUTH_SECRET || !GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET || !ADMIN_GITHUB_ID) return null;
  if (!/^\d+$/.test(ADMIN_GITHUB_ID) || BETTER_AUTH_SECRET.length < 32) return null;
  return {
    databaseUrl: DATABASE_URL,
    secret: BETTER_AUTH_SECRET,
    githubClientId: GITHUB_CLIENT_ID,
    githubClientSecret: GITHUB_CLIENT_SECRET,
    ownerGithubId: ADMIN_GITHUB_ID,
    baseUrl: env.VERCEL_ENV === 'production' ? SITE_URL : (env.BETTER_AUTH_URL ?? 'http://localhost:3737'),
  };
}

/**
 * Sends anyone but the owner back to the sign-in page. Better Auth turns any other error thrown while reading
 * GitHub's profile into a bare 500, but passes a redirect through as it is.
 */
export const refuseToSignIn = (baseUrl: string) =>
  new APIError('FOUND', undefined, new Headers({ location: `${baseUrl}/admin/sign-in?error=${NOT_THE_OWNER}` }));

/**
 * Better Auth for the one person who may read Ask chats. Three gates keep everyone else out: GitHub's profile must
 * carry the owner's user id before anything is written; a session is only created for the user who holds that
 * GitHub account (passkeys included); and `getAdmin` checks both again on every request.
 *
 * Sessions live in the database (no cookie cache, so signing out ends them at once), expire after an hour without
 * use and after 12 hours at most. Sign-in is rate-limited in the database, as serverless instances share no memory.
 */
export function createAdminAuth(env: AdminEnv) {
  const db = getDb();
  const audit = (event: string, userId: string | null, detail?: string | null) =>
    db?.query(RECORD_AUDIT, [event, userId, detail?.slice(0, 300) ?? null]).catch((error: unknown) => {
      console.warn('admin: could not record the audit entry', error);
    });
  const emailOptions = cloudflareEmailOptions();
  const send = emailOptions ? createCloudflareSender(emailOptions) : null;
  /** Emails Tugrul about every sign-in, so one he didn't make shows up in his inbox at once. */
  const alert = (session: { createdAt: Date; ipAddress?: string | null; userAgent?: string | null }) =>
    send?.({
      subject: 'New sign-in to the Ask dashboard on tugrulsubekci.com',
      text: [
        `Someone signed in to ${env.baseUrl}/admin at ${session.createdAt.toISOString()}.`,
        `Browser: ${session.userAgent ?? 'unknown'}`,
        `IP address: ${session.ipAddress ?? 'unknown'}`,
        '',
        `If it wasn't you, open ${env.baseUrl}/admin/security and sign out everywhere, then check your GitHub account.`,
      ].join('\n'),
      fromName: 'tugrulsubekci.com admin',
    }).catch((error: unknown) => console.warn('admin: could not send the sign-in alert', error));
  const isOwner = async (userId: string) =>
    (await db?.query(OWNER_ACCOUNT, [userId, env.ownerGithubId]))?.length === 1;

  return betterAuth({
    appName: 'tugrulsubekci.com admin',
    baseURL: env.baseUrl,
    basePath: '/api/auth',
    secret: env.secret,
    database: new Pool({ connectionString: env.databaseUrl }),
    trustedOrigins: [env.baseUrl],
    user: { modelName: 'auth_user' },
    session: {
      modelName: 'auth_session',
      expiresIn: IDLE_TIMEOUT_SECONDS,
      // Move the expiry on at most every 5 minutes: a write per request isn't needed for an hour's idle limit.
      updateAge: 5 * 60,
      freshAge: FRESH_SESSION_SECONDS,
      cookieCache: { enabled: false },
    },
    account: { modelName: 'auth_account', accountLinking: { enabled: false } },
    verification: { modelName: 'auth_verification' },
    socialProviders: {
      github: {
        clientId: env.githubClientId,
        clientSecret: env.githubClientSecret,
        // Only the profile and email: no access to repositories.
        scope: ['read:user', 'user:email'],
        mapProfileToUser: (profile) => {
          if (String(profile.id) !== env.ownerGithubId) {
            void audit('refused', null, `GitHub user ${profile.id}`);
            throw refuseToSignIn(env.baseUrl);
          }
          return { name: profile.name ?? profile.login };
        },
      },
    },
    plugins: [
      passkey({
        rpID: new URL(env.baseUrl).hostname,
        rpName: 'tugrulsubekci.com admin',
        origin: env.baseUrl,
        schema: { passkey: { modelName: 'auth_passkey' } },
      }),
      // Lets Server Actions set cookies (sign-out).
      nextCookies(),
    ],
    rateLimit: {
      enabled: true,
      storage: 'database',
      modelName: 'auth_rate_limit',
      window: 60,
      max: 30,
      customRules: {
        '/sign-in/*': { window: 60, max: 5 },
        '/callback/*': { window: 60, max: 5 },
        '/passkey/*': { window: 60, max: 10 },
      },
    },
    // The endpoints a one-person sign-in never needs.
    disabledPaths: ['/sign-up/email', '/sign-in/email', '/update-user', '/change-email', '/delete-user', '/link-social', '/unlink-account'],
    advanced: {
      useSecureCookies: env.baseUrl.startsWith('https://'),
      cookiePrefix: 'admin',
      defaultCookieAttributes: { sameSite: 'lax', httpOnly: true, path: '/' },
      ipAddress: { ipAddressHeaders: ['x-real-ip', 'x-forwarded-for'] },
    },
    onAPIError: { errorURL: '/admin/sign-in' },
    telemetry: { enabled: false },
    databaseHooks: {
      session: {
        create: {
          // The second gate: whichever way they signed in, only the owner's user gets a session.
          before: async (session) => {
            if (!(await isOwner(session.userId))) {
              await audit('refused', session.userId, 'not the owner');
              return false;
            }
          },
          after: async (session) => {
            await Promise.all([audit('signed-in', session.userId, session.userAgent), alert(session)]);
          },
        },
        delete: {
          after: async (session) => {
            await audit('signed-out', session.userId);
          },
        },
      },
    },
  });
}

export type AdminAuth = ReturnType<typeof createAdminAuth>;

let auth: AdminAuth | null | undefined;

/** The admin sign-in for this deployment, or `null` where it is off (previews, CI, missing variables). */
export function getAdminAuth(): AdminAuth | null {
  if (auth !== undefined) return auth;
  const env = adminEnv();
  return (auth = env ? createAdminAuth(env) : null);
}
