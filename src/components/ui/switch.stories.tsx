import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Label } from './label';
import { Switch } from './switch';

const meta = {
  title: 'UI/Switch',
  component: Switch,
  // A switch always needs an accessible name; these stories have no visible label.
  args: { 'aria-label': 'Historical spelling' },
} satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = { args: { defaultChecked: true } };
export const WithLabel: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Switch id="story-switch" {...args} />
      <Label htmlFor="story-switch" className="font-normal text-body">Historical spelling</Label>
    </div>
  ),
};
