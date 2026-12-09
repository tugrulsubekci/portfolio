import { Card } from '@/components/ui/card';
import { ASK_TOOL_LABELS } from '@/data/stats';
import type { AskStats as AskStatsData } from '@/lib/agent/stats';
import { MIN_SAMPLES } from '@/lib/vitals/slo';

interface AskStatsProps {
  stats: AskStatsData;
}

const count = (n: number) => n.toLocaleString('en-GB');
const percent = (n: number) => `${Math.round(n * 100)}%`;
const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`;
const plural = (n: number, one: string, many = `${one}s`) => `${count(n)} ${n === 1 ? one : many}`;

/** One figure: a mono label, a big serif number (a dash with a reason when there's too little data), and a note. */
const Figure = ({ label, value, note }: { label: string; value: string | null; note: string }) => (
  <Card variant="stat" asChild>
    <div>
      <dt className="font-mono text-xs tracking-[0.1em] text-faint uppercase">{label}</dt>
      <dd className="flex flex-col gap-2">
        <span className="font-serif text-[44px] leading-none tracking-[-0.02em] text-heading">
          {value ?? (
            <>
              <span aria-hidden="true">—</span>
              <span className="sr-only">Not enough data</span>
            </>
          )}
        </span>
        <span className="text-sm text-body">{note}</span>
      </dd>
    </div>
  </Card>
);

/** A ruled list of names with how many replies each accounts for, and their share of all replies. */
const Breakdown = ({ heading, rows, replies, mono = false }: { heading: string; rows: { label: string; replies: number }[]; replies: number; mono?: boolean }) => (
  <div className="flex flex-col">
    <h3 className="border-b border-line-strong pb-3 font-mono text-xs tracking-[0.1em] text-faint uppercase">{heading}</h3>
    {rows.length ? (
      <ul>
        {rows.map((row) => (
          <li key={row.label} className="flex items-baseline justify-between gap-4 border-b border-line py-3.5">
            <span className={mono ? 'font-mono text-[13px] break-all text-strong' : 'text-[15px] text-strong'}>{row.label}</span>
            <span className="shrink-0 font-mono text-xs text-body">
              {plural(row.replies, 'reply', 'replies')}
              {replies > 0 && <span className="text-faint"> · {percent(row.replies / replies)}</span>}
            </span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="border-b border-line py-3.5 font-mono text-xs text-faint">None yet.</p>
    )}
  </div>
);

/**
 * The Ask agent on /stats: chats, how often it answered, how fast the first word came, messages sent, and which tools
 * and models the replies used. Only totals: no question, answer or country is ever shown.
 */
export const AskStats = ({ stats }: AskStatsProps) => {
  const waiting = `Needs ${MIN_SAMPLES} replies (${count(stats.replies)} so far)`;
  return (
    <div className="mt-4 flex flex-col gap-12">
      <dl className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4">
        <Figure label="Chats" value={count(stats.chats)} note={`${plural(stats.questions, 'question')} in ${stats.windowDays} days`} />
        <Figure
          label="Answered"
          value={stats.answeredShare === null ? null : percent(stats.answeredShare)}
          note={stats.answeredShare === null ? waiting : 'of finished replies, the rest were errors'}
        />
        <Figure
          label="First word"
          value={stats.firstWordP75 === null ? null : seconds(stats.firstWordP75)}
          note={stats.firstWordP75 === null ? waiting : 'p75, from the question to the first word'}
        />
        <Figure label="Messages" value={count(stats.messagesSent)} note="sent to Tugrul, each one approved by the visitor" />
      </dl>
      <div className="grid gap-10 md:grid-cols-2 md:gap-8">
        <Breakdown
          heading="Tools used"
          replies={stats.replies}
          rows={stats.tools.map((tool) => ({ label: ASK_TOOL_LABELS[tool.name] ?? tool.name, replies: tool.replies }))}
        />
        <Breakdown
          heading="Answered by"
          replies={stats.replies}
          mono
          rows={stats.models.map((model) => ({ label: model.name, replies: model.replies }))}
        />
      </div>
    </div>
  );
};
