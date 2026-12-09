import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Label } from './label';
import { Textarea } from './textarea';

const meta = {
  title: 'UI/Textarea',
  component: Textarea,
  args: { placeholder: 'Type a name or a sentence' },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof Textarea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithLabel: Story = {
  render: (args) => (
    <div className="space-y-2">
      <Label htmlFor="story-text">Your text</Label>
      <Textarea id="story-text" {...args} />
    </div>
  ),
};
export const Disabled: Story = { args: { disabled: true, value: 'Tuğrul' } };
