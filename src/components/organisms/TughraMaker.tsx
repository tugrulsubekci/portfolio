'use client';

import { type ReactNode, useEffect, useId, useMemo, useRef, useState } from 'react';
import { RuneOutput, TughraFigure } from '@/components/molecules';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { armLabels, tugLabels } from '@/data/tughra';
import { type SourceLanguage, transliterate } from '@/lib/orkhon';
import { SITE_URL } from '@/lib/site';
import {
  ARM_STYLES,
  type ArmStyle,
  DEFAULT_SHARE,
  MAHLAS_MAX_LETTERS,
  NAME_MAX_LENGTH,
  SHAPE_RANGES,
  drawTughraForName,
  encodeShare,
  sharePath,
  toSvg,
  TUG_STYLES,
  type TugStyle,
  type TughraOptions,
  type TughraShare,
} from '@/lib/tughra';

export interface TughraMakerProps {
  /** Starting choices, e.g. from a shared link. Anything left out is the default (the site owner's name). */
  initial?: Partial<TughraShare>;
}

const LABEL = 'font-mono text-xs tracking-[0.1em] text-faint uppercase';

type Shape = Omit<TughraOptions, 'motto' | 'mahlas'>;

/** A labelled row of single-choice toggles. */
const Choice = <T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string; title?: string }[];
  onChange: (value: T) => void;
}) => {
  const id = useId();
  return (
    <div className="space-y-2">
      <span id={id} className={LABEL}>
        {label}
      </span>
      <ToggleGroup
        type="single"
        variant="ink"
        size="sm"
        value={value}
        onValueChange={(v) => v && onChange(v as T)}
        aria-labelledby={id}
        className="flex-wrap"
      >
        {options.map((o) => (
          <ToggleGroupItem key={o.value} value={o.value} title={o.title}>
            {o.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
};

/** A labelled slider showing its value. */
const Range = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}) => {
  const id = useId();
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-4">
        <span id={id} className={LABEL}>
          {label}
        </span>
        <output className="font-mono text-xs text-body tabular-nums">
          {value}
          {unit}
        </output>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([v]) => onChange(v)}
        aria-labelledby={id}
        aria-valuetext={`${value}${unit}`}
      />
    </div>
  );
};

const Toggle = ({ label, checked, onChange }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void }) => {
  const id = useId();
  return (
    <div className="flex items-center gap-3">
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
      <Label htmlFor={id} className="text-sm font-normal text-body">
        {label}
      </Label>
    </div>
  );
};

