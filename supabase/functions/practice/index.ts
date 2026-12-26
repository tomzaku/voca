// The `practice` resource — which speaking, listening and reading items a
// learner has done or saved, and the last score on each.
//
//   GET  /practice  ?after=&limit=   → { marks, hasMore, cursor }
//   POST /practice  { marks }        → { saved }
//
// The app works from its own copy and may be offline, so a POST sends whatever
// changed there. Between two devices the newer copy of a mark wins; that's
// settled in the database (keep_newer_practice), where two saves can't race.
//
// Pages by key, not time: a mark's key never changes, while practising the item
// again changes its time and would shuffle rows mid-walk.
//
// Deploy: `npm run deploy:practice`

import { corsHeaders, jsonResponse, requireUser } from '../_shared/ai.ts';
import { markKey, MAX_BATCH, readMarks, splitKey, type PracticeMark } from '../_shared/practice.ts';

const DEFAULT_PAGE = 100;
const MAX_CURSOR = 140;

function limitOf(raw: string | null): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 1 ? Math.min(Math.floor(n), MAX_BATCH) : DEFAULT_PAGE;
}

/** Row → the client's shape. Column names stop here. */
function toMark(r: Record<string, unknown>): PracticeMark[] {
  const item = splitKey(r.key as string);
  if (!item) return [];
  return [{
    ...item,
    count: r.times as number,
    ...(r.practiced_at ? { practicedAt: Date.parse(r.practiced_at as string) } : {}),
    saved: r.saved as boolean,
    ...(r.total !== null ? { score: { correct: r.correct as number, total: r.total as number } } : {}),
    at: Date.parse(r.changed_at as string),
  }];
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
      let q = db.from('practice_marks').select('key, times, practiced_at, saved, correct, total, changed_at')
        .eq('owner_id', auth.user.id).order('key', { ascending: true }).limit(limit);
      if (after) q = q.gt('key', after);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      const rows = data ?? [];
      return jsonResponse(200, {
        marks: rows.flatMap(toMark),
        hasMore: rows.length === limit,
        cursor: rows.length ? rows[rows.length - 1].key : null,
      });
    }

    if (req.method === 'POST') {
      let body: { marks?: unknown } | null;
      try {
        body = await req.json();
      } catch {
        return jsonResponse(400, { error: 'Invalid JSON body.' });
      }
      if (!Array.isArray(body?.marks)) return jsonResponse(400, { error: '"marks" must be a list.' });
      const marks = readMarks(body.marks, Date.now());
      if (marks.length) {
        const { error } = await db.from('practice_marks').upsert(
          marks.map((m) => ({
            owner_id: auth.user.id,
            key: markKey(m),
            times: m.count,
            practiced_at: m.practicedAt === undefined ? null : new Date(m.practicedAt).toISOString(),
            saved: m.saved,
            correct: m.score?.correct ?? null,
            total: m.score?.total ?? null,
            changed_at: new Date(m.at).toISOString(),
          })),
          { onConflict: 'owner_id,key' },
        );
        if (error) throw new Error(error.message);
      }
      return jsonResponse(200, { saved: marks.length });
    }

    return jsonResponse(404, { error: 'Not found' });
  } catch (err) {
    console.error('[practice]', err);
    return jsonResponse(500, { error: 'Something went wrong.' });
  }
}

if (import.meta.main) Deno.serve(handler);
