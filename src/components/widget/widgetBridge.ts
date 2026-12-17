// The /widget page runs inside another app's card (Dreamer's new tab). A link
// followed inside that iframe would open Voca inside the card, so the page
// around it is asked to open it instead; on its own, the widget opens a tab.

import { isInMacApp, tellMac } from '../apps/macApp';

export const WIDGET_MESSAGE_SOURCE = 'voca-widget';

export type WidgetMessage =
  | { source: typeof WIDGET_MESSAGE_SOURCE; type: 'open'; url: string }
  /** Nothing much to show (today's plan is done): the card may shrink to `height` px. */
  | { source: typeof WIDGET_MESSAGE_SOURCE; type: 'compact'; on: boolean; height?: number };

export function isWidgetPath(): boolean {
  return window.location.pathname === `${import.meta.env.BASE_URL.replace(/\/+$/, '')}/widget`;
}

/** Opens a Voca page (`path` is in-app, like wordUrl's) in the page around the widget. */
export function openInVoca(path: string): void {
  const url = new URL(path.replace(/^\//, ''), window.location.origin + import.meta.env.BASE_URL).toString();
  if (isInMacApp()) {
    // The Mac app signs in itself; anything else opens in the browser.
    tellMac(path === '/login' ? { type: 'sign-in' } : { type: 'open', url });
    return;
  }
  if (window.parent === window) {
    window.open(url, '_blank', 'noopener');
    return;
  }
  const message: WidgetMessage = { source: WIDGET_MESSAGE_SOURCE, type: 'open', url };
  // Any embedder may receive it: it only carries a public Voca URL.
  window.parent.postMessage(message, '*');
}

/** Tells the page around the widget it can shrink the card to `height`, or (null) that it can't. */
export function setCompact(height: number | null): void {
  if (window.parent === window) return;
  const message: WidgetMessage = height === null
    ? { source: WIDGET_MESSAGE_SOURCE, type: 'compact', on: false }
    : { source: WIDGET_MESSAGE_SOURCE, type: 'compact', on: true, height: Math.ceil(height) };
  window.parent.postMessage(message, '*');
}
