import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ProjectThumbnail } from './ProjectThumbnail';

const meta = {
  title: 'Atoms/ProjectThumbnail',
  component: ProjectThumbnail,
  args: { src: '/projects/cardgameshub.webp', size: 'detail' },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof ProjectThumbnail>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Detail: Story = {};
export const Card: Story = { args: { size: 'card' } };
export const Row: Story = { args: { size: 'row' } };
export const Archive: Story = { args: { size: 'archive' } };
/** No image yet: the empty media tile holds the space. */
export const Empty: Story = { args: { src: undefined } };
