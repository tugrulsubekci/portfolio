import { z } from 'zod';
import { MAX_SENT_MESSAGE_CHARS } from './limits';

/**
 * The Ask agent's one action: a message from a visitor to Tugrul, sent by email only after the visitor approves it
 * in the chat (see `humanInTheLoopMiddleware` in agent.ts). Mail goes out through Cloudflare Email Service, which
 * sends free to the account's verified addresses, and the only recipient is his own.
 */

export const messageSchema = z.object({
  message: z.string().trim().min(10).max(MAX_SENT_MESSAGE_CHARS).describe('The message, in the visitor’s words'),
  name: z.string().trim().min(1).max(80).optional().describe('The visitor’s name, if they gave it'),
  email: z.email().max(254).describe('The visitor’s email address, so Tugrul can reply: required, ask for it'),
});

export type VisitorMessage = z.infer<typeof messageSchema>;

/** Sends a visitor's message to Tugrul; throws when the mail service refuses it. */
export type Mailer = (message: VisitorMessage) => Promise<void>;

/** One line, no control characters: a name goes into the subject. */
const oneLine = (text: string) => text.replace(/[\p{Cc}\s]+/gu, ' ').trim();

/** The email: who it is from, the reply address, and the message as they wrote it. */
export function messageEmail({ message, name, email }: VisitorMessage) {
  const from = name ? oneLine(name) : 'A visitor';
  return {
    subject: `${from} sent you a message from Ask on tugrulsubekci.com`,
    text: [
      message,
      '',
      '---',
      `From: ${from} <${email}>`,
      'Sent with the Ask chat on tugrulsubekci.com, after the visitor approved it.',
    ].join('\n'),
    replyTo: email,
  };
}

interface CloudflareMailerOptions {
  accountId: string;
  /** An API token with only the Email Sending Write permission. */
  token: string;
  /** Where messages go: an address verified in the Cloudflare account (sending to it is free). */
  to: string;
  from?: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
}

/** An email to Tugrul: the subject, the body as plain text, and where a reply goes. */
export interface OwnerEmail {
  subject: string;
  text: string;
  replyTo?: string;
  /** The sender's display name. */
  fromName?: string;
}

/** Sends Tugrul an email through Cloudflare Email Service's REST API (to his verified address only). */
export function createCloudflareSender({
  accountId,
  token,
  to,
  from = 'ask@tugrulsubekci.com',
  fetch: fetchImpl = fetch,
  timeoutMs = 10_000,
}: CloudflareMailerOptions): (email: OwnerEmail) => Promise<void> {
  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/email/sending/send`;
  return async ({ subject, text, replyTo, fromName = 'Ask on tugrulsubekci.com' }) => {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: { address: from, name: fromName },
        to,
        subject,
        text,
        ...(replyTo && { reply_to: replyTo }),
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const result = (await response.json().catch(() => ({}))) as {
      success?: boolean;
      result?: { delivered?: string[]; queued?: string[] };
    };
    // Accepted mail is either delivered at once or queued for delivery; anything else (a bounce, a suppressed address) failed.
    const accepted = [...(result.result?.delivered ?? []), ...(result.result?.queued ?? [])];
    if (!response.ok || !result.success || !accepted.includes(to)) {
      throw new Error(`Email Service answered ${response.status}: ${JSON.stringify(result).slice(0, 200)}`);
    }
  };
}

/** A mailer for visitors' messages, through Cloudflare Email Service. */
export function createCloudflareMailer(options: CloudflareMailerOptions): Mailer {
  const send = createCloudflareSender(options);
  return (input) => send(messageEmail(input));
}

/** Cloudflare Email Service settings for this deployment, or `undefined` where there are none (local runs, CI). */
export function cloudflareEmailOptions(env: Record<string, string | undefined> = process.env) {
  const { CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_EMAIL_TOKEN, ASK_MESSAGE_TO } = env;
  return CLOUDFLARE_ACCOUNT_ID && CLOUDFLARE_EMAIL_TOKEN && ASK_MESSAGE_TO
    ? { accountId: CLOUDFLARE_ACCOUNT_ID, token: CLOUDFLARE_EMAIL_TOKEN, to: ASK_MESSAGE_TO }
    : undefined;
}
