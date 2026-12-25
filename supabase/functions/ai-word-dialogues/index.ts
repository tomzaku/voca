// Three short example dialogues that use a given word — the "Conversation"
// half of Learn with AI on a flash card.
//
//   POST /ai-word-dialogues { word, fresh? } → { text }
//
// Shared by everyone: the first learner to open a word generates its
// conversation and it's stored in word_dialogues; everyone after reads that
// copy, with no AI call and no rate limit spent. `fresh: true` (the "new
// conversation" button) generates another and replaces the stored one.
//
// SECURITY: params are validated below; the system prompt is fixed here and
// never reaches the client. A signed-in user is required, and generating is
// rate-limited. Only the service role writes the table, so what's stored is
// always what the model said.
//
// Deploy: `supabase functions deploy ai-word-dialogues`

import {
  BadRequest,
  type BuiltRequest,
  callProvider,
  corsHeaders,
  jsonResponse,
  reqStr,
  requireUser,
  serviceClient,
  underRateLimit,
  WRITER,
} from '../_shared/ai.ts';

/** A reply worth keeping: at least one A/B exchange in the expected format. */
function looksLikeDialogue(text: string): boolean {
  return text.split('\n').filter((l) => /^[AB]:\s*\S/.test(l.trim())).length >= 2;
}

function build(p: Record<string, unknown>): BuiltRequest {
  const word = reqStr(p, 'word', 100);
  return {
    system: 'You generate short example dialogues for vocabulary learning. Return ONLY the dialogues, no extra text.',
    messages: [{
      role: 'user',
      content: `Create 3 short, natural dialogues (2 lines each) that naturally use the word "${word}".

Format exactly like this:
A: sentence using the word
B: response

A: another use
B: response

A: third use
B: response`,
    }],
    maxTokens: 300,
  };
}

/** Exported for supabase/functions/_local/serve.ts — see progress/index.ts. */
export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse(405, { error: 'Method not allowed' });

  let params: Record<string, unknown>;
  try {
    params = (await req.json() ?? {}) as Record<string, unknown>;
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON body.' });
  }

  let built: BuiltRequest;
  try {
    built = build(params);
  } catch (err) {
    if (err instanceof BadRequest) return jsonResponse(400, { error: err.message });
    return jsonResponse(400, { error: 'Invalid request parameters.' });
  }
  const key = reqStr(params, 'word', 100).trim().toLowerCase();
  const fresh = params.fresh === true;

  // The stored copy, unless a new one was asked for. A failed read just means
  // generating — the cache is an optimisation, never a reason to fail.
  const svc = serviceClient();
  const [auth, stored] = await Promise.all([
    requireUser(req),
    svc && !fresh ? svc.from('word_dialogues').select('text').eq('word', key).maybeSingle() : null,
  ]);
  if (!auth) return jsonResponse(401, { error: 'Please sign in to use AI features.' });
  if (stored?.data?.text) return jsonResponse(200, { text: stored.data.text });

  if (!await underRateLimit(auth.supabase)) {
    return jsonResponse(429, { error: 'Too many requests — please slow down and try again shortly.' });
  }

  let text: string;
  try {
    text = await callProvider(built.system, built.messages, built.maxTokens, WRITER);
  } catch (err) {
    return jsonResponse(502, { error: (err as Error).message || 'AI provider error.' });
  }
  if (svc && looksLikeDialogue(text)) {
    const { error } = await svc.from('word_dialogues').upsert({ word: key, text, created_at: new Date().toISOString() });
    if (error) console.error('[ai-word-dialogues] store failed', error.message);
  }
  return jsonResponse(200, { text });
}

if (import.meta.main) Deno.serve(handler);
