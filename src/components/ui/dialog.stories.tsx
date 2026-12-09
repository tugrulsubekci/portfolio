import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button } from './button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './dialog';

const meta = {
  title: 'UI/Dialog',
  component: DialogContent,
  args: { variant: 'site' },
  render: (args) => (
    <Dialog defaultOpen>
      <DialogTrigger asChild>
        <Button variant="outline">Open dialog</Button>
      </DialogTrigger>
      <DialogContent {...args}>
        <DialogHeader>
          <DialogTitle>Dialog</DialogTitle>
          <DialogDescription>A modal window over the page; focus stays inside until it closes.</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  ),
} satisfies Meta<typeof DialogContent>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Site: Story = {};
export const Default: Story = { args: { variant: 'default' } };
/** Project detail: a bottom sheet on phones, a centred panel from `md`. */
export const Project: Story = { args: { variant: 'project' } };
/** Full screen, for phones: the archive's project screen. */
export const Screen: Story = { args: { variant: 'screen', className: 'p-6' }, globals: { viewport: { value: 'mobile1' } } };
