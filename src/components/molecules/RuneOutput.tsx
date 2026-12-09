import { CopyButton } from '@/components/atoms';

interface RuneOutputProps {
  /** Runes in reading order (as returned by `transliterate`). */
  runes: string;
  /** The Latin text, for screen readers. */
  source: string;
  className?: string;
}

/** The written runes, large and right to left, with a copy button. */
export const RuneOutput = ({ runes, source, className = '' }: RuneOutputProps) => (
  <figure className={`border-y border-line py-8 ${className}`.trim()}>
    <div className="flex items-start gap-4">
      <p
        dir="rtl"
        lang="otk"
        aria-label={runes ? `${source} in Orkhon runes` : undefined}
        className="min-h-14 flex-1 font-orkhon text-4xl leading-[1.6] break-all text-strong md:text-5xl"
      >
        {runes || <span className="font-sans text-base text-faint" dir="ltr">Type something to see it in runes.</span>}
      </p>
      <CopyButton value={runes} label="Copy runes" className="-mt-1 shrink-0" />
    </div>
    <figcaption className="mt-4 font-mono text-xs tracking-[0.1em] text-faint uppercase">
      Read right to left
    </figcaption>
  </figure>
);
