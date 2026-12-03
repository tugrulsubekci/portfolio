import { profile } from '@/data/profile';
import { ogContentType, ogSize, renderOgImage } from '@/lib/og';

export const alt = `${profile.name} – Blog`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    eyebrow: 'Blog',
    heading: 'Build logs and notes',
    subheading: 'How I design, build and test the things I make.',
  });
}
