import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Callout } from './Callout';

const meta = {
  title: 'Molecules/Callout',
  component: Callout,
  args: {
    children: (
      <>
        <p>
          <strong>TL;DR</strong>
        </p>
        <ul>
          <li>AI on its own gave me twelve generic logos.</li>
          <li>The logo is code: a circle, an arc and a rune on a 64-unit grid.</li>
          <li>Tests treat the design rules as requirements.</li>
        </ul>
      </>
    ),
  },
} satisfies Meta<typeof Callout>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
