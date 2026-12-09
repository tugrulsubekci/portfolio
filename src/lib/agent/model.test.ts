import { describe, expect, it } from 'vitest';
import { createModels } from './model';

const names = (env: Record<string, string>) => {
  const models = createModels(env);
  return models && [models.primary, ...models.fallbacks].map((m) => (m as unknown as { model: string }).model);
};

describe('createModels', () => {
  it('is null without a model or without a way to sign in', () => {
    expect(createModels({})).toBeNull();
    expect(createModels({ AGENT_MODEL: 'google/gemini-2.5-flash-lite' })).toBeNull();
    expect(createModels({ AI_GATEWAY_API_KEY: 'k' })).toBeNull();
  });

  it('uses AI Gateway with an OIDC token, on Vercel, or with a key', () => {
    expect(names({ AGENT_MODEL: 'a/x', VERCEL_OIDC_TOKEN: 't' })).toEqual(['a/x']);
    expect(names({ AGENT_MODEL: 'a/x', VERCEL: '1' })).toEqual(['a/x']);
    expect(names({ AGENT_MODEL: 'a/x', AI_GATEWAY_API_KEY: 'k' })).toEqual(['a/x']);
  });

  it('tries the gateway models in order, then OpenRouter', () => {
    expect(
      names({ AGENT_MODEL: 'a/x, b/y,', VERCEL: '1', AGENT_FALLBACK_MODEL: 'c/z:free,d/w:free', OPENROUTER_API_KEY: 'k' }),
    ).toEqual(['a/x', 'b/y', 'c/z:free', 'd/w:free']);
    expect(names({ AGENT_FALLBACK_MODEL: 'c/z:free', OPENROUTER_API_KEY: 'k' })).toEqual(['c/z:free']);
  });
});
