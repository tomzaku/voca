// Client for the `mistakes` resource — see supabase/functions/mistakes.
//
//   GET  /mistakes ?after=&limit=   → { mistakes, hasMore, cursor }
//   POST /mistakes { mistakes }     → { saved }
//
// Quiet throughout: the app practises from its own copy (useMistakes), and
// whatever didn't reach the server goes with the next sync.

import { request } from './api';
import { MAX_BATCH, MAX_KEPT, type Mistake } from '../../supabase/functions/_shared/mistakes.ts';

/** Every mistake this account has, or null when they can't all be read. */
export async function listMistakes(): Promise<Mistake[] | null> {
  const all: Mistake[] = [];
  let after: string | undefined;
  // One page more than the app keeps, so a bad cursor can't loop for ever.
  for (let page = 0; page <= MAX_KEPT / MAX_BATCH; page++) {
    const res = await request.get<{ mistakes: Mistake[]; hasMore: boolean; cursor: string | null }>('/mistakes', { params: { after, limit: MAX_BATCH }, quiet: true });
    if (!res) return null;
    all.push(...res.mistakes);
    if (!res.hasMore || !res.cursor) break;
    after = res.cursor;
  }
  return all;
}

export async function saveMistakes(mistakes: Mistake[]): Promise<void> {
  for (let i = 0; i < mistakes.length; i += MAX_BATCH) {
    if (!await request.post<{ saved: number }>('/mistakes', { mistakes: mistakes.slice(i, i + MAX_BATCH) }, { quiet: true })) return;
  }
}
