import { cva, type VariantProps } from 'class-variance-authority';

const thumbnail = cva('relative block shrink-0 overflow-hidden border border-line bg-media', {
  variants: {
    size: {
      /** Small tile in a `ProjectRows` row. */
      row: 'h-6.5 w-10 md:h-9 md:w-14',
      /** Tile in an archive row: small on phones, 16:10 (96 by 60) from `md`. */
      archive: 'h-6.5 w-10 md:h-15 md:w-24',
      /** 16:9 thumbnail beside a selected project (full width on phones, 192px from `sm`). */
      card: 'aspect-video w-full self-start rounded-[3px] sm:w-48',
      /** Full-width 16:9 image in the project dialog. */
      detail: 'aspect-video w-full',
    },
  },
  defaultVariants: { size: 'detail' },
});

interface ProjectThumbnailProps extends VariantProps<typeof thumbnail> {
  /** Image path; without one the empty media tile holds the space. */
  src?: string;
  /** Empty (decorative) by default, since the project title sits next to it. */
  alt?: string;
}

/** A project's screenshot in a hairline media tile, cropped to the tile (16:9 for `card` and `detail`). Renders a `span`, so it can sit inside a button. */
export const ProjectThumbnail = ({ src, alt = '', size }: ProjectThumbnailProps) => (
  <span className={thumbnail({ size })}>
    {src && (
      // A plain img rather than next/image: the files are served as they are (pre-sized thumbnails for the small tiles,
      // see `pnpm thumbnails`), and next/image would add a client component to hydrate for every tile.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
    )}
  </span>
);
