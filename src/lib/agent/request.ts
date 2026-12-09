import { z } from 'zod';
import { MAX_MESSAGE_CHARS, MAX_MESSAGES } from './limits';

export * from './limits';

const id = z.string().min(1).max(100);

/** A visitor's turn: text only. */
const userMessage = z.object({
  id,
  role: z.literal('user'),
  parts: z.array(z.object({ type: z.literal('text'), text: z.string().trim().min(1).max(MAX_MESSAGE_CHARS) })).length(1),
});

/**
 * An earlier reply, sent back as history. Its parts (text, tool calls and results) are only passed on to the model
 * for context, so they're checked for shape and size, not content.
 */
const assistantMessage = z.object({
  id,
  role: z.literal('assistant'),
  parts: z.array(z.looseObject({ type: z.string().max(60) })).max(40),
});

/** A tool part the visitor answered with Send (`approved`) or Don't send. */
const approvalResponse = z.looseObject({
  type: z.literal('dynamic-tool'),
  toolCallId: z.string().min(1).max(200),
  state: z.literal('approval-responded'),
  approval: z.looseObject({ id: z.string().min(1).max(200), approved: z.boolean() }),
});

export type ApprovalResponse = z.infer<typeof approvalResponse>;

/** The visitor's answers in a reply that paused for them (empty if there are none). */
export const approvalResponses = (message: { parts: unknown[] }): ApprovalResponse[] =>
  message.parts.flatMap((part) => {
    const parsed = approvalResponse.safeParse(part);
    return parsed.success ? [parsed.data] : [];
  });

/**
 * The body `useChat` posts to /api/agent: ending with the visitor's new message, or with the agent's reply once the
 * visitor has answered its approval request (the chat then sends it back to resume that turn).
 */
export const agentRequestSchema = z.looseObject({
  /** The chat's id (`useChat` makes one per conversation): names the conversation the dashboard keeps. */
  id: id.optional(),
  messages: z
    .array(z.discriminatedUnion('role', [userMessage, assistantMessage]))
    .min(1)
    .max(MAX_MESSAGES)
    .refine((messages) => {
      const last = messages.at(-1);
      return last?.role === 'user' || (last !== undefined && approvalResponses(last).length > 0);
    }, 'The last message must be the visitor’s, or their answer to an approval.'),
});

export type AgentRequest = z.infer<typeof agentRequestSchema>;
