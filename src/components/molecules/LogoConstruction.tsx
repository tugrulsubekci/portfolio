'use client';

import { useId, useState } from 'react';
import { Logo } from '@/components/atoms';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { EYE, GRID, HEAD, RUNE, arcCentre, crownEnd, runeTransform } from '@/lib/logo';

/** Below this size the logo switches to its small version (the rune's lines get thinner than a pixel). */
export const SMALL_BELOW = 24;
const SIZES = { min: 16, max: 128, start: 64 } as const;

const beakCentre = arcCentre(HEAD.beakTop, HEAD.beak.tip, HEAD.beak.radius);
const forehead = { from: crownEnd(), to: HEAD.beakTop };

/** The construction lines, drawn over the mark on the same 64-unit grid. */
const Construction = () => (
  <svg viewBox={`0 0 ${GRID} ${GRID}`} className="absolute inset-0 size-full" aria-hidden="true">
    <g className="stroke-line-strong" strokeWidth={0.15}>
      {Array.from({ length: GRID / 4 + 1 }, (_, i) => (
        <path key={i} d={`M${i * 4} 0V${GRID}M0 ${i * 4}H${GRID}`} />
      ))}
    </g>
    <g className="fill-none stroke-brand" strokeWidth={0.35} strokeDasharray="1.2 0.8">
      <circle cx={HEAD.crown.centre.x} cy={HEAD.crown.centre.y} r={HEAD.crown.radius} />
      <circle cx={beakCentre.x} cy={beakCentre.y} r={HEAD.beak.radius} />
      <path d={`M${forehead.from.x} ${forehead.from.y}L${forehead.to.x} ${forehead.to.y}`} />
      <circle cx={EYE.centre.x} cy={EYE.centre.y} r={EYE.radius} />
    </g>
    <g transform={runeTransform()} className="fill-none stroke-strong" strokeWidth={0.1}>
      {RUNE.skeleton.strokes.map((d) => (
        <path key={d} d={d} />
      ))}
    </g>
    <g className="fill-brand font-mono" fontSize={2.4}>
      <circle cx={HEAD.crown.centre.x} cy={HEAD.crown.centre.y} r={0.5} />
      <text x={HEAD.crown.centre.x + 1} y={HEAD.crown.centre.y - 1}>r {HEAD.crown.radius}</text>
      <circle cx={beakCentre.x} cy={beakCentre.y} r={0.5} />
      <text x={beakCentre.x + 1} y={beakCentre.y + 3}>r {HEAD.beak.radius}</text>
    </g>
  </svg>
);

/**
 * The logo's construction, interactive: show the circles, line and rune it is built from, and
 * shrink it to see where it switches to the small version.
 */
export const LogoConstruction = ({ className = '' }: { className?: string }) => {
  const id = useId();
  const [guides, setGuides] = useState(true);
  const [size, setSize] = useState<number>(SIZES.start);
  const small = size < SMALL_BELOW;

  return (
    <figure className={`my-10 ${className}`.trim()}>
      <div className="grid gap-6 bg-media p-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:p-8">
        <div className="relative mx-auto aspect-square w-full max-w-72">
          <Logo className="size-full" title="The logo, drawn large" />
          {guides && <Construction />}
        </div>

        <div className="flex flex-col justify-between gap-6">
          <div className="flex items-center gap-3">
            <Switch id={`${id}-guides`} checked={guides} onCheckedChange={setGuides} />
            <Label htmlFor={`${id}-guides`} className="font-normal text-body">
              Show construction
            </Label>
          </div>

          <div>
            <div className="flex min-h-32 items-end justify-center">
              <div style={{ width: size, height: size }}>
                <Logo detail={small ? 'small' : 'full'} className="size-full" title={`The logo at ${size} pixels`} />
              </div>
            </div>
            <p className="mt-5 text-sm text-body">
              Size: <span className="font-mono text-strong">{size} px</span>
            </p>
            <Slider
              className="mt-3"
              min={SIZES.min}
              max={SIZES.max}
              step={1}
              value={[size]}
              onValueChange={([value]) => setSize(value)}
              aria-label="Logo size in pixels"
              aria-valuetext={`${size} pixels, ${small ? 'small version' : 'full detail'}`}
            />
            <p className="mt-3 font-mono text-xs text-subtle" aria-live="polite">
              {small ? `Small version: below ${SMALL_BELOW} px the rune is replaced by a solid stripe.` : 'Full detail: the rune is cut out of the head.'}
            </p>
          </div>
        </div>
      </div>
      <figcaption className="mt-4 text-sm leading-[1.6] text-body">
        A circle of radius {HEAD.crown.radius} for the crown, an arc of radius {HEAD.beak.radius} for the beak, one
        straight forehead and the rune 𐱃 centred on the eye, on a {GRID}-unit grid.
      </figcaption>
    </figure>
  );
};
