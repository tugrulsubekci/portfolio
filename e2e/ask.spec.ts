import type { Page } from '@playwright/test';
import { THEME_STORAGE_KEY } from '../src/lib/theme';
import { axeViolations, expect, presetConsent, test } from './fixtures';

/** A reply in the AI SDK's UI message stream format, as /api/agent streams it: a tughra tool call, then text. */
const REPLY = [
  { type: 'start' },
  { type: 'start-step' },
  { type: 'tool-input-start', toolCallId: 'c1', toolName: 'make_tughra', dynamic: true },
  { type: 'tool-input-available', toolCallId: 'c1', toolName: 'make_tughra', input: { name: 'Ada' }, dynamic: true },
  { type: 'finish-step' },
  { type: 'start-step' },
  {
    type: 'tool-output-available',
    toolCallId: 'c1',
    output: JSON.stringify({
      share: { name: 'Ada', mahlas: '', language: 'tr', historical: false, motto: true, layout: 'row', tug: 'finial', arms: 'wing', shaftHeight: 277, weight: 7, tilt: 0 },
      url: 'https://tugrulsubekci.com/tughra/Ada',
    }),
  },
  { type: 'finish-step' },
  { type: 'start-step' },
  { type: 'text-start', id: 't1' },
  { type: 'text-delta', id: 't1', delta: 'Your tughra is ready. Read [why he built the maker](https://tugrulsubekci.com/blog/why-i-built-a-tughra-maker).' },
  { type: 'text-end', id: 't1' },
  { type: 'finish-step' },
  { type: 'finish' },
];

