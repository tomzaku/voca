// Pro-only: scores a learner's spoken answers to one part of IELTS Speaking —
// a band for each criterion a transcript can show, what to say differently,
// and one of their own answers said better.
//
//   POST /ai-ielts-speaking { part, turns: [{ question, answer, seconds? }] }
//     → { score: { bandFluency, bandLexical, bandGrammar, summary, strengths,
//                  fixes: [{ said, better, why, kind?, lesson? }], improved: { question, text } | null } }   Pro
//     With `stream: true` the answer comes as JSON lines (application/x-ndjson):
//       { type: 'partial', score }  the bands, then more of it each time a field is finished
//       { type: 'done', score }  or  { type: 'error', error }  last
//   POST /ai-ielts-speaking/question { part, turns, planned }
//     → { question }   what the examiner asks next in a mock test: `planned`, fitted to
//       what the candidate just said                                                       Pro
//
// Pronunciation, the fourth criterion, isn't here: only words reach this
// function, never audio, and a transcript can't show how they sounded. The
// client puts its own on-device sound score beside the bands.
//
// Like ai-improve-writing, the model's JSON is read and checked here
// (_shared/ieltsSpeaking.ts), so the client gets real JSON. The questions come
// from the caller because the bank is client-side content. Nothing is stored.
//
// Deploy: `supabase functions deploy ai-ielts-speaking`

import { jsonLines, streamProvider } from '../_shared/aiStream.ts';
import {
  aiGate,
  callProvider,
  corsHeaders,
  jsonResponse,
} from '../_shared/ai.ts';
import {
  line,
  MIN_SPOKEN_WORDS,
  nextQuestionPrompt,
  parseSpeakingReply,
  partialSpeakingScore,
  readNextQuestion,
  readTurns,
  SPEAKING_PARTS,
  speakingPrompt,
  spokenWords,
} from '../_shared/ieltsSpeaking.ts';

/** Exported for supabase/functions/_local/serve.ts — see progress/index.ts. */
export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const parts = new URL(req.url).pathname.split('/').filter(Boolean);
  const path = parts.slice(parts.lastIndexOf('ai-ielts-speaking') + 1).join('/');
  if (path !== '' && path !== 'question') return jsonResponse(404, { error: 'Not found' });
  if (req.method !== 'POST') return jsonResponse(405, { error: 'Method not allowed' });

  const auth = await aiGate(req, { pro: true });
  if (auth instanceof Response) return auth;

  let params: Record<string, unknown>;
  try {
    params = (await req.json() ?? {}) as Record<string, unknown>;
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON body.' });
  }

  const part = SPEAKING_PARTS.find((p) => p === params.part);
  if (!part) return jsonResponse(400, { error: `"part" must be one of: ${SPEAKING_PARTS.join(', ')}.` });
  const turns = readTurns(params.turns);

  if (path === 'question') {
    const planned = line(params.planned, 300);
    if (!planned || !turns.length) return jsonResponse(400, { error: '"planned" and at least one answered turn are required.' });
    try {
      const { system, content } = nextQuestionPrompt(part, turns, planned);
      const raw = await callProvider(system, [{ role: 'user', content }], 300);
      return jsonResponse(200, { question: readNextQuestion(raw, planned) });
    } catch (err) {
      return jsonResponse(502, { error: (err as Error).message || 'AI provider error.' });
    }
  }

  if (spokenWords(turns) < MIN_SPOKEN_WORDS) {
    return jsonResponse(400, { error: `Say at least ${MIN_SPOKEN_WORDS} words before asking for a score.` });
  }

  if (params.stream === true) {
    return jsonLines(async (send) => {
      const { system, content } = speakingPrompt(part, turns);
      let shown = '';
      const raw = await streamProvider(system, [{ role: 'user', content }], 2000, (soFar) => {
        const partial = partialSpeakingScore(soFar, turns);
        const key = JSON.stringify(partial);
        if (partial && key !== shown) { shown = key; send({ type: 'partial', score: partial }); }
      });
      const score = parseSpeakingReply(raw, turns);
      if (!score) throw new Error("Couldn't read the examiner's response. Try again.");
      return { score };
    });
  }

  try {
    const { system, content } = speakingPrompt(part, turns);
    const raw = await callProvider(system, [{ role: 'user', content }], 2000);
    const score = parseSpeakingReply(raw, turns);
    if (!score) return jsonResponse(502, { error: "Couldn't read the examiner's response. Try again." });
    return jsonResponse(200, { score });
  } catch (err) {
    return jsonResponse(502, { error: (err as Error).message || 'AI provider error.' });
  }
}

if (import.meta.main) Deno.serve(handler);
