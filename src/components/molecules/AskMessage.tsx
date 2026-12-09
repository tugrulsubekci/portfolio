'use client';

import { CheckIcon } from 'lucide-react';
import { type DynamicToolUIPart, type UIMessage, getToolOrDynamicToolName, isToolUIPart } from 'ai';
import Link from 'next/link';
import { Fragment, type ReactNode, useState } from 'react';
import { ArrowIcon } from '@/components/atoms';
import { Button } from '@/components/ui/button';
import type { MakeTughraOutput, SendMessageOutput, WriteRunesOutput } from '@/lib/agent/tools';
import { type Inline, parseReply } from '@/lib/agent/markdown';
import { orkhonFont } from '@/lib/fonts';
import { drawTughraForName, shareToTextOptions } from '@/lib/tughra';
import { TughraFigure } from './TughraFigure';

const InlineText = ({ inlines }: { inlines: Inline[] }) =>
  inlines.map((inline, i) => {
    if ('bold' in inline) return <strong key={i} className="font-medium text-strong">{inline.bold}</strong>;
    if ('link' in inline) {
      const className = 'text-brand underline underline-offset-4 hover:text-brand-hover';
      return inline.internal ? (
        <Link key={i} href={inline.href} className={className}>
          {inline.link}
        </Link>
      ) : (
        <a key={i} href={inline.href} className={className} target="_blank" rel="noopener noreferrer nofollow">
          {inline.link}
        </a>
      );
    }
    return <Fragment key={i}>{inline.text}</Fragment>;
  });

/** A reply's text: paragraphs, lists, bold and links, rendered as React (never as HTML). */
export const ReplyText = ({ text }: { text: string }) =>
  parseReply(text).map((block, i) =>
    block.type === 'p' ? (
      <p key={i}>
        <InlineText inlines={block.inlines} />
      </p>
    ) : (
      <ul key={i} className="list-disc pl-5">
        {block.items.map((item, j) => (
          <li key={j}>
            <InlineText inlines={item} />
          </li>
        ))}
      </ul>
    ),
  );

const parse = <T,>(output: unknown): T | null => {
  try {
    return typeof output === 'string' ? (JSON.parse(output) as T) : (output as T);
  } catch {
    return null;
  }
};

/** A step the agent took: a check once it is done. */
const Status = ({ done = false, children }: { done?: boolean; children: ReactNode }) => (
  <p className="flex items-center gap-1.5 font-mono text-xs text-faint">
    {done && <CheckIcon aria-hidden className="size-3.5 shrink-0 text-brand" />}
    {children}
  </p>
);

/** Copies text to the clipboard, and says so for a moment. */
function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="disclosure"
      aria-label={copied ? 'Copied' : label}
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        });
      }}
    >
      {copied ? 'Copied' : 'Copy'}
    </Button>
  );
}

/** The visitor's answer to a message the agent wants to send: Send or Don't send. */
export type ApprovalHandler = (approvalId: string, approved: boolean) => void;

/** Where a message to Tugrul stands, from the visitor's answer and the tool's result. */
function messageStatus(part: DynamicToolUIPart): { text: string; done?: boolean } | null {
  if (part.approval?.approved === false) return { text: 'Not sent' };
  if (part.state === 'approval-responded') return { text: 'Sending…' };
  if (part.state === 'output-error') return { text: 'It couldn’t be sent. Try the contact links instead.' };
  if (part.state === 'output-available') {
    return parse<SendMessageOutput>(part.output)?.sent
      ? { text: 'Sent to Tugrul', done: true }
      : { text: 'It couldn’t be sent. Try the contact links instead.' };
  }
  return null;
}

/** A message the agent wants to send Tugrul, as he would get it, with Send and Don't send until the visitor answers. */
function MessageCard({ part, onApproval }: { part: DynamicToolUIPart; onApproval?: ApprovalHandler }) {
  const input = (part.input ?? {}) as { message?: string; name?: string; email?: string };
  if (!input.message) return <Status>Writing a message…</Status>;
  const status = messageStatus(part);
  const asking = part.state === 'approval-requested';
  return (
    <figure className="border border-line-strong bg-surface">
      <figcaption className="border-b border-line px-4 py-2 font-mono text-xs text-faint">Message to Tugrul</figcaption>
      <blockquote className="px-4 py-3 text-[15px] leading-[1.6] whitespace-pre-wrap text-strong">{input.message}</blockquote>
      <p className="px-4 pb-3 font-mono text-xs text-faint">
        From {input.name ?? 'you'}
        {input.email ? ` · replies to ${input.email}` : null}
      </p>
      {asking && part.approval ? (
        <div className="grid grid-cols-2 gap-2 border-t border-line p-2" role="group" aria-label="Send this message?">
          <Button variant="choice" onClick={() => onApproval?.(part.approval!.id, true)} disabled={!onApproval}>
            Send to Tugrul
          </Button>
          <Button variant="choice" onClick={() => onApproval?.(part.approval!.id, false)} disabled={!onApproval}>
            Don&rsquo;t send
          </Button>
        </div>
      ) : (
        status && (
          <div className="border-t border-line px-4 py-2" role="status">
            <Status done={status.done}>{status.text}</Status>
          </div>
        )
      )}
    </figure>
  );
}

