import type { SourceLanguage } from '@/lib/orkhon';
import { ARM_STYLES, type ArmStyle, DEFAULT_OPTIONS, MAHLAS_MAX_LETTERS, TUG_STYLES, type TugStyle, type TughraOptions } from './draw';
import type { TughraTextOptions } from './text';

/** Everything the tughra maker lets a visitor choose: what a shared link carries. */
export interface TughraShare extends Omit<TughraOptions, 'motto' | 'mahlas'> {
  name: string;
  mahlas: string;
  language: SourceLanguage;
  historical: boolean;
  /** Write "bengü" in the loop. */
  motto: boolean;
}

export const NAME_MAX_LENGTH = 60;

/** The maker's ranges; shared values outside them are clamped. */
export const SHAPE_RANGES = {
  shaftHeight: { min: 140, max: 440, step: 1 },
  weight: { min: 4, max: 11, step: 0.5 },
  tilt: { min: -10, max: 10, step: 1 },
} as const;

const { layout, tug, arms, shaftHeight, weight, tilt } = DEFAULT_OPTIONS;

export const DEFAULT_SHARE: TughraShare = {
  name: '',
  mahlas: '',
  language: 'tr',
  historical: false,
  motto: true,
  layout,
  tug,
  arms,
  shaftHeight,
  weight,
  tilt,
};

/** The drawing options for a share (what `drawTughraForName` takes besides the name). */
export const shareToTextOptions = (share: TughraShare): TughraTextOptions => {
  const { mahlas, language, historical, motto, layout, tug, arms, shaftHeight, weight, tilt } = share;
  return { mahlas, language, historical, motto, layout, tug, arms, shaftHeight, weight, tilt };
};

/**
 * Names keep letters (any script the writer reads), spaces and `'’-.`. Everything else goes,
 * including the URL's own separators (`_` for spaces, `~` between fields, `%`), so a segment
 * decodes the same whether or not the router has already percent-decoded it.
 */
export const cleanName = (input: string, max = NAME_MAX_LENGTH): string =>
  input
    .replace(/[^\p{L}\p{M}\s'’.-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim();

const clamp = (value: number, { min, max, step }: { min: number; max: number; step: number }) =>
  Math.min(max, Math.max(min, Math.round(value / step) * step));

const decode = (part: string) => {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
};

const nameToSlug = (name: string) => encodeURIComponent(name.replace(/ /g, '_'));
const slugToName = (slug: string) => decode(slug).replace(/_/g, ' ');

/** Short keys for the fields after the name; only values that differ from the defaults are written. */
const KEYS = {
  mahlas: 'm',
  language: 'l',
  historical: 'h',
  motto: 'b',
  layout: 'lay',
  tug: 'tug',
  arms: 'arms',
  shaftHeight: 'sh',
  weight: 'w',
  tilt: 't',
} as const satisfies Record<Exclude<keyof TughraShare, 'name'>, string>;

/**
 * The URL segment for a share: the name (spaces as `_`), then `~key=value` for each choice that
 * isn't the default, e.g. `Tuğrul_Sübekci~tug=swallowtail~arms=sun`. Null if there is no name.
 */
export function encodeShare(share: TughraShare): string | null {
  const name = cleanName(share.name);
  if (!name) return null;
  const fields: string[] = [];
  const mahlas = cleanName(share.mahlas, MAHLAS_MAX_LETTERS);
  if (mahlas) fields.push(`${KEYS.mahlas}=${nameToSlug(mahlas)}`);
  if (share.language !== DEFAULT_SHARE.language) fields.push(`${KEYS.language}=${share.language}`);
  if (share.historical) fields.push(`${KEYS.historical}=1`);
  if (!share.motto) fields.push(`${KEYS.motto}=0`);
  for (const key of ['layout', 'tug', 'arms'] as const) {
    if (share[key] !== DEFAULT_SHARE[key]) fields.push(`${KEYS[key]}=${share[key]}`);
  }
  for (const key of ['shaftHeight', 'weight', 'tilt'] as const) {
    const value = clamp(share[key], SHAPE_RANGES[key]);
    if (value !== DEFAULT_SHARE[key]) fields.push(`${KEYS[key]}=${value}`);
  }
  return [nameToSlug(name), ...fields].join('~');
}

const oneOf = <T extends string>(values: readonly T[], value: string | undefined, fallback: T): T =>
  values.includes(value as T) ? (value as T) : fallback;

const numberOr = (value: string | undefined, range: (typeof SHAPE_RANGES)[keyof typeof SHAPE_RANGES], fallback: number) => {
  const n = value === undefined || value === '' ? NaN : Number(value);
  return Number.isFinite(n) ? clamp(n, range) : fallback;
};

/** Reads a segment written by `encodeShare`. Unknown or invalid fields fall back to the defaults; null if there is no name. */
export function decodeShare(segment: string): TughraShare | null {
  // `~` may arrive percent-encoded; names can't contain it, so decoding first is safe.
  const [slug, ...rest] = decode(segment).split('~');
  const name = cleanName(slugToName(slug ?? ''));
  if (!name) return null;
  const fields = new Map<string, string>();
  for (const field of rest) {
    const at = field.indexOf('=');
    if (at > 0) fields.set(field.slice(0, at), field.slice(at + 1));
  }
  const get = (key: keyof typeof KEYS) => fields.get(KEYS[key]);
  return {
    name,
    mahlas: cleanName(slugToName(get('mahlas') ?? ''), MAHLAS_MAX_LETTERS),
    language: oneOf<SourceLanguage>(['tr', 'en'], get('language'), DEFAULT_SHARE.language),
    historical: get('historical') === '1',
    motto: get('motto') !== '0',
    layout: oneOf(['row', 'stacked'] as const, get('layout'), DEFAULT_SHARE.layout),
    tug: oneOf<TugStyle>(TUG_STYLES, get('tug'), DEFAULT_SHARE.tug),
    arms: oneOf<ArmStyle>(ARM_STYLES, get('arms'), DEFAULT_SHARE.arms),
    shaftHeight: numberOr(get('shaftHeight'), SHAPE_RANGES.shaftHeight, DEFAULT_SHARE.shaftHeight),
    weight: numberOr(get('weight'), SHAPE_RANGES.weight, DEFAULT_SHARE.weight),
    tilt: numberOr(get('tilt'), SHAPE_RANGES.tilt, DEFAULT_SHARE.tilt),
  };
}

/** The path of a shared tughra, e.g. `/tughra/Bilge~tug=stepped`. */
export const sharePath = (segment: string) => `/tughra/${segment}`;

/** True for a shared-tughra path (`/tughra/<anything>`), whose segment holds a name. */
export const isSharePath = (pathname: string) => /^\/tughra\/[^/]+\/?$/.test(pathname);

/** The same URL with a shared tughra's name replaced, so analytics never record it. */
export function redactShareUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (!isSharePath(parsed.pathname)) return url;
    parsed.pathname = '/tughra/shared';
    return parsed.toString();
  } catch {
    return url;
  }
}
