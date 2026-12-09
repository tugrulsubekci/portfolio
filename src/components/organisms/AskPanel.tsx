'use client';

// Must stay the first import (see the file).
import '@/lib/agent/zodJitless';
import { useChat } from '@ai-sdk/react';
import { ArrowUpIcon, MinusIcon, SquareIcon } from 'lucide-react';
import {
  type ChatTransport,
  DefaultChatTransport,
  type UIMessage,
  generateId,
  lastAssistantMessageIsCompleteWithApprovalResponses,
} from 'ai';
import Link from 'next/link';
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { AskMessage } from '@/components/molecules/AskMessage';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useTurnstile } from '@/hooks/useTurnstile';
import { MAX_MESSAGE_CHARS } from '@/lib/agent/limits';
import { TURNSTILE_HEADER } from '@/lib/agent/turnstile';
import { orkhonFont } from '@/lib/fonts';
import { ALPHABET } from '@/lib/orkhon/alphabet';

export const ASK_SUGGESTIONS = [
  'What does Tugrul work on now?',
  'Tell me about cardgameshub.io',
  'What has he written about lately?',
  'Make me a tughra for “Ada Lovelace”',
  'Send Tugrul a message',
];

interface AskPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where messages go; stories pass a stub. Defaults to POST /api/agent. */
  transport?: ChatTransport<UIMessage>;
  /** A conversation to start from (stories). */
  initialMessages?: UIMessage[];
  /** Where focus goes when the panel closes. */
  onCloseAutoFocus?: (event: Event) => void;
}

/** POST /api/agent, with a fresh Turnstile token on every message (none when Turnstile is off). */
const defaultTransport = (getToken: () => Promise<string | undefined>) =>
  new DefaultChatTransport<UIMessage>({
    api: '/api/agent',
    headers: async (): Promise<Record<string, string>> => {
      const token = await getToken();
      return token ? { [TURNSTILE_HEADER]: token } : {};
    },
  });

/**
 * The Ask panel: a chat with the site agent (`/api/agent`) in a card floating above the Ask button (full screen on phones). The conversation lives in memory only,
 * so it survives closing the panel and moving between pages, and is gone on reload.
 */