/** Stubs the agent, so the test never calls a model, and records what the page sent. */
async function stubAgent(page: Page) {
  const bodies: unknown[] = [];
  await page.route('**/api/agent', async (route) => {
    // The launcher's warm-up GET carries no message.
    if (route.request().method() !== 'POST') return route.fulfill({ status: 204 });
    bodies.push(route.request().postDataJSON());
    await route.fulfill({
      status: 200,
      headers: { 'content-type': 'text/event-stream', 'x-vercel-ai-ui-message-stream': 'v1' },
      body: [...REPLY.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`), 'data: [DONE]\n\n'].join(''),
    });
  });
  return bodies;
}

const askButton = (page: Page) => page.getByRole('button', { name: 'Ask about Tugrul', exact: true });
const panel = (page: Page) => page.getByRole('dialog', { name: 'Ask about Tugrul' });
/** Waits for the panel's slide-in to finish, so axe measures the colours at full opacity. */
const settled = (page: Page) =>
  panel(page).evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
const conversation = (page: Page) => panel(page).getByRole('list', { name: 'Conversation' });

test('the Ask button waits for the cookie choice, so it never covers the banner', async ({ page }) => {
  await page.goto('/');
  await expect(askButton(page)).toBeHidden();
  await page.getByRole('dialog', { name: 'Cookies' }).getByRole('button', { name: 'Reject all' }).click();
  await expect(askButton(page)).toBeVisible();
});

test('asks the agent and shows its tughra and answer @webkit', async ({ page, context }) => {
  await presetConsent(context, false);
  const bodies = await stubAgent(page);
  await page.goto('/');

  await askButton(page).click();
  await expect(panel(page)).toBeVisible();
  await expect(page.getByLabel('Your question')).toBeFocused();
  await page.getByLabel('Your question').fill('Make me a tughra for Ada');
  await page.keyboard.press('Enter');

  await expect(panel(page).getByRole('img', { name: 'Ada as a tughra in Orkhon runes' })).toBeVisible();
  await expect(conversation(page).getByText('Your tughra is ready.')).toBeVisible();
  await expect(panel(page).getByRole('link', { name: 'why he built the maker' })).toHaveAttribute('href', '/blog/why-i-built-a-tughra-maker');
  await expect(panel(page).getByRole('link', { name: 'Change it in the tughra maker' })).toHaveAttribute('href', '/tughra/Ada');
  expect(bodies).toEqual([
    expect.objectContaining({ messages: [expect.objectContaining({ role: 'user', parts: [{ type: 'text', text: 'Make me a tughra for Ada' }] })] }),
  ]);

  // Closing returns focus to the button, and the conversation is still there when it reopens.
  await page.keyboard.press('Escape');
  await expect(panel(page)).toBeHidden();
  await expect(askButton(page)).toBeFocused();
  await askButton(page).click();
  await expect(conversation(page).getByText('Your tughra is ready.')).toBeVisible();

  // The card's own minimise button closes it too.
  await panel(page).getByRole('button', { name: 'Minimise the chat' }).click();
  await expect(panel(page)).toBeHidden();
});

test('a suggestion sends straight away', async ({ page, context }) => {
  await presetConsent(context, false);
  const bodies = await stubAgent(page);
  await page.goto('/archive');
  await askButton(page).click();
  await panel(page).getByRole('button', { name: 'What does Tugrul work on now?' }).click();
  await expect(conversation(page).getByText('Your tughra is ready.')).toBeVisible();
  expect(JSON.stringify(bodies)).toContain('What does Tugrul work on now?');
});

for (const theme of ['light', 'dark'] as const) {
  test(`the Ask panel passes axe (${theme} theme)`, async ({ page, context }) => {
    await presetConsent(context, false);
    await stubAgent(page);
    await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [THEME_STORAGE_KEY, theme] as const);
    await page.goto('/');
    await askButton(page).click();
    await settled(page);
    expect(await axeViolations(page), 'empty panel').toEqual([]);
    await page.getByLabel('Your question').fill('Hi');
    await page.keyboard.press('Enter');
    await expect(conversation(page).getByText('Your tughra is ready.')).toBeVisible();
    expect(await axeViolations(page), 'with a reply').toEqual([]);
  });
}

/** /api/agent pausing for approval: the agent wants to send Tugrul a message, then (once answered) sends it. */
const NOTE = { message: 'Hi Tugrul, I would like to compare notes on your vitals setup.', name: 'Ada', email: 'ada@example.com' };
const PAUSED = [
  { type: 'start', messageId: 'thread-1' },
  { type: 'start-step' },
  { type: 'tool-input-start', toolCallId: 'm1', toolName: 'send_message', dynamic: true },
  { type: 'tool-input-available', toolCallId: 'm1', toolName: 'send_message', input: NOTE, dynamic: true },
  { type: 'tool-approval-request', approvalId: 'm1', toolCallId: 'm1' },
  { type: 'finish-step' },
  { type: 'finish' },
];
const RESUMED = [
  { type: 'start', messageId: 'thread-1' },
  { type: 'start-step' },
  { type: 'tool-output-available', toolCallId: 'm1', output: JSON.stringify({ sent: true }) },
  { type: 'finish-step' },
  { type: 'start-step' },
  { type: 'text-start', id: 't2' },
  { type: 'text-delta', id: 't2', delta: 'Sent. It is in his inbox now.' },
  { type: 'text-end', id: 't2' },
  { type: 'finish-step' },
  { type: 'finish' },
];

for (const theme of ['light', 'dark'] as const) {
  test(`a message to Tugrul goes only after the visitor chooses Send (${theme} theme)`, async ({ page, context }) => {
    await presetConsent(context, false);
    const bodies: { messages: { id: string; role: string; parts: { type: string; state?: string; approval?: unknown }[] }[] }[] = [];
    await page.route('**/api/agent', async (route) => {
      if (route.request().method() !== 'POST') return route.fulfill({ status: 204 });
      bodies.push(route.request().postDataJSON());
      await route.fulfill({
        status: 200,
        headers: { 'content-type': 'text/event-stream', 'x-vercel-ai-ui-message-stream': 'v1' },
        body: [...(bodies.length === 1 ? PAUSED : RESUMED).map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`), 'data: [DONE]\n\n'].join(''),
      });
    });
    await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [THEME_STORAGE_KEY, theme] as const);
    await page.goto('/');
    await askButton(page).click();
    await page.getByLabel('Your question').fill('Tell Tugrul I would like to compare notes. I am Ada, ada@example.com');
    await page.keyboard.press('Enter');

    const card = conversation(page).getByRole('figure').filter({ hasText: 'Message to Tugrul' });
    await expect(card.getByText(NOTE.message)).toBeVisible();
    await expect(card.getByText('replies to ada@example.com')).toBeVisible();
    await settled(page);
    expect(await axeViolations(page), 'asking for approval').toEqual([]);
    expect(bodies).toHaveLength(1);

    await card.getByRole('button', { name: 'Send to Tugrul' }).click();
    await expect(card.getByText('Sent to Tugrul')).toBeVisible();
    await expect(conversation(page).getByText('Sent. It is in his inbox now.')).toBeVisible();
    // The answer went back on the paused reply, which names the thread to resume.
    const last = bodies[1].messages.at(-1)!;
    expect(last).toMatchObject({ id: 'thread-1', role: 'assistant' });
    expect(last.parts.find((part) => part.type === 'dynamic-tool')).toMatchObject({ state: 'approval-responded', approval: { id: 'm1', approved: true } });
    await expect(card.getByRole('button', { name: 'Send to Tugrul' })).toBeHidden();
    expect(await axeViolations(page), 'sent').toEqual([]);
  });
}
