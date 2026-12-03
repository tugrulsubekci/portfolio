export interface SparklineGeometry {
  /** SVG path for the series, or '' with fewer than two points. */
  line: string;
  /** y of the threshold line. */
  thresholdY: number;
}

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * Lays a series out in a `width` × `height` box, with the threshold always in range so the line
 * reads against it. Higher values sit higher. `pad` keeps strokes inside the box.
 */
export function sparkline(values: number[], threshold: number, width: number, height: number, pad = 2): SparklineGeometry {
  const max = Math.max(threshold * 1.25, ...values);
  const y = (value: number) => round(pad + (1 - value / max) * (height - pad * 2));
  const x = (i: number) => round(pad + (values.length > 1 ? i / (values.length - 1) : 0) * (width - pad * 2));
  const line = values.length > 1 ? values.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ') : '';
  return { line, thresholdY: y(threshold) };
}
