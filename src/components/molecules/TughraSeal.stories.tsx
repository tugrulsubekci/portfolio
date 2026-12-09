import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TughraSeal } from './TughraSeal';

const meta = {
  title: 'Molecules/TughraSeal',
  component: TughraSeal,
  args: { label: 'Tuğrul Sübekci', className: 'h-24 text-heading' },
} satisfies Meta<typeof TughraSeal>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** The size it is shown at in the site footer. */
export const FooterSize: Story = { args: { className: 'h-16 text-heading md:h-20' } };
/** Takes the surrounding text colour. */
export const Brand: Story = { args: { className: 'h-24 text-brand' } };
