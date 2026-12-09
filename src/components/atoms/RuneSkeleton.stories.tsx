import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ALPHABET, type LetterId } from '@/lib/orkhon';
import { RUNES } from '@/lib/tughra';
import { RuneSkeleton } from './RuneSkeleton';

const ids = Object.keys(ALPHABET) as LetterId[];

const meta = {
  title: 'Atoms/RuneSkeleton',
  component: RuneSkeleton,
  args: { rune: RUNES.T1, weight: 0.7, className: 'h-32 text-strong' },
  argTypes: { rune: { control: false }, weight: { control: { type: 'range', min: 0.2, max: 1.4, step: 0.1 } } },
} satisfies Meta<typeof RuneSkeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Legibility check: every skeleton beside the font letter it was traced from. They should read the same. */
export const AgainstTheFont: Story = {
  render: ({ weight }) => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-4">
      {ids.map((id) => (
        <figure key={id} className="m-0 grid gap-2 border border-line p-3">
          <div className="flex items-end justify-around gap-3 text-strong">
            <span lang="otk" className="font-orkhon text-6xl leading-none">
              {ALPHABET[id].char}
            </span>
            <RuneSkeleton rune={RUNES[id]} weight={weight} className="h-[3.1rem]" />
          </div>
          <figcaption className="font-mono text-xs text-faint">
            {id} · {ALPHABET[id].value}
          </figcaption>
        </figure>
      ))}
    </div>
  ),
};
