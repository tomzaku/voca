// A word list for a new collection, generated from a topic — the Pro
// alternative to "Ask ChatGPT" and pasting the answer back.
//
//   POST /ai-collection-words { topic, count?, stream? } → { words }
//   With `stream: true` the answer comes as JSON lines (application/x-ndjson):
//     { type: 'words', words }  the list so far, again each time it grows
//     { type: 'done', words }  or  { type: 'error', error }  last
//
// `topic` is the user's free-text request ("family", "IELTS collocations"),
// so it goes in a body. The reply is cleaned into bare lower-case words here,
// so the client gets a list, not prose; it still re-parses before saving.
//
// SECURITY: Pro only, signed-in, rate-limited; the prompt is fixed here.
//
// Deploy: `supabase functions deploy ai-collection-words`

import { jsonLines, streamProvider } from '../_shared/aiStream.ts';
import {
  aiGate,
  BadRequest,
  callProvider,
  corsHeaders,
  jsonResponse,
  reqStr,
  WRITER,
} from '../_shared/ai.ts';

/** Matches the collection form's count box. */
const DEFAULT_WORDS = 30;
const MAX_WORDS = 300;

/** Caller's count, clamped — an unbounded one is an unbounded token bill. */
function wordCount(v: unknown): number {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n > 0 ? Math.min(n, MAX_WORDS) : DEFAULT_WORDS;
}

function prompt(topic: string, count: number): string {
  return `List ${count} English vocabulary words or short phrases for this request: "${topic}".

Rules:
- Give exactly ${count} words
- Output ONLY the words, one per line
- lowercase, no numbering, no bullets, no explanations, no duplicates`;
}

/** One line of model output → a bare word, or '' to drop it. Mirrors src/lib/wordList.ts. */
function clean(line: string): string {
  const w = line
    .replace(/[‘’ʼ]/g, "'")
    .replace(/\s+(?:[-–—]|:)\s.*$/, '')
    .replace(/[:–—].*$/, '')
    .replace(/^\s*(?:[-*+•>]|\d+[.)])\s*/, '')
    .replace(/[\\*_`~"#[\]]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s.,!?'-]+|[\s.,!?'-]+$/g, '')
    .toLowerCase();
  return /^[a-z]+(?:[ '-][a-z]+)*$/.test(w) && w.length >= 2 ? w : '';
}

/** Exported for supabase/functions/_local/serve.ts — see progress/index.ts. */
export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse(405, { error: 'Method not allowed' });

  const auth = await aiGate(req, { pro: true });
  if (auth instanceof Response) return auth;

  let topic: string;
  let count: number;
  let stream: boolean;
  try {
    const params = (await req.json() ?? {}) as Record<string, unknown>;
    topic = reqStr(params, 'topic', 200);
    count = wordCount(params.count);
    stream = params.stream === true;
  } catch (err) {
    return jsonResponse(400, { error: err instanceof BadRequest ? err.message : 'Invalid JSON body.' });
  }

  const system = 'You generate vocabulary lists for a language-learning app. Return ONLY the list.';
  const messages = [{ role: 'user', content: prompt(topic, count) }];
  // ~4 tokens a word, doubled: a list that runs on past its count is cut off early.
  const maxTokens = 200 + count * 10;
  const listed = (text: string) => [...new Set(text.split(/[\n,;]+/).map(clean).filter(Boolean))].slice(0, count);

  if (stream) {
    return jsonLines(async (send) => {
      let sent = 0;
      const text = await streamProvider(system, messages, maxTokens, (soFar) => {
        // Up to the last line break: the line after it may be half a word.
        const words = listed(soFar.slice(0, soFar.lastIndexOf('\n') + 1));
        if (words.length > sent) { sent = words.length; send({ type: 'words', words }); }
      }, WRITER);
      return { words: listed(text) };
    });
  }

  try {
    return jsonResponse(200, { words: listed(await callProvider(system, messages, maxTokens, WRITER)) });
  } catch (err) {
    return jsonResponse(502, { error: (err as Error).message || 'AI provider error.' });
  }
}

if (import.meta.main) Deno.serve(handler);
