// Inside Voca's Mac app, pages talk to it through the `voca` message handler
// it gives every page: to sign in (Google refuses its own sign-in page inside
// an app's web view), to open Voca in the browser, and to be handed a word or
// some text from whatever the person had selected.
//
// The Windows and Linux app (desktop/) speaks the same messages through
// `window.vocaDesktop`, and the iOS app (ios/) through the same handler as the
// Mac's, so "in the Mac app" below means in any of them.

export type ToMac =
  | { type: 'sign-in' }
  | { type: 'open'; url: string }
  /** Voca's own light or dark switch was used: the app's windows follow. */
  | { type: 'theme'; theme: 'light' | 'dark' }
  /** Where today's plan stands, for the app's reminder to show as it's written. */
  | { type: 'plan-today'; done: boolean; title: string; body: string; action: string }
  /** Improved writing, to put back where it was selected (Mac app only: see canReplace). */
  | { type: 'replace'; text: string };

export type FromMac =
  | { type: 'look-up'; text: string }
  /** Writing to improve straight away. */
  | { type: 'improve'; text: string; editable?: boolean }
  /** The window's theme changed (the app's Theme menu, or macOS's own with System chosen). */
  | { type: 'theme'; theme: 'light' | 'dark' };

/** The window event the app sends its messages as. */
export const MAC_EVENT = 'voca-mac';

type Handler = { postMessage(message: ToMac): void };

const handler = (): Handler | undefined => {
  const app = window as unknown as {
    webkit?: { messageHandlers?: { voca?: Handler } };
    vocaDesktop?: Handler;
  };
  return app.webkit?.messageHandlers?.voca ?? app.vocaDesktop;
};

export const isInMacApp = (): boolean => !!handler();

/** Only the Mac app can paste writing back into the app it was selected in. The iOS app (ios/)
 *  has the same `voca` handler, and says which it is through `window.vocaApp`. */
export const canReplace = (): boolean => {
  const app = window as unknown as {
    webkit?: { messageHandlers?: { voca?: Handler } };
    vocaApp?: { platform?: string };
  };
  return !!app.webkit?.messageHandlers?.voca && app.vocaApp?.platform !== 'ios';
};

export function tellMac(message: ToMac): void {
  handler()?.postMessage(message);
}

/** Calls `listener` with each message the app sends this page; returns the way to stop. */
export function onMacMessage(listener: (message: FromMac) => void): () => void {
  const onEvent = (event: Event) => listener((event as CustomEvent<FromMac>).detail);
  window.addEventListener(MAC_EVENT, onEvent);
  return () => window.removeEventListener(MAC_EVENT, onEvent);
}
