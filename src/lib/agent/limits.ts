// The agent's limits. No imports, so the chat UI can use them without pulling in the server code.

/** Messages kept per conversation (the client sends the whole history each turn). */
export const MAX_MESSAGES = 20;
/** Characters in one visitor message. */
export const MAX_MESSAGE_CHARS = 1500;
/** Bytes in one request: the history, including earlier tool results. */
export const MAX_REQUEST_BYTES = 64 * 1024;
/** Agent requests per visitor (hashed IP) per minute. */
export const AGENT_RATE_LIMIT_PER_MINUTE = 10;
/** Longest a reply may run before it is cut off. */
export const AGENT_TIMEOUT_MS = 30_000;
/** Characters in a message the agent sends to Tugrul. */
export const MAX_SENT_MESSAGE_CHARS = 1000;
/** Messages a visitor (hashed IP) can send Tugrul per UTC day. */
export const MESSAGES_PER_DAY = 3;
/** How long a message waits for the visitor's Send or Don't send before it is dropped. */
export const APPROVAL_TTL_MINUTES = 60;
