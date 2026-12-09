import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TughraMaker } from './TughraMaker';

const meta = {
  title: 'Organisms/TughraMaker',
  component: TughraMaker,
  args: { initial: { name: 'Tuğrul Sübekci' } },
} satisfies Meta<typeof TughraMaker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithMahlas: Story = { args: { initial: { name: 'Tuğrul Sübekci', mahlas: 'Bilge' } } };
export const OneWord: Story = { args: { initial: { name: 'Bilge' } } };
export const Empty: Story = { args: { initial: { name: '' } } };
/** As opened from a shared link: every choice comes from the URL. */
export const FromSharedLink: Story = {
  args: { initial: { name: 'Bilge Kağan', mahlas: 'Han', layout: 'stacked', tug: 'horsetail', arms: 'sun', shaftHeight: 320, tilt: 4 } },
};
