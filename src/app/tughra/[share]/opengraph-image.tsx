import { ogContentType, ogSize, renderOgImage, renderTughraOgImage } from '@/lib/og';
import { decodeShare } from '@/lib/tughra';

export const alt = 'A name drawn as a tughra in Orkhon runes';
export const size = ogSize;
export const contentType = ogContentType;

// Rendered on the first request for each link, then cached, like the page.
export const dynamicParams = true;
export const generateStaticParams = () => [];

export default async function Image({ params }: { params: Promise<{ share: string }> }) {
  const shared = decodeShare((await params).share);
  if (!shared) {
    return renderOgImage({ eyebrow: 'Lab · Tughra', heading: 'Tughra Maker', subheading: 'Write a name in Orkhon runes and draw it as a tughra.' });
  }
  return renderTughraOgImage(shared);
}
