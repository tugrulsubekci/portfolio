import type { LetterId } from '@/lib/orkhon';

/** Runes are drawn on a grid 8 units tall: x runs right, y runs down, 0 is the top of the line. */
export const RUNE_HEIGHT = 8;

/**
 * One Orkhon letter drawn as strokes along the centre lines of its letterform, so the tughra can
 * give every stroke the same, adjustable weight.
 */
export interface RuneSkeleton {
  /** Advance width in rune units. */
  width: number;
  /** SVG path data in rune units, `M`, `L` and `Q` only. Ends may overshoot the box by half a stroke. */
  strokes: readonly string[];
}

/**
 * Traced over Noto Sans Old Turkic: each stroke follows the middle of the font's stroke, with x
 * narrowed to 72% of the font's proportions so long names stay compact. Check changes against the
 * font in the `Atoms/RuneSkeleton` story.
 */
export const RUNES = {
  A: { width: 5, strokes: ['M4.75 2.4L2.4 0L2.4 8L0.1 5.5'] },
  I: { width: 3, strokes: ['M2.75 2.4L0.4 0L0.4 8'] },
  O: { width: 2.3, strokes: ['M0.35 0L0.35 1.5Q0.35 2.6 1.95 4Q0.35 5.4 0.35 6.5L0.35 8'] },
  OE: { width: 3.4, strokes: ['M0.4 0L0.4 8', 'M0.8 0L3.2 4.4L3.2 0'] },

  B1: { width: 4.2, strokes: ['M2.05 0L2.05 1.5Q2.05 2.3 2.9 3.1Q3.85 4.1 3.85 5.3Q3.85 7.65 2.1 7.65Q0.4 7.65 0.4 5.5Q0.4 4.4 0.75 3.65'] },
  B2: { width: 4.2, strokes: ['M0.2 8L4 2.9L2.1 0L0.2 2.9L4 8'] },
  D1: { width: 4.4, strokes: ['M0.5 0L1.85 2L0.15 4L1.85 6L0.5 8', 'M2.8 0L4.15 2L2.45 4L4.15 6L2.8 8'] },
  D2: { width: 4.6, strokes: ['M0.6 0L4.2 8', 'M4.1 0L0.4 8'] },
  G1: { width: 5.3, strokes: ['M0.25 0.1Q3.05 2.5 0.3 4.9', 'M5.05 0.1Q2.25 2.5 5.1 4.8', 'M2.7 3.8L2.7 8'] },
  G2: { width: 3.5, strokes: ['M3.4 1.7L2.2 0Q-1.9 3.9 2.5 7.8', 'M0.9 2.5L3.1 4.7'] },
  Y1: { width: 3.4, strokes: ['M0.45 7.9L0.45 0.1Q2.2 0.8 2.85 2.5Q3.25 4 2.85 5.5Q2.2 7.2 0.45 7.9'] },
  // B1 upside down.
  Y2: { width: 4.2, strokes: ['M2.05 8L2.05 6.5Q2.05 5.7 2.9 4.9Q3.85 3.9 3.85 2.7Q3.85 0.35 2.1 0.35Q0.4 0.35 0.4 2.5Q0.4 3.6 0.75 4.35'] },
  L1: { width: 2.9, strokes: ['M2.55 0L2.55 8', 'M0.25 5.5L2.55 7.7'] },
  L2: { width: 3.7, strokes: ['M0.55 0.15L1.85 2.9L3.35 0.15', 'M1.85 2.9L1.85 8'] },
  N1: { width: 2.9, strokes: ['M0.3 0.1Q4.68 4 0.35 7.9'] },
  N2: { width: 5.3, strokes: ['M2.65 0L2.65 8', 'M0.35 8L0.35 4L2.65 5.75', 'M2.65 2.3L4.95 3.95L4.95 0'] },
  R1: { width: 3.6, strokes: ['M3.25 0L3.25 8', 'M0.35 0.05Q1.7 2.4 0.55 4.7L3.25 2.55'] },
  R2: { width: 4.7, strokes: ['M0.3 2L1.35 0.55L2.45 1.95L3.45 0.55L4.45 2', 'M2.5 1.95L2.5 8'] },
  S1: { width: 3.3, strokes: ['M1.05 0.15Q0.35 0.7 0.35 2Q0.35 3.2 1.3 4L2.3 4.8Q2.9 5.4 2.85 6.5Q2.85 7.3 2.5 8', 'M3.2 1.1Q2.2 1 1.85 4.2'] },
  S2: { width: 1, strokes: ['M0.5 0L0.5 8'] },
  T1: { width: 4.5, strokes: ['M0.3 2.35L2.25 0.5L4.2 2.35', 'M2.25 0.5L2.25 3.9', 'M2.25 3.9L3.85 5.5L2.25 7.6L0.65 5.5L2.25 3.9'] },
  T2: { width: 3.6, strokes: ['M0.35 0L0.35 8', 'M0.35 5.3L3.1 3.35Q2.22 5.9 3.25 8'] },

  // T2 mirrored.
  AQ: { width: 3.6, strokes: ['M3.25 0L3.25 8', 'M3.25 5.3L0.5 3.35Q1.38 5.9 0.35 8'] },
  IQ: { width: 3.7, strokes: ['M3.3 0L0.35 4L3.3 8', 'M3.3 0L3.3 8'] },
  OQ: { width: 4.7, strokes: ['M2.35 0L2.35 8', 'M0.05 5.15Q1.9 5.1 2.35 8', 'M4.65 5.15Q2.8 5.1 2.35 8'] },
  EK: { width: 3, strokes: ['M0.2 0L2.8 1.8', 'M0.2 2.9L2.8 4.6', 'M2.8 1.8L2.8 8'] },
  OEK: { width: 3.5, strokes: ['M3.15 1.9L3.15 0.47L0.35 0.47L0.35 8', 'M0.35 4.05L3.15 4.05L3.15 8'] },

  C: { width: 3.8, strokes: ['M1.9 0L1.9 4.6', 'M0.2 8L1.9 4.6L3.6 8'] },
  M: { width: 5.8, strokes: ['M2.6 0.2L5.4 4L2.6 7.8', 'M0.05 1.77L3.72 6.32', 'M0.05 6.23L3.72 1.68'] },
  P: { width: 2.9, strokes: ['M0.25 2.45L2.5 0.2L2.5 8'] },
  SH: { width: 3.65, strokes: ['M0.4 0.15L1.9 2.9L3.35 0.15', 'M1.9 2.9L1.9 8', 'M0.1 4.5L3.5 4.5'] },
  Z: { width: 5.1, strokes: ['M2.55 0L2.55 8', 'M0.35 8L0.35 4L4.75 4L4.75 0'] },
  NG: { width: 2.8, strokes: ['M0.15 2.5L2.5 4.7', 'M2.5 0L2.5 8'] },

  // An open ring with three dots; the ring is a polyline along an ellipse.
  NT: {
    width: 5.4,
    strokes: [
      'M0.95 1.57L0.59 2.45L0.4 3.46L0.4 4.51L0.58 5.52L0.94 6.41L1.43 7.1L2.03 7.54L2.68 7.7L3.33 7.56L3.93 7.13L4.44 6.45L4.8 5.58L4.99 4.57L5 3.53L4.82 2.51L4.48 1.62',
      'M2.05 3.22L2.05 3.62',
      'M3.38 3.12L3.38 3.52',
      'M2.7 4.77L2.7 5.17',
    ],
  },
  NC: { width: 2.45, strokes: ['M0.35 0L0.35 0.9Q0.35 1.8 2.1 2.95L0.6 4L2.1 5.05Q0.35 6.2 0.35 7.1L0.35 8'] },
  NY: { width: 2.6, strokes: ['M0.25 0.25Q2.5 1 2.5 2.8Q2.5 3.5 2.15 4Q2.5 4.5 2.5 5.2Q2.5 7 0.25 7.75', 'M0.95 3L2 4L0.95 5'] },
  LT: { width: 4.45, strokes: ['M0.35 8L0.35 0.1L2.2 2.7L4.1 0.1L4.1 8'] },
} as const satisfies Record<LetterId, RuneSkeleton>;

/** The two dots of the word separator ⁚, as strokes. */
export const SEPARATOR: RuneSkeleton = { width: 0.8, strokes: ['M0.4 1L0.4 1.4', 'M0.4 6.6L0.4 7'] };
