import { renderLogoPng } from '@/lib/logo/png';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

/** 180 × 180 apple-touch-icon: the tile with square corners and an opaque ground (iOS rounds it). */
export default function AppleIcon() {
  return renderLogoPng(size.width, { square: true });
}
