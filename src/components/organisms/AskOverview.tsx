import Link from 'next/link';
import { ArrowIcon } from '@/components/atoms/ArrowIcon';
import { DailyBars } from '@/components/atoms/DailyBars';
import { PageTitle } from '@/components/atoms/PageTitle';
import { adminDate } from '@/components/organisms/ChatTable';
import { chatsHref } from '@/components/organisms/ChatFilters';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { OVERVIEW_DAYS, OVERVIEW_PERIODS, type ChatSummary, type Overview } from '@/lib/admin/queries';

const percent = (share: number | null) => (share === null ? '—' : `${Math.round(share * 100)}%`);
const seconds = (ms: number | null) => (ms === null ? '—' : `${(ms / 1000).toFixed(1)} s`);
/** "7 Dec" from "2026-12-07". */
const shortDay = (day: string | undefined) =>
  day ? new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }) : '';
const chatHref = (chat: ChatSummary) => `/admin/chats/${encodeURIComponent(chat.id)}`;
const periodHref = (days: number) => (days === OVERVIEW_DAYS ? '/admin' : `/admin?days=${days}`);

/** How the chat count compares with the period before: "+12 on the 30 days before". */
export const chatsChange = ({ chats, previousChats, days }: Pick<Overview, 'chats' | 'previousChats' | 'days'>) => {
  const change = chats - previousChats;
  if (!change) return `Same as the ${days} days before`;
  return `${change > 0 ? '+' : '−'}${Math.abs(change)} on the ${days} days before`;
};

const Figure = ({ label, value, note }: { label: string; value: string; note: string }) => (
  <div className="flex flex-col gap-2 bg-card p-5">
    <dt className="font-mono text-xs tracking-[0.1em] text-faint uppercase">{label}</dt>
    <dd className="flex flex-col gap-1.5">
      <span className="font-serif text-4xl leading-none tracking-[-0.02em] text-heading">{value}</span>
      <span className="text-sm text-body">{note}</span>
    </dd>
  </div>
);

/** One flag for a chat that needs a look, the most serious first. */
const ChatFlag = ({ chat }: { chat: ChatSummary }) =>
  chat.failed ? <Badge variant="alert">Error</Badge> : chat.sentMessage ? <Badge variant="met">Message</Badge> : <Badge variant="tag">Fallback</Badge>;

