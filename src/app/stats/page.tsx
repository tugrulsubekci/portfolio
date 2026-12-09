import type { Metadata } from 'next';
import { PolicySection, StatsSummary } from '@/components/molecules';
import { AskStats, DeviceShares, SloBoard, VitalsTable } from '@/components/organisms';
import { ArchiveTemplate } from '@/components/templates';
import { profile } from '@/data/profile';
import {
  askStatsSection,
  byDeviceSection,
  byPageSection,
  methodSection,
  sloSection,
  statsDescription,
  statsLede,
  statsTitle,
} from '@/data/stats';
import { EMPTY_ASK_STATS, loadAskStats, type AskStats as AskStatsData } from '@/lib/agent/stats';
import { SITE_URL } from '@/lib/site';
import { getDb } from '@/lib/vitals/neon';
import { EMPTY_STATS, loadStats, type StatsData } from '@/lib/vitals/queries';
import { ROUTE_LABELS } from '@/lib/vitals/routes';
import { SLO_WINDOW_DAYS } from '@/lib/vitals/slo';

/** Rebuilt at most hourly from the database; the rollups only change daily. */
export const revalidate = 3600;

export const metadata: Metadata = {
  title: statsTitle,
  description: statsDescription,
  openGraph: {
    title: `${statsTitle} | ${profile.name}`,
    description: statsDescription,
    url: `${SITE_URL}/stats`,
    type: 'website',
  },
  alternates: { canonical: `${SITE_URL}/stats` },
};

const DEVICE_LABELS = { mobile: 'Phone', tablet: 'Tablet', desktop: 'Desktop' } as const;

/** Without a database (local, CI) or if it's unreachable, render the empty state rather than fail. */
async function getStats(): Promise<StatsData> {
  const db = getDb();
  if (!db) return EMPTY_STATS;
  try {
    return await loadStats(db);
  } catch (error) {
    console.error('Loading /stats failed', error);
    return EMPTY_STATS;
  }
}

/** Like getStats: the Ask totals, or none without a database. */
async function getAskStats(): Promise<AskStatsData> {
  const db = getDb();
  if (!db) return EMPTY_ASK_STATS;
  try {
    return await loadAskStats(db);
  } catch (error) {
    console.error('Loading the Ask stats failed', error);
    return EMPTY_ASK_STATS;
  }
}

const Collecting = () => (
  <p className="font-mono text-xs text-faint">Collecting data: numbers appear after the first page views.</p>
);

export default async function StatsPage() {
  const [stats, askStats] = await Promise.all([getStats(), getAskStats()]);
  const renderedAt = new Date();

  return (
    <ArchiveTemplate
      title="Site stats"
      kicker={`Stats · Last ${SLO_WINDOW_DAYS} days`}
      lede={statsLede}
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Stats' }]}
      backLink={{ href: '/', label: profile.name }}
      actions={<StatsSummary overall={stats.overall} views={stats.views} />}
    >
      <div className="flex flex-col gap-14">
        <PolicySection {...sloSection}>
          <SloBoard overall={stats.overall} trend={stats.trend} />
        </PolicySection>

        <div className="grid gap-14 lg:grid-cols-5 lg:gap-12">
          <div className="lg:col-span-3">
            <PolicySection {...byPageSection}>
              {stats.byRoute.length ? (
                <VitalsTable
                  caption={`p75 by page, last ${SLO_WINDOW_DAYS} days`}
                  rowHeading="Page"
                  rows={stats.byRoute.map((row) => ({ ...row, label: ROUTE_LABELS[row.key] }))}
                />
              ) : (
                <Collecting />
              )}
            </PolicySection>
          </div>
          <div className="lg:col-span-2">
            <PolicySection {...byDeviceSection}>
              {stats.byDevice.length ? (
                <DeviceShares rows={stats.byDevice.map((row) => ({ ...row, label: DEVICE_LABELS[row.key] }))} />
              ) : (
                <Collecting />
              )}
            </PolicySection>
          </div>
        </div>

        <div className="bg-surface p-6 md:p-8">
          <PolicySection {...askStatsSection}>
            <AskStats stats={askStats} />
          </PolicySection>
        </div>

        <PolicySection {...methodSection}>
          <p className="font-mono text-xs text-faint">
            Rendered{' '}
            <time dateTime={renderedAt.toISOString()}>
              {renderedAt.toLocaleString('en-GB', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
                timeZone: 'UTC',
              })}{' '}
              UTC
            </time>
          </p>
        </PolicySection>
      </div>
    </ArchiveTemplate>
  );
}
