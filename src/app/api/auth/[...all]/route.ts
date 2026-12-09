import { getAdminAuth } from '@/lib/admin/auth';

/**
 * Better Auth's endpoints (sign-in with GitHub or a passkey, sign-out, passkeys), for /admin only
 * (docs/adr/0004-ask-admin.md). Where sign-in is off (previews, CI) every path is a 404.
 */
function handler(request: Request) {
  const auth = getAdminAuth();
  return auth ? auth.handler(request) : new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
}

export { handler as GET, handler as POST };
