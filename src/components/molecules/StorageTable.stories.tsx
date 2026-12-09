import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { storageItems } from '@/data/privacy';
import { StorageTable } from './StorageTable';

const meta = {
  title: 'Molecules/StorageTable',
  component: StorageTable,
  args: { items: storageItems },
} satisfies Meta<typeof StorageTable>;
export default meta;

export const Default: StoryObj<typeof meta> = {};

/** On a phone the table scrolls sideways inside a focusable, labelled region. */
export const Narrow: StoryObj<typeof meta> = {
  decorators: [(Story) => <div className="max-w-90"><Story /></div>],
};