/** What a tool call shows in the chat: a status line while it runs, and its result where it has one to show. */
export function ToolResult({ part, onApproval }: { part: DynamicToolUIPart; onApproval?: ApprovalHandler }) {
  const name = getToolOrDynamicToolName(part);
  if (name === 'send_message') return <MessageCard part={part} onApproval={onApproval} />;
  if (part.state === 'output-error') return <Status>That didn&rsquo;t work. Try asking again.</Status>;
  const done = part.state === 'output-available';
  const input = (part.input ?? {}) as Record<string, string>;

  switch (name) {
    case 'make_tughra': {
      const result = done ? parse<MakeTughraOutput & { error?: string }>(part.output) : null;
      if (!result?.share) return <Status done={done}>{done ? 'No tughra this time.' : 'Drawing a tughra…'}</Status>;
      const label = `${result.share.name} as a tughra in Orkhon runes`;
      return (
        <figure className="border border-line bg-surface p-4">
          <TughraFigure drawing={drawTughraForName(result.share.name, shareToTextOptions(result.share))} label={label} className="h-56 w-full text-strong" />
          <figcaption className="mt-3">
            <Link href={new URL(result.url).pathname} className="group inline-flex items-center gap-2 text-sm font-medium text-brand hover:text-brand-hover">
              Change it in the tughra maker
              <ArrowIcon />
            </Link>
          </figcaption>
        </figure>
      );
    }
    case 'write_runes': {
      const result = done ? parse<WriteRunesOutput>(part.output) : null;
      if (!result?.runes) return <Status>Writing runes…</Status>;
      return (
        <figure className={`${orkhonFont.variable} border border-line-strong bg-media`}>
          <p dir="rtl" lang="otk" className="px-4 py-5 text-center font-orkhon text-3xl leading-normal tracking-wide text-brand">
            {result.runes}
          </p>
          <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-line-strong px-4 py-2">
            <span className="font-mono text-xs text-body">{result.text} in Orkhon runes</span>
            <span className="flex items-center gap-4">
              <CopyButton text={result.runes} label={`Copy ${result.text} in runes`} />
              <Button variant="disclosure" asChild>
                <Link href="/tughra" className="group">
                  Open in /tughra
                  <ArrowIcon />
                </Link>
              </Button>
            </span>
          </figcaption>
        </figure>
      );
    }
    case 'search_site':
      return (
        <Status done={done}>
          {done ? 'Searched' : 'Searching'} the site for &ldquo;{input.query}&rdquo;
        </Status>
      );
    case 'read_post':
      return <Status done={done}>{done ? 'Read' : 'Reading'} a post</Status>;
    case 'get_project':
      return (
        <Status done={done}>
          {done ? 'Looked up' : 'Looking up'} {input.title}
        </Status>
      );
    default:
      return null;
  }
}

interface AskMessageProps {
  message: UIMessage;
  /** Answers a message the agent wants to send (the panel passes `addToolApprovalResponse`). */
  onApproval?: ApprovalHandler;
  /** Who asked, for screen readers: "You" in the Ask panel, "Visitor" on the owner's dashboard. */
  userLabel?: string;
}

/** One message in the Ask panel: the visitor's on the right, the assistant's text and tool results on the left. */
export function AskMessage({ message, onApproval, userLabel = 'You' }: AskMessageProps) {
  if (message.role === 'user') {
    const text = message.parts.map((part) => (part.type === 'text' ? part.text : '')).join('');
    return (
      <li className="ml-10 self-end border border-line bg-surface px-3 py-2.5 text-[15px] leading-[1.55] text-strong">
        <span className="sr-only">{userLabel}: </span>
        {text}
      </li>
    );
  }
  return (
    <li className="mr-4 flex flex-col gap-3 text-[15px] leading-[1.65] text-body">
      <span className="sr-only">Assistant: </span>
      {message.parts.map((part, i) => {
        if (part.type === 'text') return <div key={i} className="flex flex-col gap-3">{<ReplyText text={part.text} />}</div>;
        if (isToolUIPart(part) && part.type === 'dynamic-tool') return <ToolResult key={i} part={part} onApproval={onApproval} />;
        return null;
      })}
    </li>
  );
}
