import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { AdminSignIn } from '@/components/organisms/AdminSignIn';
import { getAdminAuth } from '@/lib/admin/auth';
import { getAdmin } from '@/lib/admin/session';

export const metadata: Metadata = { title: 'Sign in' };

/**
 * The owner's sign-in: a page of its own, without `AdminShell`'s bar (there is no nav before signing in). Where
 * sign-in is off (previews, CI) it isn't there at all.
 */
export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!getAdminAuth()) notFound();
  if (await getAdmin()) redirect('/admin');
  const { error } = await searchParams;
  return <AdminSignIn error={error} />;
}
