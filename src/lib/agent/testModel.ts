import type { CallbackManagerForLLMRun } from '@langchain/core/callbacks/manager';
import { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { AIMessage, AIMessageChunk, type BaseMessage } from '@langchain/core/messages';
import { ChatGenerationChunk, type ChatResult } from '@langchain/core/outputs';

/**
 * A chat model for tests that replies with the given messages in turn (one per model call), e.g. a tool call and
 * then an answer. It streams like a real model (the agent's `messages` stream mode needs chunks) and records what it
 * was sent, so tests can check the system prompt and tool results.
 */
export class ScriptedChatModel extends BaseChatModel {
  calls: BaseMessage[][] = [];

  constructor(private replies: AIMessage[]) {
    super({});
  }

  _llmType() {
    return 'scripted';
  }

  bindTools() {
    return this;
  }

  private next(messages: BaseMessage[]): AIMessage {
    this.calls.push(messages);
    return this.replies.shift() ?? new AIMessage('(no more replies)');
  }

  async _generate(messages: BaseMessage[]): Promise<ChatResult> {
    const message = this.next(messages);
    return { generations: [{ text: typeof message.content === 'string' ? message.content : '', message }] };
  }

  async *_streamResponseChunks(
    messages: BaseMessage[],
    _options: this['ParsedCallOptions'],
    runManager?: CallbackManagerForLLMRun,
  ): AsyncGenerator<ChatGenerationChunk> {
    const { content, tool_calls } = this.next(messages);
    const text = typeof content === 'string' ? content : '';
    // One chunk per word, then the tool calls, as a provider streams them.
    const words = text.match(/\S+\s*/g) ?? [];
    for (const word of words) {
      const chunk = new ChatGenerationChunk({ message: new AIMessageChunk({ content: word }), text: word });
      yield chunk;
      await runManager?.handleLLMNewToken(word, undefined, undefined, undefined, undefined, { chunk });
    }
    if (tool_calls?.length) {
      yield new ChatGenerationChunk({
        message: new AIMessageChunk({
          content: '',
          tool_call_chunks: tool_calls.map((call, index) => ({ ...call, args: JSON.stringify(call.args), index, type: 'tool_call_chunk' })),
        }),
        text: '',
      });
    }
  }
}

/** A model reply that calls one tool. */
export const toolCall = (name: string, args: Record<string, unknown>, id = `call_${name}`) =>
  new AIMessage({ content: '', tool_calls: [{ id, name, args, type: 'tool_call' }] });
