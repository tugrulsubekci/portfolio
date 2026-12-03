import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { profile } from '@/data/profile';
import { LOGO_COLORS, toLogoDataUri } from '@/lib/logo';
import { SITE_URL } from '@/lib/site';
import { drawTughraForName, shareToTextOptions, toSvg, type TughraShare } from '@/lib/tughra';

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = 'image/png';

interface OgImageOptions {
  /** Small label beside the logo, e.g. "Projects archive" */
  eyebrow?: string;
  heading: string;
  subheading: string;
  /** Smaller type for long headings, such as blog post titles. */
  compact?: boolean;
}

/** Static TTFs from Google Fonts (SIL OFL): the site's Newsreader, Geist and Geist Mono. */
const loadFont = (file: string) => readFile(join(process.cwd(), 'src/assets/fonts', file));

/** Broadsheet palette (light theme of src/app/globals.css). */
const INK = '#1b1a18';
const BODY = '#4b4842';
const FAINT = '#6d6a63';
const LINE = '#cdc7ba';

const loadFonts = async () => {
  const [serif, sans, mono] = await Promise.all([
    loadFont('Newsreader-Medium.ttf'),
    loadFont('Geist-Regular.ttf'),
    loadFont('GeistMono-Medium.ttf'),
  ]);
  return [
    { name: 'Newsreader', data: serif, weight: 500 as const, style: 'normal' as const },
    { name: 'Geist', data: sans, weight: 400 as const, style: 'normal' as const },
    { name: 'Geist Mono', data: mono, weight: 500 as const, style: 'normal' as const },
  ];
};

/** The card's footer rule: the owner's name and the site's host. */
const Footer = () => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      borderTop: `2px solid ${LINE}`,
      paddingTop: 28,
      fontFamily: 'Geist Mono',
      fontSize: 24,
    }}
  >
    <div style={{ color: FAINT }}>{profile.name}</div>
    <div style={{ color: LOGO_COLORS.light.mark }}>{new URL(SITE_URL).hostname}</div>
  </div>
);

/** Shared 1200x630 social card in the site's Broadsheet style, signed with the logo. Rendered at build time. */
export const renderOgImage = async ({ eyebrow, heading, subheading, compact = false }: OgImageOptions) => {
  const fonts = await loadFonts();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 88px',
          backgroundColor: LOGO_COLORS.light.paper,
          color: INK,
          fontFamily: 'Geist',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- rendered by next/og, not the browser */}
          <img src={toLogoDataUri()} width={112} height={112} alt="" />
          {eyebrow && (
            <div
              style={{
                marginLeft: 32,
                fontFamily: 'Geist Mono',
                fontSize: 24,
                letterSpacing: 4,
                textTransform: 'uppercase',
                color: FAINT,
              }}
            >
              {eyebrow}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontFamily: 'Newsreader', fontSize: compact ? 72 : 100, lineHeight: 1.04, letterSpacing: compact ? -1 : -1.5 }}>
            {heading}
          </div>
          <div style={{ fontSize: compact ? 28 : 34, lineHeight: 1.4, color: BODY, marginTop: 24, maxWidth: 940 }}>{subheading}</div>
        </div>

        <Footer />
      </div>
    ),
    { ...ogSize, fonts }
  );
};

/** The drawing area on a tughra card, beside the name. */
const TUGHRA_BOX = { width: 520, height: 400 };

/**
 * The social card of a shared tughra: the name beside its drawing. Rendered on the first request
 * for each link, then cached.
 */
export const renderTughraOgImage = async (share: TughraShare) => {
  const fonts = await loadFonts();
  const drawing = drawTughraForName(share.name, shareToTextOptions(share));
  const [, , w, h] = drawing.viewBox;
  const scale = w && h ? Math.min(TUGHRA_BOX.width / w, TUGHRA_BOX.height / h) : 0;
  const svg = toSvg(drawing, { color: INK });
  const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
  const long = share.name.length > 18;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 88px',
          backgroundColor: LOGO_COLORS.light.paper,
          color: INK,
          fontFamily: 'Geist',
        }}
      >
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', width: 440 }}>
            <div style={{ fontFamily: 'Geist Mono', fontSize: 22, letterSpacing: 4, textTransform: 'uppercase', color: FAINT }}>
              A tughra in Orkhon runes
            </div>
            <div style={{ fontFamily: 'Newsreader', fontSize: long ? 60 : 84, lineHeight: 1.04, letterSpacing: -1, marginTop: 24 }}>
              {share.name}
            </div>
            <div style={{ fontSize: 28, lineHeight: 1.4, color: BODY, marginTop: 24 }}>Make your own at /tughra</div>
          </div>
          {scale > 0 && (
            // eslint-disable-next-line @next/next/no-img-element -- rendered by next/og, not the browser
            <img src={src} width={Math.round(w * scale)} height={Math.round(h * scale)} alt="" />
          )}
        </div>
        <Footer />
      </div>
    ),
    { ...ogSize, fonts }
  );
};
