import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Input } from './input';
import { Label } from './label';

const meta = {
  title: 'UI/Input',
  component: Input,
  args: { placeholder: 'Type a name' },
} satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithLabel: Story = {
  render: (args) => (
    <div className="grid max-w-sm gap-2">
      <Label htmlFor="story-input">Your name</Label>
      <Input id="story-input" defaultValue="Tuğrul Sübekci" {...args} />
    </div>
  ),
};
export const Disabled: Story = { args: { disabled: true, defaultValue: 'Tuğrul' } };

/** Site variant: square, strong hairline, ink border on focus (the admin's chat search). */
export const Site: Story = { args: { variant: 'site', type: 'search', placeholder: 'Search every message', 'aria-label': 'Search chats' } };
