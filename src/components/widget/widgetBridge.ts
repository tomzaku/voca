// The /widget page runs inside another app's card (Dreamer's new tab). A link
// followed inside that iframe would open Voca inside the card, so the page
// around it is asked to open it instead; on its own, the widget opens a tab.

export const WIDGET_MESSAGE_SOURCE = 'voca-widget';

export type WidgetMessage = { source: typeof WIDGET_MESSAGE_SOURCE; type: 'open'; url: string };

export function isWidgetPath(): boolean {
  return window.location.pathname === `${import.meta.env.BASE_URL.replace(/\/+$/, '')}/widget`;
}

/** Opens a Voca page (`path` is in-app, like wordUrl's) in the page around the widget. */
export function openInVoca(path: string): void {
  const url = new URL(path.replace(/^\//, ''), window.location.origin + import.meta.env.BASE_URL).toString();
  if (window.parent === window) {
    window.open(url, '_blank', 'noopener');
    return;
  }
  const message: WidgetMessage = { source: WIDGET_MESSAGE_SOURCE, type: 'open', url };
  // Any embedder may receive it: it only carries a public Voca URL.
  window.parent.postMessage(message, '*');
}
