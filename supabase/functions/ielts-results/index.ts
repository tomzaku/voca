// The `ielts-results` resource — every IELTS attempt a learner has had marked,
// in all four skills, which is what their estimated band is worked out from.
//
//   GET  /ielts-results  ?after=&limit=   → { results, hasMore, cursor }   newest first
//   POST /ielts-results  { results }      → { saved }
//
// An attempt never changes once made, so sending one again is harmless and
// there's nothing to settle between two devices. Essays themselves are
// `ielts-submissions`; a mock test's Writing band is here beside its other three.
//
// Getting a band is the Pro-gated part (ai-ielts-*); keeping it is storage, so
// it isn't gated again.
//
// Pages by id, which starts with the time it was taken.
//
// Deploy: `npm run deploy:practice`

import { corsHeaders, jsonResponse, requireUser } from '../_shared/ai.ts';
import { MAX_BATCH, readFeedback, readResults, resultId, type IeltsResult } from '../_shared/ieltsResults.ts';

const MAX_CURSOR = 260;

function limitOf(raw: string | null): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 1 ? Math.min(Math.floor(n), MAX_BATCH) : MAX_BATCH;
}

/** Row → the client's shape. Column names stop here. */
function toResult(r: Record<string, unknown>): IeltsResult {
  const feedback = r.feedback ? readFeedback(r.feedback) : undefined;
  return {
    skill: r.skill as IeltsResult['skill'],
    itemId: r.item_id as string,
    at: Date.parse(r.taken_at as string),
    ...(r.mock ? { mock: r.mock as string } : {}),
    ...(r.total !== null ? { score: { correct: r.correct as number, total: r.total as number } } : {}),
    ...(r.band_low !== null ? { band: { low: Number(r.band_low), high: Number(r.band_high) } } : {}),
    ...(feedback ? { feedback } : {}),
  };
}

/** Exported for supabase/functions/_local/serve.ts — see progress/index.ts. */
export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const auth = await requireUser(req);
  if (!auth) return jsonResponse(401, { error: 'Please sign in to use this feature.' });
  const db = auth.supabase;

  try {
    if (req.method === 'GET') {
      const url = new URL(req.url);
      const limit = limitOf(url.searchParams.get('limit'));
      const after = url.searchParams.get('after')?.slice(0, MAX_CURSOR);
      let q = db.from('ielts_results').select('id, skill, item_id, taken_at, mock, correct, total, band_low, band_high, feedback')
        .eq('owner_id', auth.user.id).order('id', { ascending: false }).limit(limit);
      if (after) q = q.lt('id', after);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      const rows = data ?? [];
      return jsonResponse(200, {
        results: rows.map(toResult),
        hasMore: rows.length === limit,
        cursor: rows.length ? rows[rows.length - 1].id : null,
      });
    }

    if (req.method === 'POST') {
      let body: { results?: unknown } | null;
      try {
        body = await req.json();
      } catch {
        return jsonResponse(400, { error: 'Invalid JSON body.' });
      }
      if (!Array.isArray(body?.results)) return jsonResponse(400, { error: '"results" must be a list.' });
      const results = readResults(body.results, Date.now());
      if (results.length) {
        const { error } = await db.from('ielts_results').upsert(
          results.map((r) => ({
            owner_id: auth.user.id,
            id: resultId(r),
            skill: r.skill,
            item_id: r.itemId,
            taken_at: new Date(r.at).toISOString(),
            mock: r.mock ?? null,
            correct: r.score?.correct ?? null,
            total: r.score?.total ?? null,
            band_low: r.band?.low ?? null,
            band_high: r.band?.high ?? null,
            feedback: r.feedback ?? null,
          })),
          { onConflict: 'owner_id,id', ignoreDuplicates: true },
        );
        if (error) throw new Error(error.message);
      }
      return jsonResponse(200, { saved: results.length });
    }

    return jsonResponse(404, { error: 'Not found' });
  } catch (err) {
    console.error('[ielts-results]', err);
    return jsonResponse(500, { error: 'Something went wrong.' });
  }
}

if (import.meta.main) Deno.serve(handler);
