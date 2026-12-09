import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Logo } from './Logo';

const meta = {
  title: 'Atoms/Logo',
  component: Logo,
  args: { variant: 'mark', detail: 'full', className: 'size-40' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['mark', 'tile'] },
    detail: { control: 'inline-radio', options: ['full', 'small'] },
  },
} satisfies Meta<typeof Logo>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Mark: Story = {};

export const Tile: Story = { args: { variant: 'tile' } };

/** The full mark is used from 24 px; below that the small version keeps only the eye and tear. */
export const Sizes: Story = {
  render: ({ variant }) => (
    <div className="flex items-end gap-6">
      {(['size-24', 'size-12', 'size-8', 'size-6'] as const).map((size) => (
        <figure key={size} className="m-0 grid justify-items-center gap-2">
          <Logo variant={variant} className={size} />
          <figcaption className="font-mono text-xs text-faint">{size.replace('size-', '')}</figcaption>
        </figure>
      ))}
      {(['size-5', 'size-4'] as const).map((size) => (
        <figure key={size} className="m-0 grid justify-items-center gap-2">
          <Logo variant={variant} detail="small" className={size} />
          <figcaption className="font-mono text-xs text-faint">{size.replace('size-', '')} small</figcaption>
        </figure>
      ))}
    </div>
  ),
};

/** The header lockup: mark plus the site name. */
export const Lockup: Story = {
  render: () => (
    <span className="flex items-center gap-2.5 font-mono text-xs tracking-[0.04em] text-strong">
      <Logo className="size-7" />
      tugrulsubekci.com
    </span>
  ),
};
