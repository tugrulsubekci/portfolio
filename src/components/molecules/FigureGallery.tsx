import Image from 'next/image';
import { cn } from '@/lib/utils';

export interface GalleryImage {
  src: string;
  alt: string;
  /** Short mono label under the image. */
  label: string;
  /** Size the image is drawn at, in CSS px. */
  width: number;
  height: number;
  /** Keep hard pixel edges when a small icon is shown enlarged. */
  pixelated?: boolean;
}

interface FigureGalleryProps {
  images: GalleryImage[];
  caption: string;
  className?: string;
}

/** A row of images on media panels with labels, under one caption: studies, icon sizes, outputs. */
export const FigureGallery = ({ images, caption, className }: FigureGalleryProps) => (
  <figure className={cn('my-10', className)}>
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {images.map((image) => (
        <li key={image.src} className="flex flex-col">
          <div className="flex aspect-square items-center justify-center bg-media p-4">
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              unoptimized
              loading="lazy"
              className={cn('h-auto max-h-full max-w-full', image.pixelated && '[image-rendering:pixelated]')}
            />
          </div>
          <span className="mt-2 font-mono text-xs text-faint">{image.label}</span>
        </li>
      ))}
    </ul>
    <figcaption className="mt-4 text-sm leading-[1.6] text-body">{caption}</figcaption>
  </figure>
);