const Bars = ({ title, rows }: { title: string; rows: { name: string; count: number }[] }) => {
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  const most = Math.max(1, ...rows.map((row) => row.count));
  return (
    <section aria-label={title} className="flex flex-col gap-4">
      <h2 className="font-mono text-xs tracking-[0.1em] text-faint uppercase">{title}</h2>
      {rows.length ? (
        <ul className="flex flex-col gap-3.5">
          {rows.map((row) => (
            <li key={row.name} className="flex flex-col gap-1.5">
              <span className="flex justify-between gap-4 font-mono text-xs">
                <span className="truncate text-strong">{row.name}</span>
                <span className="shrink-0 text-body">
                  {row.count} · {percent(row.count / total)}
                </span>
              </span>
              <span aria-hidden="true" className="block h-1.5 bg-line">
                <span className="block h-full bg-brand" style={{ width: `${(row.count / most) * 100}%` }} />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="font-mono text-xs text-faint">None yet.</p>
      )}
    </section>
  );
};

interface AskOverviewProps {
  overview: Overview;
  /** The latest chats that sent a message, needed a fallback or failed. */
  attention: ChatSummary[];
  /** The latest chats of all. */
  latest: ChatSummary[];
}

/**
 * The admin's front page: how Ask is doing over a period (7, 30 or 90 days, in the URL), what needs a look, which
 * models and tools answered, and the latest chats.
 */
export const AskOverview = ({ overview, attention, latest }: AskOverviewProps) => {
  const { days } = overview;
  const busiest = Math.max(0, ...overview.perDay.map((d) => d.chats));
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PageTitle>How Ask is doing</PageTitle>
        <nav aria-label="Period" className="flex gap-2">
          {OVERVIEW_PERIODS.map((period) => (
            <Button key={period} variant="chip" size="none" asChild data-active={period === days}>
              <Link href={periodHref(period)} aria-current={period === days ? 'page' : undefined}>
                {period} days
              </Link>
            </Button>
          ))}
        </nav>
      </div>

      <dl className="grid grid-cols-2 gap-px border border-line-strong bg-line lg:grid-cols-5">
        <Figure label="Chats" value={String(overview.chats)} note={chatsChange(overview)} />
        <Figure
          label="Questions"
          value={String(overview.questions)}
          note={overview.chats ? `${(overview.questions / overview.chats).toFixed(1)} a chat` : 'None yet'}
        />
        <Figure label="First word" value={seconds(overview.medianFirstWordMs)} note="Median, from the question" />
        <Figure label="Answered" value={percent(overview.answeredRate)} note={`${percent(overview.fallbackRate)} via a fallback`} />
        <Figure label="Messages" value={String(overview.messagesSent)} note="Sent to you" />
      </dl>

      <div className="grid gap-10 lg:grid-cols-3">
        <figure className="flex flex-col gap-3 lg:col-span-2">
          <figcaption className="font-mono text-xs tracking-[0.1em] text-faint uppercase">
            Chats per day · busiest {busiest}
          </figcaption>
          <DailyBars
            className="h-48"
            days={overview.perDay.map((d) => ({ day: d.day, value: d.chats }))}
            label={`Chats started per day, last ${days} days (UTC); the busiest day had ${busiest}`}
          />
          <div className="flex justify-between font-mono text-xs text-faint">
            <span>{shortDay(overview.perDay[0]?.day)}</span>
            <span>Today</span>
          </div>
        </figure>

        <section aria-labelledby="attention-heading" className="flex flex-col border border-strong self-start w-full">
          <h2 id="attention-heading" className="bg-strong px-4 py-3.5 font-mono text-xs tracking-[0.1em] text-page uppercase">
            Needs a look
          </h2>
          {attention.length ? (
            <ul>
              {attention.map((chat) => (
                <li key={chat.id} className="border-t border-line first:border-t-0">
                  <Link href={chatHref(chat)} className="flex flex-col gap-1.5 px-4 py-3 transition-colors hover:bg-surface">
                    <span className="flex items-center gap-2 font-mono text-xs text-faint">
                      <ChatFlag chat={chat} />
                      {adminDate(chat.lastMessageAt)}
                    </span>
                    <span className="line-clamp-2 text-sm text-heading">
                      {chat.firstQuestion ?? <span className="text-faint">No question kept</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-3 text-sm text-faint">Nothing: no errors, fallbacks or messages.</p>
          )}
          <Button variant="disclosure" size="none" asChild className="border-t border-line px-4 py-3">
            <Link href={chatsHref({ filter: 'attention' })}>All that need a look</Link>
          </Button>
        </section>
      </div>

      <div className="grid gap-10 md:grid-cols-2">
        <Bars title="Answered by" rows={overview.models.map((m) => ({ name: m.model, count: m.replies }))} />
        <Bars title="Tool calls" rows={overview.tools.map((t) => ({ name: t.tool, count: t.calls }))} />
      </div>

      <section aria-labelledby="latest-heading" className="flex flex-col">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-line-strong pb-3">
          <h2 id="latest-heading" className="font-serif text-2xl text-heading">
            Latest chats
          </h2>
          <Button variant="brand-link" size="none" asChild>
            <Link href="/admin/chats">
              All chats
              <ArrowIcon direction="right" />
            </Link>
          </Button>
        </div>
        {latest.length ? (
          <ul>
            {latest.map((chat) => (
              <li key={chat.id} className="border-b border-line">
                <Link
                  href={chatHref(chat)}
                  className="grid grid-cols-[7.5rem_minmax(0,1fr)_2.5rem] items-baseline gap-4 py-3 transition-colors hover:bg-surface"
                >
                  <span className="font-mono text-xs text-body">{adminDate(chat.lastMessageAt)}</span>
                  <span className="truncate text-[15px] text-heading">
                    {chat.firstQuestion ?? <span className="text-faint">No question kept</span>}
                  </span>
                  <span className="text-right font-mono text-xs text-body">{chat.country ?? '—'}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-3 font-mono text-xs text-faint">No chats yet.</p>
        )}
      </section>
    </div>
  );
};
