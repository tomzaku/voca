// Client for `ai-mistake-drills` — new sentences with the same slip in them.
//
//   POST /ai-mistake-drills { mistakes } → { drills }, a list for each
//
// Quiet: without them the learner practises their own sentence again.

import { request } from './api';
import type { Drill } from '../../supabase/functions/_shared/mistakeDrills.ts';
import type { Mistake } from './mistakes';

export async function writeDrills(mistakes: Mistake[]): Promise<Drill[][] | null> {
  const res = await request.post<{ drills: Drill[][] }>(
    '/ai-mistake-drills',
    { mistakes: mistakes.map(({ said, better, why }) => ({ said, better, why })) },
    { quiet: true, timeout: 30_000 },
  );
  return res?.drills ?? null;
}
