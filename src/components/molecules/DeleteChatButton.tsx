'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface DeleteChatButtonProps {
  chatId: string;
  /** The Server Action that deletes it (it checks the owner itself, then goes back to the list). */
  onDelete: (chatId: string) => Promise<void>;
}

/** Deletes a chat after a confirmation: for a visitor who asked, quoting their chat id. */
export function DeleteChatButton({ chatId, onDelete }: DeleteChatButtonProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="disclosure" size="none" className="text-danger hover:text-danger">
          Delete chat
        </Button>
      </DialogTrigger>
      <DialogContent variant="site">
        <DialogTitle className="font-serif text-2xl text-heading">Delete this chat?</DialogTitle>
        <DialogDescription>
          Its messages and run details go at once, and can’t be brought back. Use this when a visitor asks for their chat
          to be deleted.
        </DialogDescription>
        <DialogFooter className="flex gap-3 sm:justify-start">
          <Button variant="choice" size="none" disabled={pending} onClick={() => startTransition(() => onDelete(chatId))}>
            {pending ? 'Deleting…' : 'Delete'}
          </Button>
          <DialogClose asChild>
            <Button variant="choice" size="none">
              Keep it
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
