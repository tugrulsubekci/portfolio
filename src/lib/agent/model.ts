import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { ChatOpenAI } from '@langchain/openai';
import { ChatOpenRouter } from '@langchain/openrouter';
import { getVercelOidcToken } from '@vercel/oidc';

/** Longest reply, in tokens: answers are short, and this caps what one request can cost. */
export const MAX_OUTPUT_TOKENS = 700;

export const AI_GATEWAY_URL = 'https://ai-gateway.vercel.sh/v1';

export interface AgentModels {
  primary: BaseChatModel;
  fallbacks: BaseChatModel[];
}

/**
 * The agent's models, from the environment:
 * - `AGENT_MODEL`: one or more `provider/model` ids, comma-separated, through Vercel AI Gateway, tried in order
 *   (the free tier allows 5 requests a minute per model, so each extra model adds headroom). It signs in with the deployment's Vercel OIDC
 *   token (injected on Vercel; `vercel env pull` puts one in `.env.local`, and it refreshes itself in development), or
 *   with `AI_GATEWAY_API_KEY` when one is set;
 * - `AGENT_FALLBACK_MODEL`: one or more OpenRouter ids (e.g. `:free` models), comma-separated, with `OPENROUTER_API_KEY`,
 *   tried in order after the gateway models.
 * Either one alone works. `null` when neither is configured, so the route can answer 503.
 */
/** A comma-separated list of model ids. */
const ids = (list: string | undefined) => (list ?? '').split(',').map((id) => id.trim()).filter(Boolean);

export function createModels(env: Record<string, string | undefined> = process.env): AgentModels | null {
  const models: BaseChatModel[] = [];
  const gatewayKey = env.AI_GATEWAY_API_KEY;
  const oidc = env.VERCEL === '1' || Boolean(env.VERCEL_OIDC_TOKEN);
  if (gatewayKey || oidc) {
    for (const model of ids(env.AGENT_MODEL)) {
      models.push(
        new ChatOpenAI({
          model,
          // The OpenAI client asks for the key before every request, so a rotating OIDC token is always current.
          configuration: { baseURL: AI_GATEWAY_URL, apiKey: gatewayKey ?? (() => getVercelOidcToken()) },
          maxTokens: MAX_OUTPUT_TOKENS,
          temperature: 0.3,
          // No retries: a rate-limited model (429, "retry after 40s") hands over to the next one at once.
          maxRetries: 0,
          // GPT-5 models reason by default and spent the whole token cap on it, answering nothing; short answers don't need it.
          ...(model.startsWith('openai/gpt-5') && { modelKwargs: { reasoning_effort: 'minimal' } }),
        }),
      );
    }
  }
  if (env.OPENROUTER_API_KEY) {
    for (const model of ids(env.AGENT_FALLBACK_MODEL)) {
      models.push(
        new ChatOpenRouter({
          model,
          apiKey: env.OPENROUTER_API_KEY,
          maxTokens: MAX_OUTPUT_TOKENS,
          temperature: 0.3,
          maxRetries: 0,
          // Free reasoning models can spend the whole token cap thinking and return an empty answer; short answers
          // from the fact sheet don't need it.
          modelKwargs: { reasoning: { effort: 'none' } },
        }),
      );
    }
  }
  const [primary, ...fallbacks] = models;
  return primary ? { primary, fallbacks } : null;
}
