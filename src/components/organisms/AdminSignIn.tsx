'use client';

import { FingerprintIcon } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Kicker } from '@/components/atoms/Kicker';
import { Logo } from '@/components/atoms/Logo';
import { SocialIcon } from '@/components/atoms/SocialIcon';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/admin/authClient';
import { signInErrorMessage } from '@/lib/admin/signInErrors';
import { RUNES } from '@/lib/tughra/runes';

interface AdminSignInProps {
  /** The error code in the URL after a failed GitHub sign-in (`not_the_owner` when another account tried). */
  error?: string;
}

/** The logo's rune 𐱃, drawn large and faint behind the sign-in, from the same strokes as the tughra. */
const RuneWatermark = () => (
  <svg
    aria-hidden
    viewBox={`-0.5 -0.5 ${RUNES.T1.width + 1} 9`}
    className="pointer-events-none absolute -right-10 -bottom-40 h-[640px] text-surface"
    fill="none"
    stroke="currentColor"
    strokeWidth={0.55}
    strokeLinecap="square"
  >
    {RUNES.T1.strokes.map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
);

/**
 * The owner's sign-in, "the owner's door": the logo, a passkey (once one is added on /admin/security) or GitHub in
 * one panel, and a way back to the site. Anyone else's GitHub account is refused on the server; this page only
 * starts the flows and says what went wrong.
 */
export function AdminSignIn({ error }: AdminSignInProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(signInErrorMessage(error));

  const withPasskey = async () => {
    setBusy(true);
    setMessage(null);
    const result = await authClient.signIn.passkey();
    if (result?.error) {
      setMessage('No passkey sign-in: try again, or use GitHub.');
      setBusy(false);
      return;
    }
    router.replace('/admin');
  };

  const withGitHub = async () => {
    setBusy(true);
    setMessage(null);
    const result = await authClient.signIn.social({ provider: 'github', callbackURL: '/admin', errorCallbackURL: '/admin/sign-in' });
    if (result?.error) {
      setMessage('GitHub sign-in couldn’t start. Try again in a minute.');
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-page px-6 py-16 text-strong">
      <RuneWatermark />
      <main id="content" className="relative flex w-full max-w-110 flex-col items-center gap-7">
        <Logo variant="tile" title="Tugrul Subekci" className="size-18" />
        <div className="flex flex-col items-center gap-3 text-center">
          <Kicker as="span">tugrulsubekci.com / admin</Kicker>
          <h1 className="font-serif text-[44px] leading-[1.1] font-normal tracking-[-0.02em] text-heading">The owner’s door</h1>
        </div>
        <div className="flex w-full flex-col gap-3 border border-line-strong bg-card p-6 sm:p-9">
          <Button variant="sign-in" onClick={withPasskey} disabled={busy}>
            <FingerprintIcon aria-hidden />
            Continue with a passkey
          </Button>
          <div className="flex items-center gap-3 font-mono text-xs text-faint" aria-hidden>
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>
          <Button variant="sign-in-outline" onClick={withGitHub} disabled={busy}>
            <SocialIcon name="github" />
            Continue with GitHub
          </Button>
          <p role="status" className="pt-2 text-center text-sm leading-normal text-balance text-danger empty:-mt-3 empty:pt-0">
            {message}
          </p>
        </div>
        <p className="text-center text-sm text-faint">
          Looking for the site?{' '}
          <Link href="/" className="text-brand underline-offset-4 transition-colors hover:text-brand-hover hover:underline">
            Go to tugrulsubekci.com
          </Link>
        </p>
      </main>
    </div>
  );
}
