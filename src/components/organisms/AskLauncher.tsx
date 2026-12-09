'use client';

import { XIcon } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ASK_OPEN_EVENT } from '@/lib/agent/openAsk';

// The chat (AI SDK UI, the panel, the tughra engine) loads on the first click, so pages don't pay for it.
const AskPanel = dynamic(() => import('./AskPanel').then((m) => m.AskPanel), { ssr: false });

/** A square speech bubble with two lines of text: the site's hairline icon style, square like its corners. */
const ChatIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
    <path d="M2.75 3.75h14.5v10.5H8.5l-4.25 3v-3H2.75z" />
    <path d="M6.5 7.75h7M6.5 10.75h4.5" />
  </svg>
);

/**
 * The floating Ask button (bottom right, every page) that opens the site agent: a brand square with a chat icon, which
 * turns into a close icon while the chat is open. It shows once the cookie banner is answered, so it never covers the
 * banner (`data-consent="answered"` on `<html>`, set before first paint). Other controls open it with `openAsk()`.
 */
export function AskLauncher() {
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  /** Loads the panel on first use and warms the agent's function while it loads (see GET in /api/agent). */
  const load = () => {
    if (!loaded) fetch('/api/agent', { method: 'GET' }).catch(() => {});
    setLoaded(true);
  };

  useEffect(() => {
    const show = () => {
      if (!loaded) fetch('/api/agent', { method: 'GET' }).catch(() => {});
      setLoaded(true);
      setOpen(true);
    };
    window.addEventListener(ASK_OPEN_EVENT, show);
    return () => window.removeEventListener(ASK_OPEN_EVENT, show);
  }, [loaded]);

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            ref={button}
            variant="ask"
            aria-label="Ask about Tugrul"
            aria-haspopup="dialog"
            aria-expanded={open}
            className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 hidden in-data-[consent=answered]:inline-flex md:right-6 md:bottom-6"
            onClick={() => {
              load();
              setOpen(!open);
            }}
          >
            {open ? <XIcon aria-hidden /> : <ChatIcon />}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left">{open ? 'Close the chat' : 'Ask about Tugrul'}</TooltipContent>
      </Tooltip>
      {loaded && (
        <AskPanel
          open={open}
          onOpenChange={setOpen}
          // The panel mounts after the click, so Radix has no trigger to return focus to: send it to the button.
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            button.current?.focus();
          }}
        />
      )}
    </>
  );
}
