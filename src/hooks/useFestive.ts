import { create } from 'zustand';
import { festiveSeason, parseFestiveMode, type FestiveMode, type Season } from '../lib/festive';

// The festive-decorations setting — Auto (the seasons' dates), one season
// whatever the date, or Off — kept per device like the light/dark theme
// (useTheme). While decorations are up, <html> carries data-festive with the
// season's name, and the world watches `season` to dress itself.

const KEY = 'voca-festive';

function load(): FestiveMode {
  try { return parseFestiveMode(localStorage.getItem(KEY)); } catch { return 'auto'; }
}

function applyDom(season: Season | null) {
  if (typeof document === 'undefined') return;
  if (season) document.documentElement.setAttribute('data-festive', season);
  else document.documentElement.removeAttribute('data-festive');
}

interface FestiveState {
  mode: FestiveMode;
  /** The season whose decorations are up right now — the mode, read against today's date. */
  season: Season | null;
  setMode: (m: FestiveMode) => void;
}

const initialMode = typeof window === 'undefined' ? 'auto' : load();
const initialSeason = festiveSeason(initialMode, new Date());
applyDom(initialSeason);

export const useFestive = create<FestiveState>((set) => ({
  mode: initialMode,
  season: initialSeason,
  setMode: (mode) => {
    try { localStorage.setItem(KEY, mode); } catch { /* ignore */ }
    const season = festiveSeason(mode, new Date());
    applyDom(season);
    set({ mode, season });
  },
}));
