import Image from 'next/image';
import { InlineLink } from '@/components/atoms';
import type { SourcedImage } from '@/data/media';

interface SourcedFigureProps {
  image: SourcedImage;
  /** Shape of the media panel; the image is fitted inside it. */
  aspect?: 'landscape' | 'portrait';
  className?: string;
}

const ASPECT = { landscape: 'aspect-[5/4]', portrait: 'aspect-[3/4]' } as const;

/** An image on a media panel, with its title, a short caption and its source. */
export const SourcedFigure = ({ image, aspect = 'landscape', className = '' }: SourcedFigureProps) => (
  <figure className={`m-0 flex flex-col ${className}`.trim()}>
    <div className={`flex ${ASPECT[aspect]} items-center justify-center overflow-hidden bg-media p-3`}>
      <Image
        src={image.src}
        width={image.width}
        height={image.height}
        alt={image.alt}
        unoptimized
        loading="lazy"
        className="h-full w-full object-contain"
      />
    </div>
    <figcaption className="mt-4 space-y-2">
      <span className="block font-serif text-lg leading-snug text-heading">{image.title}</span>
      <span className="block text-sm leading-[1.6] text-body">{image.caption}</span>
      <span className="block font-mono text-xs text-faint">
        Source:{' '}
        <InlineLink href={image.source.href} external>
          {image.source.label}
        </InlineLink>
      </span>
    </figcaption>
  </figure>
);
