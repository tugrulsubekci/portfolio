/** An image from an outside collection, with what it shows and where it comes from. */
export interface SourcedImage {
  src: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  caption: string;
  /** Who made or holds it, and its licence when not public domain. */
  source: { label: string; href: string };
}
