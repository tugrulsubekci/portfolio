'use client';

import { Button } from '@/components/ui/button';
import { openAsk } from '@/lib/agent/openAsk';

interface AskPromptProps {
  className?: string;
}

/**
 * A panel inviting the visitor to ask the site's assistant, with a button that opens the Ask chat. Like the Ask
 * button, it shows only once the cookie banner is answered (`data-consent="answered"`), so the chat never opens over it.
 */
export function AskPrompt({ className = '' }: AskPromptProps) {
  return (
    <section
      aria-labelledby="ask-prompt-heading"
      className={`hidden flex-col items-start gap-4 bg-surface p-6 in-data-[consent=answered]:flex ${className}`.trim()}
    >
      <h2 id="ask-prompt-heading" className="font-mono text-xs tracking-[0.1em] text-faint uppercase">
        Or ask
      </h2>
      <p className="font-serif text-[22px] leading-[1.35] text-heading">
        Tell the assistant what you were looking for. It answers from this site.
      </p>
      <Button variant="choice" size="none" onClick={openAsk}>
        Open the chat
      </Button>
    </section>
  );
}
