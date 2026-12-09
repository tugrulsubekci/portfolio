import { VitalValue, type VitalsTableRow } from '@/components/organisms/VitalsTable';
import { SLO_METRICS } from '@/lib/vitals/slo';

interface DeviceSharesProps {
  /** One row per device, with its views and p75s. */
  rows: VitalsTableRow[];
}

const percent = (share: number) => `${Math.round(share * 100)}%`;

/** /stats by device: each device's share of the views as a bar, then its p75s in rated cells. */
export const DeviceShares = ({ rows }: DeviceSharesProps) => {
  const total = rows.reduce((sum, row) => sum + row.views, 0) || 1;
  return (
    <ul className="flex flex-col">
      {rows.map((row) => (
        <li key={row.label} className="flex flex-col gap-2.5 border-b border-line py-4 first:pt-0">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[15px] text-strong">{row.label}</span>
            <span className="font-mono text-xs text-body">
              {row.views.toLocaleString('en-GB')} views · {percent(row.views / total)}
            </span>
          </div>
          <span aria-hidden="true" className="block h-2 bg-line">
            <span className="block h-full bg-heading" style={{ width: percent(row.views / total) }} />
          </span>
          <dl className="grid grid-cols-3 gap-1">
            {SLO_METRICS.map((metric) => (
              <div key={metric} className="flex flex-col gap-1">
                <dt className="font-mono text-[11px] tracking-[0.1em] text-faint">{metric}</dt>
                <dd>
                  <VitalValue metric={metric} summary={row.metrics[metric]} stacked />
                </dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ul>
  );
};
