import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ToggleGroup, ToggleGroupItem } from './toggle-group';

const meta = {
  title: 'UI/ToggleGroup',
  component: ToggleGroup,
  args: { type: 'single', defaultValue: 'tr', size: 'sm', 'aria-label': 'Read as' },
  render: (args) => (
    <ToggleGroup {...args}>
      <ToggleGroupItem value="tr">Turkish</ToggleGroupItem>
      <ToggleGroupItem value="en">English</ToggleGroupItem>
    </ToggleGroup>
  ),
} satisfies Meta<typeof ToggleGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Site style: hairline segments, the selected one filled with ink. */
export const Ink: Story = { args: { variant: 'ink' } };
export const Outline: Story = { args: { variant: 'outline' } };
