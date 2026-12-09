import { AskMessage } from '@/components/molecules/AskMessage';
import { RunDetails } from '@/components/molecules/RunDetails';
import type { ChatDetail } from '@/lib/admin/queries';

/**
 * A kept Ask chat as the visitor saw it, drawn with the Ask panel's own message components, each reply followed by
 * how it was made (its runs: a reply that waited for Send has two).
 */
export const ChatTranscript = ({ chat }: { chat: ChatDetail }) => (
  <ol aria-label="Conversation" className="flex max-w-2xl flex-col gap-5">
    {chat.messages.map((message) => {
      const runs = chat.runs.filter((run) => run.messageId === message.id);
      return message.role === 'user' ? (
        <AskMessage key={message.id} message={message} userLabel="Visitor" />
      ) : (
        <li key={message.id} className="flex flex-col gap-3">
          <ol className="contents">
            <AskMessage message={message} />
          </ol>
          {runs.map((run, i) => (
            <RunDetails key={i} run={run} />
          ))}
        </li>
      );
    })}
  </ol>
);
