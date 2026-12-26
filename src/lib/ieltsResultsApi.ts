// Client for the `ielts-results` resource — see supabase/functions/ielts-results.
//
//   GET  /ielts-results ?after=&limit=   → { results, hasMore, cursor }   newest first
//   POST /ielts-results { results }      → { saved }
//
// Quiet throughout: the app works from its own copy (useIeltsResults), and
// whatever didn't reach the server goes with the next sync.

import { request } from './api';
import { MAX_BATCH, type IeltsResult } from '../../supabase/functions/_shared/ieltsResults.ts';

/** The newest `most` results, or null when they can't all be read. */
export async function listIeltsResults(most: number): Promise<IeltsResult[] | null> {
  const all: IeltsResult[] = [];
  let after: string | undefined;
  while (all.length < most) {
    const res = await request.get<{ results: IeltsResult[]; hasMore: boolean; cursor: string | null }>('/ielts-results', { params: { after, limit: MAX_BATCH }, quiet: true });
    if (!res) return null;
    all.push(...res.results);
    // An empty page that says there's more would go round for ever.
    if (!res.hasMore || !res.cursor || !res.results.length) break;
    after = res.cursor;
  }
  return all.slice(0, most);
}

export async function saveIeltsResults(results: IeltsResult[]): Promise<void> {
  for (let i = 0; i < results.length; i += MAX_BATCH) {
    if (!await request.post<{ saved: number }>('/ielts-results', { results: results.slice(i, i + MAX_BATCH) }, { quiet: true })) return;
  }
}
