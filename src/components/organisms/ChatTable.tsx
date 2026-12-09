import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { ChatSummary } from '@/lib/admin/queries';

/** "7 Dec, 14:05" in UK English, UTC: the dashboard's dates. */
export const adminDate = (date: Date) =>
  date.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });

interface ChatTableProps {
  chats: ChatSummary[];
}

/** The chat list on /admin: newest first, each row opening the chat. */
export const ChatTable = ({ chats }: ChatTableProps) =>
  chats.length ? (
    <Table scrollLabel="Chats">
      <TableHeader>
        <TableRow>
          <TableHead className="w-36">Last message (UTC)</TableHead>
          <TableHead>First question</TableHead>
          <TableHead className="w-24 text-right">Questions</TableHead>
          <TableHead className="w-20">Country</TableHead>
          <TableHead className="w-48">Flags</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {chats.map((chat) => (
          <TableRow key={chat.id}>
            <TableCell className="font-mono text-xs whitespace-nowrap text-subtle">{adminDate(chat.lastMessageAt)}</TableCell>
            <TableCell className="max-w-0 w-full">
              <Link
                href={`/admin/chats/${encodeURIComponent(chat.id)}`}
                className="block truncate text-heading underline-offset-4 hover:text-brand hover:underline"
              >
                {chat.firstQuestion ?? <span className="text-faint">No question kept</span>}
              </Link>
            </TableCell>
            <TableCell className="text-right font-mono text-xs">{chat.turns}</TableCell>
            <TableCell className="font-mono text-xs text-subtle">{chat.country ?? '—'}</TableCell>
            <TableCell>
              <span className="flex flex-wrap gap-1.5">
                {chat.sentMessage && <Badge variant="met">Message</Badge>}
                {chat.fellBack && <Badge variant="tag">Fallback</Badge>}
                {chat.failed && <Badge variant="alert">Error</Badge>}
              </span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ) : (
    <p className="font-mono text-xs text-faint">No chats match.</p>
  );
