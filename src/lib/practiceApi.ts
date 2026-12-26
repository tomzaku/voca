// Client for the `practice` resource — see supabase/functions/practice.
//
//   GET  /practice ?after=&limit=   → { marks, hasMore, cursor }
//   POST /practice { marks }        → { saved }
//
// Quiet throughout: the app works from its own copy (usePracticeSync), and
// whatever didn't reach the server goes with the next sync.

import { request } from './api';
import { MAX_BATCH, type PracticeMark } from '../../supabase/functions/_shared/practice.ts';

/** Far more items than the banks hold, so a bad cursor can't loop for ever. */
const MAX_PAGES = 50;

/** Every mark this account has, or null when they can't all be read. */
export async function listPractice(): Promise<PracticeMark[] | null> {
  const all: PracticeMark[] = [];
  let after: string | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    const res = await request.get<{ marks: PracticeMark[]; hasMore: boolean; cursor: string | null }>('/practice', { params: { after, limit: MAX_BATCH }, quiet: true });
    if (!res) return null;
    all.push(...res.marks);
    if (!res.hasMore || !res.cursor) break;
    after = res.cursor;
  }
  return all;
}

export async function savePractice(marks: PracticeMark[]): Promise<void> {
  for (let i = 0; i < marks.length; i += MAX_BATCH) {
    if (!await request.post<{ saved: number }>('/practice', { marks: marks.slice(i, i + MAX_BATCH) }, { quiet: true })) return;
  }
}
