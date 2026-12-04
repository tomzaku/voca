import { create } from 'zustand';
import { loadMessages } from './catalogs';

// The interface language — separate from the language being learned and the
// mother language used for translations (src/lib/languages.ts). Those decide
// what words and translations are generated; this decides what the buttons say.

export type Locale = 'en' | 'vi';

export const LOCALES: { id: Locale; label: string; flag: string }[] = [
  // Each language is named in itself, so a user who can't read the current UI
  // can still find their own. Flags are Iconify icons rather than emoji, which
  // Windows renders as bare letters ("VN").
  { id: 'en', label: 'English', flag: 'circle-flags:us' },
  { id: 'vi', label: 'Tiếng Việt', flag: 'circle-flags:vn' },
];

const LOCALE_KEY = 'voca-ui-lang';

function isLocale(v: unknown): v is Locale {
  return v === 'en' || v === 'vi';
}

/** A BCP 47 tag's locale: any vi-* → Vietnamese, any en-* → English, else none. */
export function localeFromTag(tag: string | null | undefined): Locale | null {
  const lower = tag?.trim().toLowerCase() ?? '';
  if (lower === 'vi' || lower.startsWith('vi-')) return 'vi';
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  return null;
}

/** `?lang=vi-VN` from an app embedding Voca (Dreamer's new tab) wins for that page only, so it
 *  doesn't overwrite the choice saved in Voca itself; then a saved choice; then the browser's. */
export function pickLocale(
  search: string,
  stored: string | null,
  browserLangs: readonly string[],
): Locale {
  const fromUrl = localeFromTag(new URLSearchParams(search).get('lang'));
  if (fromUrl) return fromUrl;
  if (isLocale(stored)) return stored;
  return browserLangs.some((l) => l?.toLowerCase().startsWith('vi')) ? 'vi' : 'en';
}

function loadLocale(): Locale {
  let stored: string | null = null;
  try { stored = localStorage.getItem(LOCALE_KEY); } catch { /* ignore */ }
  const langs = typeof navigator === 'undefined'
    ? []
    : navigator.languages?.length ? navigator.languages : [navigator.language];
  return pickLocale(window.location.search, stored, langs);
}

function applyDom(locale: Locale) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale;
}

interface LocaleState {
  locale: Locale;
  /** Switches once `l`'s catalog has loaded, so nothing renders half-translated. */
  setLocale: (l: Locale) => Promise<void>;
}

const initialLocale: Locale = typeof window === 'undefined' ? 'en' : loadLocale();
applyDom(initialLocale);

export const useLocale = create<LocaleState>((set) => ({
  locale: initialLocale,
  setLocale: async (l) => {
    await loadMessages(l);
    try { localStorage.setItem(LOCALE_KEY, l); } catch { /* ignore */ }
    applyDom(l);
    set({ locale: l });
  },
}));
