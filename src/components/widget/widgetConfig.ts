// What the app around the widget can set through its address, over Voca's own
// settings: Dreamer's new tab passes its card's choices this way.

/** Voca's own "Speak word automatically" setting (Settings → Sound). */
export const AUTO_SPEAK_KEY = 'voca-auto-speak';

const onOff = (value: string | null): boolean | null =>
  value === '1' || value === 'true' ? true : value === '0' || value === 'false' ? false : null;

/** Speak the word once the answer shows: `?autoSpeak=1|0` when the host sets it, else Voca's setting. */
export function autoSpeakOnAnswer(search: string, stored: string | null): boolean {
  return onOff(new URLSearchParams(search).get('autoSpeak')) ?? stored === 'true';
}

export const widgetAutoSpeak = (): boolean =>
  autoSpeakOnAnswer(window.location.search, localStorage.getItem(AUTO_SPEAK_KEY));
