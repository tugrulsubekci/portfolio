import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button } from './button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from './sheet';

const meta = {
  title: 'UI/Sheet',
  component: SheetContent,
  args: { side: 'right', variant: 'site' },
  render: (args) => (
    <Sheet defaultOpen>
      <SheetTrigger asChild>
        <Button variant="outline">Open sheet</Button>
      </SheetTrigger>
      <SheetContent {...args}>
        <SheetHeader>
          <SheetTitle>Sheet</SheetTitle>
          <SheetDescription>A panel that slides in from the edge of the screen.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  ),
} satisfies Meta<typeof SheetContent>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Site: Story = {};
export const Default: Story = { args: { variant: 'default' } };
export const Left: Story = { args: { side: 'left' } };