export function AskPanel({ open, onOpenChange, transport, initialMessages, onCloseAutoFocus }: AskPanelProps) {
  // Production and previews have a site key; local runs, CI and stories don't, so Turnstile stays off there.
  const { container: turnstileBox, getToken } = useTurnstile(transport ? undefined : process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  const [chatTransport] = useState(() => transport ?? defaultTransport(getToken));
  // The chat's id names the conversation the site keeps (production only); New chat starts another.
  const [firstChatId] = useState(generateId);
  const [chatId, setChatId] = useState(firstChatId);
  const { messages, sendMessage, status, stop, error, regenerate, clearError, addToolApprovalResponse } = useChat({
    id: chatId,
    transport: chatTransport,
    messages: chatId === firstChatId ? initialMessages : [],
    // Once the visitor answers Send or Don't send, the reply goes back so the agent can finish it.
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
  });
  const answer = (id: string, approved: boolean) => {
    clearError();
    void addToolApprovalResponse({ id, approved });
  };
  const [input, setInput] = useState('');
  const end = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const busy = status === 'submitted' || status === 'streaming';

  // Keep the newest message in view.
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  // Screen readers hear each finished reply once, not every streamed word: the live region is empty while a reply
  // streams and gets the whole text when it's done.
  const last = messages.at(-1);
  const announcement =
    status === 'ready' && last?.role === 'assistant'
      ? last.parts.map((part) => (part.type === 'text' ? part.text : '')).join(' ').trim()
      : '';

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    clearError();
    void sendMessage({ text: trimmed });
    setInput('');
  };
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    send(input);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send(input);
    }
  };

  return (
    // Not modal: the card floats over the page, which stays usable; clicking the page leaves it open, Escape closes it.
    <Dialog open={open} onOpenChange={onOpenChange} modal={false}>
      <DialogContent
        variant="ask"
        showCloseButton={false}
        className="pb-[env(safe-area-inset-bottom)]"
        onInteractOutside={(event) => event.preventDefault()}
        onCloseAutoFocus={onCloseAutoFocus}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          field.current?.focus();
        }}
      >
        <div className="flex items-center gap-3 border-b border-line-strong py-2 pr-2 pl-4">
          <span
            aria-hidden
            className={`${orkhonFont.variable} flex size-8 shrink-0 items-center justify-center bg-brand font-orkhon text-lg text-page`}
          >
            {ALPHABET.T1.char}
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <DialogTitle className="font-serif text-xl leading-tight font-normal text-strong">Ask about Tugrul</DialogTitle>
            <p className="font-mono text-[11px] text-faint">Answers from this site only</p>
          </div>
          <DialogClose asChild>
            <Button variant="quiet" aria-label="Minimise the chat">
              <MinusIcon aria-hidden />
            </Button>
          </DialogClose>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {messages.length === 0 ? (
            <div className="flex flex-col gap-4">
              <p className="text-[15px] leading-[1.65] text-body">
                Ask about his work, projects and posts, or have a name drawn as a tughra.
              </p>
              <ul className="flex flex-wrap gap-2" aria-label="Suggestions">
                {ASK_SUGGESTIONS.map((suggestion) => (
                  <li key={suggestion}>
                    <Button variant="chip" className="text-left" onClick={() => send(suggestion)}>
                      {suggestion}
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <ol className="flex flex-col gap-4" aria-label="Conversation">
              {messages.map((message) => (
                <AskMessage key={message.id} message={message} onApproval={busy ? undefined : answer} />
              ))}
            </ol>
          )}
          {status === 'submitted' && <p className="mt-4 font-mono text-xs text-faint">Thinking…</p>}
          {messages.length > 0 && !busy && (
            <p className="mt-4 font-mono text-[11px] text-faint">
              Chat id <span className="select-all">{chatId}</span>: quote it to have this chat deleted.
            </p>
          )}
          {error && (
            <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4 text-sm text-danger">
              Something went wrong. Try again in a minute.
              <Button variant="disclosure" onClick={() => regenerate()}>
                Retry
              </Button>
            </div>
          )}
          <div ref={end} />
        </div>

        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>

        {/* Turnstile's widget: invisible unless Cloudflare asks the visitor to tick a box. */}
        <div ref={turnstileBox} className="px-4 empty:hidden" />

        <form onSubmit={onSubmit} className="flex flex-col gap-1.5 border-t border-line-strong pt-1 pr-2 pb-2 pl-4 focus-within:border-brand">
          <div className="flex items-end gap-2">
            <label htmlFor="ask-input" className="sr-only">
              Your question
            </label>
            <Textarea
              id="ask-input"
              ref={field}
              variant="ask"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={onKeyDown}
              maxLength={MAX_MESSAGE_CHARS}
              rows={1}
              placeholder="Ask anything about his work"
              className="max-h-40"
            />
            {busy ? (
              <Button variant="send" aria-label="Stop the answer" onClick={() => stop()}>
                <SquareIcon aria-hidden />
              </Button>
            ) : (
              <Button variant="send" type="submit" aria-label="Send" disabled={!input.trim()}>
                <ArrowUpIcon aria-hidden />
              </Button>
            )}
          </div>
          <div className="flex items-center justify-between gap-3">
            <DialogDescription className="text-[11px] leading-normal text-faint">
              AI answers from a model provider. Chats are kept for a year to improve Ask, without reply addresses.{' '}
              <Link href="/privacy#ask" className="underline underline-offset-2 hover:text-strong">
                Privacy
              </Link>
            </DialogDescription>
            {messages.length > 0 && (
              <Button variant="disclosure" disabled={busy} onClick={() => setChatId(generateId())}>
                New chat
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
