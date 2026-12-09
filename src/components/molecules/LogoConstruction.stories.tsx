import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { LogoConstruction } from './LogoConstruction';

const meta = {
  title: 'Molecules/LogoConstruction',
  component: LogoConstruction,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof LogoConstruction>;
export default meta;

/** Toggle the construction lines and drag the size below 24px to see the small-size variant. */
export const Default: StoryObj<typeof meta> = {};
