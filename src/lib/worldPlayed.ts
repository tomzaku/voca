// Which of the world's play spots you've opened at least once, kept on this
// device: the ones you haven't wear a "!" on the map (src/game/playSigns.ts).

const KEY = 'voca-world-played';

export function loadPlayed(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((g): g is string => typeof g === 'string') : [];
  } catch { return []; }
}

export function savePlayed(games: string[]): void {
  try { localStorage.setItem(KEY, JSON.stringify(games)); } catch { /* ignore */ }
}
