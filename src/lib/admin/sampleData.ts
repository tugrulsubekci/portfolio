import { SAMPLE_CONVERSATION } from '@/lib/agent/stubTransport';
import type { ChatDetail, ChatSummary, Overview } from './queries';

/** Typed sample data for the admin components' stories: nothing here reaches a page. */

const day = (n: number) => `2026-11-${String(n).padStart(2, '0')}`;

export const SAMPLE_OVERVIEW: Overview = {
  days: 30,
  chats: 46,
  previousChats: 34,
  questions: 112,
  messagesSent: 3,
  replies: 118,
  fallbackRate: 0.08,
  errorRate: 0.02,
  answeredRate: 0.98,
  medianFirstWordMs: 1430,
  perDay: Array.from({ length: 30 }, (_, i) => ({ day: day(i + 1), chats: [0, 1, 3, 2, 0, 1, 5, 2, 1, 0][i % 10] })),
  models: [
    { model: 'alibaba/qwen3.7-flash', replies: 104 },
    { model: 'openai/gpt-5-mini', replies: 11 },
    { model: 'google/gemini-2.5-flash-lite', replies: 3 },
  ],
  tools: [
    { tool: 'search_site', calls: 61 },
    { tool: 'get_project', calls: 22 },
    { tool: 'make_tughra', calls: 9 },
    { tool: 'send_message', calls: 4 },
  ],
};

export const EMPTY_OVERVIEW: Overview = {
  days: 30,
  chats: 0,
  previousChats: 0,
  questions: 0,
  messagesSent: 0,
  replies: 0,
  fallbackRate: 0,
  errorRate: 0,
  answeredRate: null,
  medianFirstWordMs: null,
  perDay: Array.from({ length: 30 }, (_, i) => ({ day: day(i + 1), chats: 0 })),
  models: [],
  tools: [],
};

const at = (iso: string) => new Date(iso);

export const SAMPLE_CHATS: ChatSummary[] = [
  {
    id: 'Xb2kq9LmT0aZ',
    createdAt: at('2026-12-07T14:01:00Z'),
    lastMessageAt: at('2026-12-07T14:05:00Z'),
    turns: 3,
    country: 'GB',
    sentMessage: true,
    firstQuestion: 'What does Tugrul work on now?',
    fellBack: false,
    failed: false,
  },
  {
    id: 'p4Hn1cVw8RtE',
    createdAt: at('2026-12-06T09:12:00Z'),
    lastMessageAt: at('2026-12-06T09:14:00Z'),
    turns: 1,
    country: 'TR',
    sentMessage: false,
    firstQuestion: 'Make me a tughra for “Ada Lovelace”',
    fellBack: true,
    failed: false,
  },
  {
    id: 'Zq7Yd3sKe5Uo',
    createdAt: at('2026-12-05T22:40:00Z'),
    lastMessageAt: at('2026-12-05T22:40:00Z'),
    turns: 1,
    country: null,
    sentMessage: false,
    firstQuestion: 'Tell me about cardgameshub.io and the stack behind it, in detail, with every library it uses',
    fellBack: true,
    failed: true,
  },
];

export const SAMPLE_CHAT: ChatDetail = {
  id: 'Xb2kq9LmT0aZ',
  createdAt: at('2026-12-07T14:01:00Z'),
  lastMessageAt: at('2026-12-07T14:05:00Z'),
  country: 'GB',
  sentMessage: false,
  messages: SAMPLE_CONVERSATION.slice(0, 4).map((message, i) => ({ ...message, createdAt: at(`2026-12-07T14:0${i}:00Z`) })),
  runs: [
    {
      messageId: SAMPLE_CONVERSATION[1].id,
      createdAt: at('2026-12-07T14:01:05Z'),
      outcome: 'done',
      answeredBy: 'openai/gpt-5-mini',
      models: [
        { model: 'alibaba/qwen3.7-flash', ms: 820, error: '429 Too Many Requests: rate limited upstream' },
        { model: 'openai/gpt-5-mini', ms: 2140, firstTokenMs: 610, inputTokens: 2380, outputTokens: 96 },
      ],
      tools: ['search_site'],
      approval: null,
      totalMs: 3310,
      firstWordMs: 1540,
      error: null,
    },
    {
      messageId: SAMPLE_CONVERSATION[3].id,
      createdAt: at('2026-12-07T14:03:05Z'),
      outcome: 'done',
      answeredBy: 'alibaba/qwen3.7-flash',
      models: [{ model: 'alibaba/qwen3.7-flash', ms: 1210, firstTokenMs: 380, inputTokens: 2810, outputTokens: 64 }],
      tools: ['make_tughra'],
      approval: null,
      totalMs: 1650,
      firstWordMs: 1290,
      error: null,
    },
  ],
};
