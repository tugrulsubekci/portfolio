import { describe, expect, it } from 'vitest';
import { ARM_STYLES, DEFAULT_OPTIONS, drawTughra, MIN_SHAFT_GAP, TUG_STYLES } from './draw';
import { toSvg } from './svg';
import { drawTughraForName, nameToWords } from './text';

const NUMBER_OR_COMMAND = /^(?:[MLQZ]|-?\d+(?:\.\d+)?)$/;
const wellFormed = (d: string) => d.split(/(?=[MLQZ])|\s/).flatMap((t) => t.match(/[MLQZ]|-?[\d.]+/g) ?? []).every((t) => NUMBER_OR_COMMAND.test(t));

describe('nameToWords', () => {
  it('spells each word with the Orkhon writer, in reading order', () => {
    expect(nameToWords('Tuğrul Sübekci')).toEqual([
      ['T1', 'O', 'G1', 'R1', 'O', 'L1'],
      ['S2', 'OE', 'B2', 'A', 'EK', 'C', 'I'],
    ]);
  });
});

describe('drawTughra', () => {
  it('draws nothing for an empty name', () => {
    expect(drawTughra([]).paths).toEqual([]);
    expect(drawTughraForName('  ').paths).toEqual([]);
  });

  it('gives every word up to three shafts in one row, later words shorter', () => {
    const { shafts } = drawTughraForName('Tuğrul Sübekci', { layout: 'row' });
    expect(shafts).toHaveLength(6);
    const heights = [...new Set(shafts.map((s) => s.top))].sort((a, b) => a - b);
    expect(heights).toEqual([-DEFAULT_OPTIONS.shaftHeight, -DEFAULT_OPTIONS.shaftHeight * 0.72]);
  });

  it('gives only the first word shafts when stacked', () => {
    expect(drawTughraForName('Tuğrul Sübekci', { layout: 'stacked' }).shafts).toHaveLength(3);
  });

  it.each(['Elif', 'Oğuz', 'Bilge Kağan', 'Mehmet Ali Yılmaz', 'Tuğrul Sübekci'])('keeps the shafts of %s apart', (name) => {
    const xs = drawTughraForName(name).shafts.map((s) => s.x).sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1]).toBeGreaterThanOrEqual(MIN_SHAFT_GAP);
  });

  it('grows taller with the shaft height', () => {
    const short = drawTughraForName('Tuğrul', { shaftHeight: 150 }).viewBox[3];
    const tall = drawTughraForName('Tuğrul', { shaftHeight: 400 }).viewBox[3];
    expect(tall - short).toBeCloseTo(250, -1);
  });

  it.each(TUG_STYLES.flatMap((tug) => ARM_STYLES.map((arms) => [tug, arms] as const)))('draws %s tuğs with %s arms', (tug, arms) => {
    const drawing = drawTughraForName('Tuğrul Sübekci', { tug, arms, tilt: 5 });
    expect(drawing.viewBox.every(Number.isFinite)).toBe(true);
    expect(drawing.paths.length).toBeGreaterThan(0);
    for (const p of drawing.paths) expect(wellFormed(p.d)).toBe(true);
  });
});

describe('mahlas', () => {
  const box = (v: readonly number[]) => ({ right: v[0] + v[2], top: v[1] });

  it('adds small runes to the right of the shafts, above the name', () => {
    const plain = drawTughraForName('Tuğrul Sübekci');
    const signed = drawTughraForName('Tuğrul Sübekci', { mahlas: 'Bilge' });
    expect(signed.paths).not.toEqual(plain.paths);
    expect(box(signed.viewBox).right).toBeGreaterThan(Math.max(...plain.shafts.map((s) => s.x)));
    expect(signed.viewBox[1]).toBe(plain.viewBox[1]);
    expect(signed.shafts).toEqual(plain.shafts);
  });

  it('draws nothing extra for a blank mahlas', () => {
    expect(drawTughraForName('Tuğrul', { mahlas: '  ' })).toEqual(drawTughraForName('Tuğrul'));
  });

  it('keeps clear of tilted shafts', () => {
    const tilted = drawTughraForName('Tuğrul', { tilt: 10, mahlas: 'Adli Bilge Kağan' });
    const straight = drawTughraForName('Tuğrul', { tilt: 0, mahlas: 'Adli Bilge Kağan' });
    expect(box(tilted.viewBox).right).toBeGreaterThan(box(straight.viewBox).right);
  });
});

describe('toSvg', () => {
  it('writes a standalone, titled SVG in one colour', () => {
    const svg = toSvg(drawTughraForName('Tuğrul'), { color: '#1b1a18', title: 'Tuğrul <seal>' });
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" viewBox="[-\d ]+" role="img"><title>Tuğrul &lt;seal><\/title>/);
    expect(svg).toContain('stroke="#1b1a18"');
    expect(svg).not.toContain('currentColor');
  });
});
