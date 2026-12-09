/** The window event that opens the Ask chat from anywhere on the page (`AskLauncher` listens for it). */
export const ASK_OPEN_EVENT = 'ask:open';

/** Opens the Ask chat, as a click on the Ask button would. Safe to import anywhere: it loads nothing. */
export const openAsk = () => window.dispatchEvent(new Event(ASK_OPEN_EVENT));
