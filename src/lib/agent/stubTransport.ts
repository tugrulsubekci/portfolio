import type { ChatTransport, DynamicToolUIPart, UIMessage, UIMessageChunk } from 'ai';
import { transliterate } from '@/lib/orkhon';
import { DEFAULT_SHARE, encodeShare, sharePath, type TughraShare } from '@/lib/tughra';

/** A message part the visitor answered with Send or Don't send. */
const answeredPart = (message: UIMessage | undefined) =>
  message?.role === 'assistant'
    ? message.parts.find((part): part is DynamicToolUIPart => part.type === 'dynamic-tool' && part.state === 'approval-responded')
    : undefined;

/**
 * A chat transport for stories: answers every message with the same reply, as /api/agent would stream it, without
 * a network call or a model. An answered message to Tugrul is "sent" (or not), and the reply says so.
 */
export function stubTransport(reply: string, delayMs = 400): ChatTransport<UIMessage> {
  return {
    async sendMessages({ messages }) {
      const last = messages.at(-1);
      const answered = answeredPart(last);
      const approved = answered?.approval?.approved;
      const text = answered ? (approved ? 'Sent. It’s in Tugrul’s inbox now.' : 'Okay, nothing was sent.') : reply;
      const chunks: UIMessageChunk[] = [
        answered ? { type: 'start', messageId: last!.id } : { type: 'start' },
        { type: 'start-step' },
        ...(answered
          ? [
              approved
                ? ({ type: 'tool-output-available', toolCallId: answered.toolCallId, output: JSON.stringify({ sent: true }) } as const)
                : ({ type: 'tool-output-error', toolCallId: answered.toolCallId, errorText: 'The visitor chose not to send it.' } as const),
            ]
          : []),
        { type: 'text-start', id: 't' },
        ...(text.match(/\S+\s*/g) ?? []).map((delta): UIMessageChunk => ({ type: 'text-delta', id: 't', delta })),
        { type: 'text-end', id: 't' },
        { type: 'finish-step' },
        { type: 'finish' },
      ];
      return new ReadableStream<UIMessageChunk>({
        async start(controller) {
          await new Promise((resolve) => setTimeout(resolve, delayMs));
          for (const chunk of chunks) {
            controller.enqueue(chunk);
            await new Promise((resolve) => setTimeout(resolve, 30));
          }
          controller.close();
        },
      });
    },
    async reconnectToStream() {
      return null;
    },
  };
}

const TUGHRA_SHARE: TughraShare = { ...DEFAULT_SHARE, name: 'Ada', arms: 'sword' };

/** A finished conversation with every kind of result, for stories. */
export const SAMPLE_CONVERSATION: UIMessage[] = [
  { id: 'u1', role: 'user', parts: [{ type: 'text', text: 'What does Tugrul work on?' }] },
  {
    id: 'a1',
    role: 'assistant',
    parts: [
      { type: 'dynamic-tool', toolName: 'search_site', toolCallId: 'c0', state: 'output-available', input: { query: 'work' }, output: '[]' },
      {
        type: 'text',
        text: 'He is a full-stack engineer at **Pauzible** in London, working on two platforms:\n- Pauzible, for buy-to-let landlords\n- [Uppar](https://tugrulsubekci.com/archive), for home buyers\n\nMore on the [home page](https://tugrulsubekci.com/).',
      },
    ],
  },
  { id: 'u2', role: 'user', parts: [{ type: 'text', text: 'Make me a tughra for Ada, with a sword' }] },
  {
    id: 'a2',
    role: 'assistant',
    parts: [
      {
        type: 'dynamic-tool',
        toolName: 'make_tughra',
        toolCallId: 'c1',
        state: 'output-available',
        input: { name: 'Ada', arms: 'sword' },
        output: JSON.stringify({ share: TUGHRA_SHARE, url: `https://tugrulsubekci.com${sharePath(encodeShare(TUGHRA_SHARE) ?? 'Ada')}` }),
      },
      { type: 'text', text: 'Your tughra is ready.' },
    ],
  },
  { id: 'u3', role: 'user', parts: [{ type: 'text', text: 'And “Göktürk” in runes?' }] },
  {
    id: 'a3',
    role: 'assistant',
    parts: [
      {
        type: 'dynamic-tool',
        toolName: 'write_runes',
        toolCallId: 'c2',
        state: 'output-available',
        input: { text: 'Göktürk' },
        output: JSON.stringify({ text: 'Göktürk', runes: transliterate('Göktürk').text, notes: [] }),
      },
      { type: 'text', text: 'Here it is, read right to left.' },
    ],
  },
];

/** A message the agent wants to send Tugrul, waiting for the visitor's Send or Don't send. */
export const SAMPLE_MESSAGE_PART: DynamicToolUIPart = {
  type: 'dynamic-tool',
  toolName: 'send_message',
  toolCallId: 'm1',
  state: 'approval-requested',
  input: {
    message: 'Hi Tugrul, I read your post on real-user vitals and would love to compare notes on Neon rollups.',
    name: 'Ada',
    email: 'ada@example.com',
  },
  approval: { id: 'm1' },
};

/** A conversation where the visitor asks the agent to pass on a message. */
export const SAMPLE_MESSAGE_CONVERSATION: UIMessage[] = [
  {
    id: 'u1',
    role: 'user',
    parts: [{ type: 'text', text: 'Can you tell Tugrul I’d like to compare notes on his vitals setup? I’m Ada, ada@example.com' }],
  },
  {
    id: 'a1',
    role: 'assistant',
    parts: [{ type: 'text', text: 'Here’s the message. Send it when it looks right.' }, SAMPLE_MESSAGE_PART],
  },
];
