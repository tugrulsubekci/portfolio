import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CodeBlock } from './CodeBlock';

const code = `export const GRID = 64;

export const HEAD = {
  crown: { centre: { x: 30, y: 30 }, radius: 22, from: 180, to: -50 },
  beak: { radius: 12, tip: { x: 54, y: 39 } },
} as const;`;

const meta = {
  title: 'Molecules/CodeBlock',
  component: CodeBlock,
  args: { 'data-title': 'src/lib/logo/geometry.ts', 'data-language': 'ts', children: <code>{code}</code> },
} satisfies Meta<typeof CodeBlock>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
/** No file name: the language labels the block. */
export const LanguageOnly: StoryObj<typeof meta> = { args: { 'data-title': undefined } };
