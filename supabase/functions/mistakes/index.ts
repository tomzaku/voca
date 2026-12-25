// The `mistakes` resource — what a learner got wrong in marked speaking (later
// writing too), and how far each is towards being learned.
//
//   GET  /mistakes  ?after=&limit=   → { mistakes, hasMore, cursor }
//   POST /mistakes  { mistakes }     → { saved }
//
// The app works from its own copy and may be offline, so a POST sends whatever
// changed there. Between two devices the newer copy of a mistake wins; that's
// settled in the database (keep_newer_mistake), where two saves can't race.
// Finding the mistakes is the Pro-gated part (ai-ielts-speaking); keeping them
// is storage, so it isn't gated again.
//
// Pages by key, not time: a mistake's key never changes, while practising one
// changes every time on it and would shuffle rows mid-walk.
//
// Deploy: `npm run deploy:mistakes`

import { corsHeaders, jsonResponse, requireUser } from '../_shared/ai.ts';
import { mistakeKey, readMistakes, readSort, type Mistake } from '../_shared/mistakes.ts';

const DEFAULT_PAGE = 100;
const MAX_PAGE = 200;
const MAX_CURSOR = 450;

function limitOf(raw: string | null): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 1 ? Math.min(Math.floor(n), MAX_PAGE) : DEFAULT_PAGE;
}

/** Row → the client's shape. Column names stop here. */
const toMistake = (r: Record<string, unknown>): Mistake => ({
  said: r.said as string,
  better: r.better as string,
  why: r.why as string,
  source: r.source as Mistake['source'],
  ...readSort(r.kind, r.lesson),
  step: r.step as number,
  dueAt: Date.parse(r.due_at as string),
  at: Date.parse(r.changed_at as string),
});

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
      let q = db.from('mistakes').select('key, said, better, why, source, kind, lesson, step, due_at, changed_at')
        .eq('owner_id', auth.user.id).order('key', { ascending: true }).limit(limit);
      if (after) q = q.gt('key', after);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      const rows = data ?? [];
      return jsonResponse(200, {
        mistakes: rows.map(toMistake),
        hasMore: rows.length === limit,
        cursor: rows.length ? rows[rows.length - 1].key : null,
      });
    }

    if (req.method === 'POST') {
      let body: { mistakes?: unknown } | null;
      try {
        body = await req.json();
      } catch {
        return jsonResponse(400, { error: 'Invalid JSON body.' });
      }
      if (!Array.isArray(body?.mistakes)) return jsonResponse(400, { error: '"mistakes" must be a list.' });
      const mistakes = readMistakes(body.mistakes, Date.now());
      if (mistakes.length) {
        const { error } = await db.from('mistakes').upsert(
          mistakes.map((m) => ({
            owner_id: auth.user.id,
            key: mistakeKey(m),
            said: m.said,
            better: m.better,
            why: m.why,
            source: m.source,
            kind: m.kind ?? null,
            lesson: m.lesson ?? null,
            step: m.step,
            due_at: new Date(m.dueAt).toISOString(),
            changed_at: new Date(m.at).toISOString(),
          })),
          { onConflict: 'owner_id,key' },
        );
        if (error) throw new Error(error.message);
      }
      return jsonResponse(200, { saved: mistakes.length });
    }

    return jsonResponse(404, { error: 'Not found' });
  } catch (err) {
    console.error('[mistakes]', err);
    return jsonResponse(500, { error: 'Something went wrong.' });
  }
}

if (import.meta.main) Deno.serve(handler);
