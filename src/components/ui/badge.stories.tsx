import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Badge } from './badge';

const meta = {
  title: 'UI/Badge',
  component: Badge,
  args: { children: 'TypeScript' },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Secondary: Story = { args: { variant: 'secondary', children: 'Next.js' } };
export const Outline: Story = { args: { variant: 'outline', children: '2024' } };

// Site variant
export const Tag: Story = { args: { variant: 'tag', children: 'TypeScript' } };
export const TechStack: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {['React', 'Node.js', 'PostgreSQL', 'AWS'].map((t) => (
        <Badge key={t} variant="secondary">
          {t}
        </Badge>
      ))}
    </div>
  ),
};

// Site variants: SLO status on /stats
export const Met: Story = { args: { variant: 'met', children: 'Met' } };
export const Missed: Story = { args: { variant: 'missed', children: 'Missed' } };
export const Pending: Story = { args: { variant: 'pending', children: 'Collecting' } };

// Site variant: something that failed (an Ask reply on /admin)
export const Alert: Story = { args: { variant: 'alert', children: 'Error' } };
