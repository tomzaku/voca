// For the plan's tasks whose activity keeps no "done" marks of its own
// (podcasts, IELTS listening sections): which one the plan gave you last, on
// this device, so each day's task opens on the one after it rather than the
// same first item. Dialogues don't need this — they have practised marks.

const KEY = 'voca.world.planNext';

function read(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}; } catch { return {}; }
}

/** The item after the one given last time, wrapping round. Only reads — it
 *  runs in a state initialiser, which React may call twice. */
export function nextInLine<T extends { id: string }>(list: string, items: T[]): T | null {
  if (!items.length) return null;
  return items[(items.findIndex((x) => x.id === read()[list]) + 1) % items.length];
}

/** Remember what the plan gave, so the next task moves on from it. */
export function markGiven(list: string, id: string) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...read(), [list]: id })); } catch { /* private mode: it starts from the top again */ }
}
