import { Badge } from '@/components/ui/badge';
import type { ChatRun } from '@/lib/admin/queries';

const OUTCOME_TEXT: Record<ChatRun['outcome'], string> = {
  done: 'Done',
  paused: 'Waited for Send',
  error: 'Error',
  failed: 'Failed',
  cancelled: 'Stopped',
};

const APPROVAL_TEXT = { sent: 'Sent', declined: 'Don’t send', 'over-limit': 'Over the daily limit' } as const;

const ms = (n: number) => (n < 1000 ? `${n} ms` : `${(n / 1000).toFixed(1)} s`);

/** How one Ask reply was made: every model tried (and why one failed), the tools, the timings, how it ended. */
export const RunDetails = ({ run }: { run: ChatRun }) => (
  <details className="group border-l-2 border-line pl-3 text-sm text-subtle">
    <summary className="flex min-h-9 cursor-pointer list-none flex-wrap items-center gap-2 font-mono text-xs marker:hidden">
      <Badge variant={run.outcome === 'error' || run.outcome === 'failed' ? 'alert' : 'tag'}>{OUTCOME_TEXT[run.outcome]}</Badge>
      {run.approval && <Badge variant={run.approval === 'sent' ? 'met' : 'tag'}>{APPROVAL_TEXT[run.approval]}</Badge>}
      <span>{run.answeredBy ?? 'no model answered'}</span>
      <span className="text-faint">
        {run.firstWordMs !== null ? `first word ${ms(run.firstWordMs)} · ` : ''}total {ms(run.totalMs)}
      </span>
      <span className="text-brand group-open:hidden">Details</span>
    </summary>
    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-xs">
      {run.models.map((call, i) => (
        <div key={i} className="contents">
          <dt className="text-faint">Model {i + 1}</dt>
          <dd className={call.error ? 'text-danger' : 'text-body'}>
            {call.model} · {ms(call.ms)}
            {call.firstTokenMs !== undefined && ` · first token ${ms(call.firstTokenMs)}`}
            {call.inputTokens !== undefined && ` · ${call.inputTokens} in / ${call.outputTokens ?? 0} out tokens`}
            {call.error && ` · failed: ${call.error}`}
          </dd>
        </div>
      ))}
      <dt className="text-faint">Tools</dt>
      <dd className="text-body">{run.tools.length ? run.tools.join(', ') : 'none'}</dd>
      {run.error && (
        <>
          <dt className="text-faint">Error</dt>
          <dd className="text-danger">{run.error}</dd>
        </>
      )}
    </dl>
  </details>
);
