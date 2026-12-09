import { renderLogoPng } from '@/lib/logo/png';

/** PWA icons for the web manifest, rendered from the logo at build time. */
const ICONS = {
  'icon-192.png': { size: 192, square: false },
  'icon-512.png': { size: 512, square: false },
  // Maskable: full-bleed square; the falcon already sits inside the 80% safe circle.
  'icon-maskable-192.png': { size: 192, square: true },
  'icon-maskable-512.png': { size: 512, square: true },
} as const;

type IconFile = keyof typeof ICONS;

export const dynamic = 'force-static';
export const dynamicParams = false;

export const generateStaticParams = () => Object.keys(ICONS).map((file) => ({ file }));

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const icon = ICONS[file as IconFile];
  if (!icon) return new Response('Not found', { status: 404 });
  return renderLogoPng(icon.size, { square: icon.square });
}
