'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { TURNSTILE_ACTION } from '@/lib/agent/turnstile';

interface TurnstileApi {
  render(container: HTMLElement, options: Record<string, unknown>): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
/** How long a message waits for a token before it goes without one (and the server refuses it). */
const TOKEN_WAIT_MS = 15_000;

let script: Promise<TurnstileApi> | undefined;
/** Loads Turnstile's script once, on first use (the Ask chat opening), never with the page. */
function loadTurnstile(): Promise<TurnstileApi> {
  script ??= new Promise((resolve, reject) => {
    const element = document.createElement('script');
    element.src = SCRIPT;
    element.async = true;
    element.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('Turnstile did not start')));
    element.onerror = () => {
      script = undefined;
      reject(new Error('Turnstile failed to load'));
    };
    document.head.append(element);
  });
  return script;
}

/**
 * Cloudflare Turnstile for the Ask chat. Renders an invisible widget into `container` (it only shows itself when
 * Cloudflare wants an interaction) and keeps one single-use token ready. `getToken()` hands it over and asks for the
 * next, so a message rarely waits. Without a site key it does nothing and `getToken()` resolves to `undefined`.
 */
export function useTurnstile(siteKey: string | undefined) {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const widget = useRef<{ api: TurnstileApi; id: string } | null>(null);
  const ready = useRef<string | undefined>(undefined);
  const waiting = useRef<((token: string | undefined) => void)[]>([]);

  useEffect(() => {
    if (!siteKey || !container) return;
    let cancelled = false;
    loadTurnstile()
      .then((api) => {
        if (cancelled) return;
        const id = api.render(container, {
          sitekey: siteKey,
          action: TURNSTILE_ACTION,
          appearance: 'interaction-only',
          size: 'flexible',
          theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
          'refresh-expired': 'auto',
          callback: (token: string) => {
            const next = waiting.current.shift();
            if (!next) {
              ready.current = token;
              return;
            }
            next(token);
            api.reset(id); // that one is spent: start on the next
          },
          'expired-callback': () => {
            ready.current = undefined;
          },
        });
        widget.current = { api, id };
      })
      .catch(() => {
        // No script (blocked or offline): messages go without a token and the server says no.
        for (const resolve of waiting.current.splice(0)) resolve(undefined);
      });
    return () => {
      cancelled = true;
      if (widget.current) widget.current.api.remove(widget.current.id);
      widget.current = null;
      ready.current = undefined;
    };
  }, [siteKey, container]);

  const getToken = useCallback(async (): Promise<string | undefined> => {
    if (!siteKey) return undefined;
    const token = ready.current;
    if (token) {
      ready.current = undefined;
      if (widget.current) widget.current.api.reset(widget.current.id);
      return token;
    }
    return new Promise((resolve) => {
      waiting.current.push(resolve);
      setTimeout(() => {
        const index = waiting.current.indexOf(resolve);
        if (index === -1) return;
        waiting.current.splice(index, 1);
        resolve(undefined);
      }, TOKEN_WAIT_MS);
    });
  }, [siteKey]);

  return { container: setContainer, getToken };
}
