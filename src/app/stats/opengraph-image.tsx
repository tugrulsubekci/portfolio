import { profile } from '@/data/profile';
import { ogContentType, ogSize, renderOgImage } from '@/lib/og';

export const alt = `${profile.name} – Site stats`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    eyebrow: 'Site stats',
    heading: 'Core Web Vitals',
    subheading: 'Real-user LCP, INP and CLS over 28 days, against public targets and error budgets.',
  });
}
