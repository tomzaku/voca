import { create } from 'zustand';
import { safeLocalStorage } from '../lib/safeStorage';
import type { IpaAccent } from '../lib/sentenceIpa';

/** IPA under the words on the speaking pages: whether, and in which accent.
 *  One choice for all of them, kept on this device. */
export type IpaChoice = 'off' | IpaAccent;

// Read Aloud had it first, hence the name.
const KEY = 'voca.readAloud.ipa';
const ACCENT_KEY = 'voca.ipa.accent';
const accentIn = (v: unknown): IpaAccent | null => (v === 'us' || v === 'uk' ? v : null);

interface IpaState {
  choice: IpaChoice;
  /** The accent to come back to when it's switched on again. */
  accent: IpaAccent;
  pick: (choice: IpaChoice) => void;
}

export const useIpaChoice = create<IpaState>((set) => {
  const saved = accentIn(safeLocalStorage.getItem(KEY));
  return {
    choice: saved ?? 'off',
    accent: saved ?? accentIn(safeLocalStorage.getItem(ACCENT_KEY)) ?? 'us',
    pick: (choice) => {
      safeLocalStorage.setItem(KEY, choice);
      if (choice !== 'off') safeLocalStorage.setItem(ACCENT_KEY, choice);
      set(choice === 'off' ? { choice } : { choice, accent: choice });
    },
  };
});
