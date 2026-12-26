// A learner's marked IELTS attempts as one list, newest first, with no UI.
// What a band is worked out from is lib/ieltsBand's.

import { resultId, type IeltsResult } from '../../supabase/functions/_shared/ieltsResults.ts';

export { IELTS_SKILLS, resultId, type IeltsResult, type IeltsSkill } from '../../supabase/functions/_shared/ieltsResults.ts';

/** Years of practice, and still small enough for the browser to hold. */
export const MAX_KEPT = 300;
/** An examiner's words are most of a result's size: only the newest keep theirs here. */
const FEEDBACK_KEPT = 60;

/** Both lists as one: an attempt never changes, so the same one twice is one. */
export function mergeResults(a: IeltsResult[], b: IeltsResult[]): IeltsResult[] {
  const byId = new Map<string, IeltsResult>();
  // The copy that still has the examiner's words is the one to keep.
  for (const r of [...a, ...b]) {
    const id = resultId(r);
    if (!byId.get(id)?.feedback) byId.set(id, r);
  }
  let words = 0;
  return [...byId].sort(([x], [y]) => (x < y ? 1 : x > y ? -1 : 0)).slice(0, MAX_KEPT).map(([, r]) => {
    if (!r.feedback || ++words <= FEEDBACK_KEPT) return r;
    return { ...r, feedback: undefined };
  });
}

/** This device's results the account hasn't got. `server` may be only the newest: older than its last isn't known to be missing. */
export function unsavedResults(local: IeltsResult[], server: IeltsResult[]): IeltsResult[] {
  const has = new Set(server.map(resultId));
  const oldest = server.length >= MAX_KEPT ? resultId(server[server.length - 1]) : '';
  return local.filter((r) => !has.has(resultId(r)) && resultId(r) > oldest);
}
