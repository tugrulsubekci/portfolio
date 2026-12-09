import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowIcon } from '@/components/atoms/ArrowIcon';
import { Kicker } from '@/components/atoms/Kicker';
import { PageTitle } from '@/components/atoms/PageTitle';
import { DeleteChatButton } from '@/components/molecules/DeleteChatButton';
import { ChatTranscript } from '@/components/organisms/ChatTranscript';
import { adminDate } from '@/components/organisms/ChatTable';
import { AdminShell } from '@/components/templates/AdminShell';
import { Button } from '@/components/ui/button';
import { deleteChat, getChat } from '@/lib/admin/queries';
import { requireAdmin, verifyAdmin } from '@/lib/admin/session';
import { getDb } from '@/lib/vitals/neon';

export const metadata: Metadata = { title: 'Chat' };

/** Deletes a chat. A Server Action is a public endpoint, so it checks the owner itself, whatever page it came from. */
async function removeChat(chatId: string) {
  'use server';
  await requireAdmin();
  await deleteChat(getDb()!, chatId);
  redirect('/admin/chats');
}

/** One Ask chat, as the visitor saw it, with how each reply was made. */
export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await verifyAdmin();
  const { id } = await params;
  const chat = await getChat(getDb()!, decodeURIComponent(id));
  if (!chat) notFound();
  const questions = chat.messages.filter((m) => m.role === 'user').length;

  return (
    <AdminShell active="/admin/chats" signedInAs={admin.name}>
      <div className="flex flex-col gap-10">
        <Button variant="heading-link" size="none" asChild className="self-start">
          <Link href="/admin/chats">
            <ArrowIcon direction="left" />
            All chats
          </Link>
        </Button>
        <div className="flex flex-col gap-3">
          <PageTitle>Chat</PageTitle>
          <Kicker>
            {adminDate(chat.createdAt)} UTC · {questions} {questions === 1 ? 'question' : 'questions'} · {chat.country ?? 'country unknown'}
            {chat.sentMessage ? ' · sent a message' : ''}
          </Kicker>
          <p className="font-mono text-xs text-faint">
            Chat id <span className="select-all text-subtle">{chat.id}</span>
          </p>
        </div>
        <ChatTranscript chat={chat} />
        <div className="border-t border-line pt-6">
          <DeleteChatButton chatId={chat.id} onDelete={removeChat} />
        </div>
      </div>
    </AdminShell>
  );
}
