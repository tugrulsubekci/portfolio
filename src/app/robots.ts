import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

/**
 * AI search, citation and training crawlers, named so the choice to allow them is explicit.
 * Opting out of a search bot (e.g. OAI-SearchBot) removes the site from that assistant's answers.
 */
export const AI_CRAWLERS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
] as const;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      { userAgent: [...AI_CRAWLERS], allow: '/' },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
