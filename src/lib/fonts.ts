import { Noto_Sans_Old_Turkic } from 'next/font/google';

/**
 * Noto Sans Old Turkic for the Orkhon runes. Imported only by pages that show runes, so the
 * rest of the site never loads it. Exposed as `--font-orkhon-runes` (see `font-orkhon` in globals.css).
 */
export const orkhonFont = Noto_Sans_Old_Turkic({
  variable: '--font-orkhon-runes',
  weight: '400',
  subsets: ['old-turkic'],
});
