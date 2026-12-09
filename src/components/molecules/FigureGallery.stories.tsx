import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FigureGallery } from './FigureGallery';

const meta = {
  title: 'Molecules/FigureGallery',
  component: FigureGallery,
  args: {
    caption: 'Round one: four of the twelve AI directions, redrawn from the first canvas.',
    images: [
      { src: '/blog/logo-as-code/study-monogram.svg', alt: 'A “ts” monogram', label: 'ts monogram', width: 112, height: 112 },
      { src: '/blog/logo-as-code/study-code-tag.svg', alt: 'A “ts/” code tag', label: 'code tag', width: 112, height: 112 },
      { src: '/blog/logo-as-code/study-falcon-t.svg', alt: 'A falcon forming a T', label: 'falcon T', width: 112, height: 112 },
      { src: '/blog/logo-as-code/study-seal.svg', alt: 'A TS seal', label: 'TS seal', width: 112, height: 112 },
    ],
  },
} satisfies Meta<typeof FigureGallery>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
