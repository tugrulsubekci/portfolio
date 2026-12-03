import { z } from 'zod';
import { CONNECTIONS, DEVICES, MAX_VALUE, METRIC_NAMES, NAV_TYPES } from './metrics';
import { ROUTES } from './routes';

/** Largest beacon body accepted, in bytes. A real one is about 250. */
export const MAX_BODY_BYTES = 2048;

/** Server-side validation of a beacon. Server-only: keeps zod out of the client bundle. */
export const beaconSchema = z
  .strictObject({
    route: z.enum(ROUTES),
    device: z.enum(DEVICES),
    connection: z.enum(CONNECTIONS).optional(),
    navType: z.enum(NAV_TYPES).optional(),
    metrics: z
      .array(z.strictObject({ name: z.enum(METRIC_NAMES), value: z.number().nonnegative() }))
      .min(1)
      .max(METRIC_NAMES.length),
  })
  .superRefine(({ metrics }, ctx) => {
    const seen = new Set<string>();
    metrics.forEach(({ name, value }, i) => {
      if (seen.has(name)) ctx.addIssue({ code: 'custom', path: ['metrics', i, 'name'], message: `Duplicate ${name}` });
      if (value > MAX_VALUE[name])
        ctx.addIssue({ code: 'custom', path: ['metrics', i, 'value'], message: `${name} above ${MAX_VALUE[name]}` });
      seen.add(name);
    });
  });
