import { Metadata } from 'next';
import { profile } from '@/data/profile';
import { SITE_URL as siteUrl } from '@/lib/site';
import { TughraPage } from './TughraPage';

const title = 'Tughra Maker in Orkhon Runes';
const description =
  'Write a name in Orkhon runes, the alphabet of the 8th-century Göktürk inscriptions, and draw it as an Ottoman-style tughra seal.';

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} | ${profile.name}`, description, url: `${siteUrl}/tughra`, type: 'website' },
  alternates: { canonical: `${siteUrl}/tughra` },
};

export default function Tughra() {
  return <TughraPage />;
}
