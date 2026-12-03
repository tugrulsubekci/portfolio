import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE_URL as siteUrl } from '@/lib/site';
import { decodeShare, encodeShare, sharePath } from '@/lib/tughra';
import { TughraPage } from '../TughraPage';

/**
 * A shared tughra: `/tughra/<name>~<choices>` (see `encodeShare`). No page is built ahead; each
 * link is rendered on its first request and cached from then on, so /tughra itself stays static.
 */
export const dynamicParams = true;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ share: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const shared = decodeShare((await params).share);
  if (!shared) return {};
  const title = `${shared.name} in Orkhon Runes`;
  const description = `${shared.name}, written in the runes of the Göktürk inscriptions and drawn as an Ottoman tughra seal. Make your own.`;
  return {
    title,
    description,
    openGraph: { title, description, url: `${siteUrl}${sharePath(encodeShare(shared)!)}`, type: 'website' },
    // One page per name would be thin, near-duplicate content: keep shares out of the index.
    robots: { index: false, follow: true },
    alternates: { canonical: `${siteUrl}/tughra` },
  };
}

export default async function SharedTughra({ params }: Props) {
  const shared = decodeShare((await params).share);
  if (!shared) notFound();
  return <TughraPage shared={shared} />;
}
