import type { Metric } from 'web-vitals';
import { CONNECTIONS, NAV_TYPES, deviceFor, type Connection, type Device, type MetricName, type NavType } from './metrics';
import type { Route } from './routes';

/** What the browser sends to `/api/vitals` for one page view. Validated by `beaconSchema`. */
export interface Beacon {
  route: Route;
  device: Device;
  connection?: Connection;
  navType?: NavType;
  metrics: { name: MetricName; value: number }[];
}

export interface BeaconContext {
  viewportWidth: number;
  /** `navigator.connection?.effectiveType`, when the browser has it. */
  effectiveType?: string;
}

const isOneOf = <T extends string>(list: readonly T[], value: string | undefined): value is T =>
  value !== undefined && (list as readonly string[]).includes(value);

/** Milliseconds are rounded to whole numbers; CLS keeps four decimals. */
const roundValue = (name: MetricName, value: number) =>
  name === 'CLS' ? Math.round(value * 10_000) / 10_000 : Math.round(value);

/** Builds the beacon body: no identifiers, only the route template, device class and the metric values. */
export function buildBeacon(
  route: Route,
  metrics: Pick<Metric, 'name' | 'value' | 'navigationType'>[],
  context: BeaconContext,
): Beacon {
  const navType = metrics[0]?.navigationType;
  return {
    route,
    device: deviceFor(context.viewportWidth),
    ...(isOneOf(CONNECTIONS, context.effectiveType) ? { connection: context.effectiveType } : {}),
    ...(isOneOf(NAV_TYPES, navType) ? { navType } : {}),
    metrics: metrics.map(({ name, value }) => ({ name, value: roundValue(name, value) })),
  };
}
