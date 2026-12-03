// Texts read on the Read Aloud tab, newest first, so a text can be opened
// again with one tap instead of pasted again. Kept on this device only — a
// convenience list, not a record worth a table.

export interface RecentRead {
  text: string;
  /** When it was last read, ms since epoch. */
  at: number;
}

export const MAX_RECENT_READS = 10;
const KEY = 'voca.readAloud.recent';

/** `list` with `text` at the top: a text read again moves up rather than
 *  appearing twice, and the oldest falls off past the limit. */
export function addRecentRead(list: RecentRead[], text: string, at = Date.now()): RecentRead[] {
  const t = text.trim();
  if (!t) return list;
  return [{ text: t, at }, ...list.filter((r) => r.text !== t)].slice(0, MAX_RECENT_READS);
}

export function removeRecentRead(list: RecentRead[], text: string): RecentRead[] {
  return list.filter((r) => r.text !== text);
}

export function loadRecentReads(): RecentRead[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((r): r is RecentRead => typeof r?.text === 'string' && typeof r?.at === 'number')
      .slice(0, MAX_RECENT_READS);
  } catch {
    return [];
  }
}

export function saveRecentReads(list: RecentRead[]): void {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* full or private: keep it in memory */ }
}
