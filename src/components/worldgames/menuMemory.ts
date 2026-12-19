// What this device remembers about the keepers' menus: for each activity, how
// often it's been played, when last, and its best round (answers right of
// answered) — enough to mark a menu line New, or with its stars. A per-viewer
// convenience like a remembered tab, so it lives in localStorage: the menu
// reads fine without it (every line just shows as New).

const KEY = 'voca.world.menu.v1';
/** A round shorter than this doesn't set a best: 1 of 1 isn't three stars. */
const MIN_ROUND = 3;

export interface Round { right: number; total: number }
export interface ActivityRecord { plays: number; lastAt: number; best?: Round }
export type MenuMemory = Record<string, ActivityRecord>;

export function loadMenuMemory(): MenuMemory {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

const pct = (r?: Round) => (r && r.total ? r.right / r.total : -1);

/** An activity was played (opened, then left), with the answers given in it. */
export function recordPlay(id: string, round: Round) {
  try {
    const memory = loadMenuMemory();
    const was = memory[id] ?? { plays: 0, lastAt: 0 };
    const better = round.total >= MIN_ROUND
      && (pct(round) > pct(was.best) || (pct(round) === pct(was.best) && round.total > (was.best?.total ?? 0)));
    const best = better ? { right: round.right, total: round.total } : was.best;
    memory[id] = { plays: was.plays + 1, lastAt: Date.now(), ...(best ? { best } : {}) };
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // Private mode or full storage: the menu just won't remember.
  }
}

/** Three stars at 90%, two at 70%, one for any finished round. */
export function starsFor(best?: Round): 0 | 1 | 2 | 3 {
  const p = pct(best);
  if (p < 0) return 0;
  return p >= 0.9 ? 3 : p >= 0.7 ? 2 : 1;
}