/** Type a name, read it in Orkhon runes, and see it drawn as a tughra; download the tughra as an SVG. */
export const TughraMaker = ({ initial = {} }: TughraMakerProps) => {
  const start = { ...DEFAULT_SHARE, name: 'Tuğrul Sübekci', ...initial };
  const [name, setName] = useState(start.name);
  const [mahlas, setMahlas] = useState(start.mahlas);
  const [language, setLanguage] = useState<SourceLanguage>(start.language);
  const [historical, setHistorical] = useState(start.historical);
  const [motto, setMotto] = useState(start.motto);
  const [options, setOptions] = useState<Shape>(() => {
    const { layout, tug, arms, shaftHeight, weight, tilt } = start;
    return { layout, tug, arms, shaftHeight, weight, tilt };
  });
  const [shared, setShared] = useState(false);
  const nameInput = useRef<HTMLInputElement>(null);
  const mahlasInput = useRef<HTMLInputElement>(null);

  // The inputs are in the static HTML, so a visitor can type before React hydrates. Those letters stay in
  // the field but never reached state; pick them up once, on mount.
  useEffect(() => {
    const typedName = nameInput.current?.value;
    const typedMahlas = mahlasInput.current?.value;
    if (typedName !== undefined && typedName !== start.name) setName(typedName);
    if (typedMahlas !== undefined && typedMahlas !== start.mahlas) setMahlas(typedMahlas);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, after hydration
  }, []);
  const set =
    <K extends keyof Shape>(key: K) =>
    (value: Shape[K]) =>
      setOptions((o) => ({ ...o, [key]: value }));
  const nameId = useId();
  const mahlasId = useId();
  const mahlasHint = useId();
  const figure = useRef<HTMLDivElement>(null);

  const drawing = useMemo(
    () => drawTughraForName(name, { ...options, language, historical, motto, mahlas }),
    [name, options, language, historical, motto, mahlas],
  );
  const runes = useMemo(() => transliterate(name, { historical, language }).text, [name, historical, language]);
  const label = name.trim() ? `${name.trim()} as a tughra in Orkhon runes` : 'Empty tughra';

  const segment = encodeShare({ ...options, name, mahlas, language, historical, motto });

  useEffect(() => {
    if (!shared) return;
    const timer = setTimeout(() => setShared(false), 2000);
    return () => clearTimeout(timer);
  }, [shared]);

  /** The system share sheet where there is one (phones), otherwise the link goes on the clipboard. */
  const share = async () => {
    if (!segment) return;
    const url = `${SITE_URL}${sharePath(segment)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${name.trim()} in Orkhon runes`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShared(true);
    } catch {
      // Dismissed share sheet or blocked clipboard: nothing to report.
    }
  };

  const download = () => {
    const color = figure.current ? getComputedStyle(figure.current).color : 'black';
    const blob = new Blob([toSvg(drawing, { color, title: label })], {
      type: 'image/svg+xml',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tughra-${name.trim().toLocaleLowerCase('tr').replace(/\s+/g, '-') || 'name'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-10">
      <div className="grid gap-6 sm:grid-cols-[2fr_1fr]">
        <div className="space-y-2">
          <Label htmlFor={nameId} className={LABEL}>
            Your name
          </Label>
          <Input
            id={nameId}
            ref={nameInput}
            value={name}
            maxLength={NAME_MAX_LENGTH}
            spellCheck={false}
            autoComplete="off"
            onChange={(e) => setName(e.target.value)}
            placeholder="Type a name"
            className="h-auto py-2 font-serif text-xl md:text-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={mahlasId} className={LABEL}>
            Mahlas <span className="tracking-normal normal-case">(optional)</span>
          </Label>
          <Input
            id={mahlasId}
            ref={mahlasInput}
            value={mahlas}
            maxLength={MAHLAS_MAX_LETTERS}
            spellCheck={false}
            autoComplete="off"
            aria-describedby={mahlasHint}
            onChange={(e) => setMahlas(e.target.value)}
            placeholder="A second name"
            className="h-auto py-2 font-serif text-xl md:text-xl"
          />
          <p id={mahlasHint} className="text-xs text-faint">
            Written small at the upper right, like a sultan’s epithet.
          </p>
        </div>
      </div>

      <div>
        <RuneOutput runes={runes} source={name} />
        <figure className="m-0 border-b border-line py-8">
          <div ref={figure} className="text-strong">
            {drawing.paths.length ? (
              <TughraFigure drawing={drawing} label={label} className="mx-auto h-72 w-full md:h-96" />
            ) : (
              <p className="py-24 text-center text-base text-faint">Type a name to draw its tughra.</p>
            )}
          </div>
          <figcaption className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <span className={LABEL}>Your tughra</span>
            <div className="flex flex-wrap gap-3">
              <Button type="button" variant="outline" size="sm" onClick={share} disabled={!segment}>
                {shared ? 'Link copied' : 'Share link'}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={download} disabled={!drawing.paths.length}>
                Download SVG
              </Button>
            </div>
            <span className="sr-only" aria-live="polite">
              {shared ? 'Link copied to the clipboard' : ''}
            </span>
          </figcaption>
        </figure>
      </div>

      <div className="grid gap-8">
        <Choice
          label="Layout"
          value={options.layout}
          options={[
            { value: 'row', label: 'One row' },
            { value: 'stacked', label: 'Stacked' },
          ]}
          onChange={set('layout')}
        />
        <Choice<TugStyle>
          label="Tuğ"
          value={options.tug}
          options={TUG_STYLES.map((t) => ({ value: t, label: tugLabels[t] }))}
          onChange={set('tug')}
        />
        <Choice<ArmStyle>
          label="Arms"
          value={options.arms}
          options={ARM_STYLES.map((a) => ({
            value: a,
            label: armLabels[a].label,
            title: armLabels[a].meaning,
          }))}
          onChange={set('arms')}
        />
        <div className="grid gap-8 sm:grid-cols-3">
          <Range label="Shaft height" value={options.shaftHeight} {...SHAPE_RANGES.shaftHeight} onChange={set('shaftHeight')} />
          <Range label="Stroke" value={options.weight} {...SHAPE_RANGES.weight} onChange={set('weight')} />
          <Range label="Shaft tilt" value={options.tilt} {...SHAPE_RANGES.tilt} unit="°" onChange={set('tilt')} />
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <Choice<SourceLanguage>
            label="Read as"
            value={language}
            options={[
              { value: 'tr', label: 'Turkish' },
              { value: 'en', label: 'English' },
            ]}
            onChange={setLanguage}
          />
          <Toggle label="Historical spelling" checked={historical} onChange={setHistorical} />
          <Toggle label="Motto (bengü)" checked={motto} onChange={setMotto} />
        </div>
      </div>
    </div>
  );
};
