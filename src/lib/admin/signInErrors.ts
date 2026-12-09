/** The `error` code /admin/sign-in gets when a GitHub account other than the owner's tried to sign in. */
export const NOT_THE_OWNER = 'not_the_owner';

/** What the sign-in page says about the `error` code Better Auth (or `refuseToSignIn`) put in its URL. */
export function signInErrorMessage(code: string | undefined): string | null {
  if (!code) return null;
  if (code === NOT_THE_OWNER) return 'That account can’t open this door. The attempt was logged.';
  return 'That sign-in didn’t work. Try again.';
}
