import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Toggle } from './toggle';

const meta = {
  title: 'UI/Toggle',
  component: Toggle,
  args: { children: 'Historical', size: 'sm', 'aria-label': 'Historical spelling' },
} satisfies Meta<typeof Toggle>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Site style: hairline; pressed fills with ink. */
export const Ink: Story = { args: { variant: 'ink' } };
export const InkPressed: Story = { args: { variant: 'ink', defaultPressed: true } };
export const Outline: Story = { args: { variant: 'outline' } };
