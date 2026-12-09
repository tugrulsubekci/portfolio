import { ImageResponse } from 'next/og';
import { toLogoDataUri, type LogoSvgOptions } from './svg';

/** The logo as a PNG of `size` × `size`, rendered at build time by next/og. */
export const renderLogoPng = (size: number, options: LogoSvgOptions = {}) =>
  new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex' }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered by next/og, not the browser */}
        <img src={toLogoDataUri({ variant: 'tile', ...options })} width={size} height={size} alt="" />
      </div>
    ),
    { width: size, height: size }
  );
