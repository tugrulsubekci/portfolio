import { MemorySaver } from '@langchain/langgraph';
import type { Db } from '@/lib/vitals/db';
import { SAVE_APPROVAL, TAKE_APPROVAL } from './approvalSql';
import { APPROVAL_TTL_MINUTES } from './limits';

type CheckpointTuple = NonNullable<Awaited<ReturnType<MemorySaver['getTuple']>>>;

const threadConfig = (threadId: string) => ({ configurable: { thread_id: threadId, checkpoint_ns: '' } });

/**
 * The agent's checkpointer. LangGraph needs one to pause a turn (the `send_message` approval), but a turn that doesn't
 * pause needs nothing kept: every turn starts a new thread from the history the chat sends. So turns run in memory,
 * and only a paused one is written to the database (one row: its latest checkpoint), to be taken back when the
 * visitor answers, on whichever function instance gets that request. Without a database (local runs, tests), paused
 * turns stay in memory.
 */
export class ApprovalStore extends MemorySaver {
  /** Paused turns kept in memory, when there is no database. */
  private paused = new Set<string>();

  constructor(
    private db: Db | null,
    private ttlMinutes = APPROVAL_TTL_MINUTES,
  ) {
    super();
  }

  /** Ends a turn: keeps it if it paused for an approval, then frees its memory. */
  async settle(threadId: string, { paused }: { paused: boolean }) {
    try {
      if (paused && !this.db) {
        this.paused.add(threadId);
        return;
      }
      if (paused && this.db) {
        const tuple = await this.getTuple(threadConfig(threadId));
        if (!tuple) throw new Error(`No checkpoint for paused turn ${threadId}`);
        const { checkpoint, metadata, pendingWrites } = tuple;
        const [kind, bytes] = await this.serde.dumpsTyped({ checkpoint, metadata, pendingWrites });
        await this.db.query(SAVE_APPROVAL, [threadId, kind, Buffer.from(bytes).toString('base64')]);
      }
    } finally {
      if (!this.paused.has(threadId)) await this.deleteThread(threadId);
    }
  }

  /** Frees a turn's memory without keeping it (the visitor cancelled it). */
  async discard(threadId: string) {
    this.paused.delete(threadId);
    await this.deleteThread(threadId);
  }

  /**
   * Takes a paused turn back so it can resume: loads it into memory and deletes the saved copy. Returns false if
   * there is none (never paused, already answered, or expired), so an answer only ever counts once.
   */
  async take(threadId: string): Promise<boolean> {
    if (!this.db) return this.paused.delete(threadId);
    const [row] = await this.db.query<{ kind: string; state: string }>(TAKE_APPROVAL, [threadId, this.ttlMinutes]);
    if (!row) return false;
    const saved = (await this.serde.loadsTyped(row.kind, Buffer.from(row.state, 'base64'))) as Omit<CheckpointTuple, 'config'>;
    const stored = await this.put(threadConfig(threadId), saved.checkpoint, saved.metadata!);
    const byTask = Map.groupBy(saved.pendingWrites ?? [], ([taskId]) => taskId);
    for (const [taskId, writes] of byTask) {
      await this.putWrites(stored, writes.map(([, channel, value]) => [channel, value]), taskId);
    }
    return true;
  }
}
