// Pro-only: scores an IELTS Writing essay against a prompt from the static
// question bank (src/data/ieltsWriting.ts), the way an examiner would — one
// band (0-9, half steps) per official criterion, plus an overall band and
// brief feedback.
//
//   POST /ai-ielts-writing { task, category?, prompt, dataDescription?,
//                            figures?, essay, stream? } → { text }   Pro
//   With `stream: true` the answer comes as JSON lines (application/x-ndjson):
//     { type: 'partial', fields }  the fields finished so far, from when every band is in
//     { type: 'done', text }  or  { type: 'error', error }  last
//
// `category: 'letter'` is General Training's Task 1: marked as a letter (tone,
// purpose, the bullet points), where every other Task 1 is a report on data.
// `figures` is the chart's own numbers — the learner reads them off the chart,
// so without them a correct figure the description skips looks invented.
//
// The prompt and (for Task 1) its data are supplied by the
// caller rather than looked up server-side — the question bank is client-side
// content (the same as IELTS Speaking/Dialogue/Podcast), so there's no table
// to look it up from. This stays a stateless scorer with no DB read of its
// own, same shape as `ai-mindmap` taking `words` directly rather than a
// saved-map id.
//
// `text` in the response is a JSON string the client parses into band scores
// + feedback (see src/lib/ieltsScoreResult.ts) and, if the caller chooses to
// keep it, saves via POST /ielts-submissions — this function itself never
// writes to the database.
//
// Deploy: `supabase functions deploy ai-ielts-writing`

import { jsonLines, streamProvider } from '../_shared/aiStream.ts';
import { LESSON_LIST } from '../_shared/grammarLessons.ts';
import { finishedFields } from '../_shared/partialJson.ts';
import {
  aiGate,
  BadRequest,
  type BuiltRequest,
  callProvider,
  corsHeaders,
  jsonResponse,
  optLine,
  reqStr,
} from '../_shared/ai.ts';

const BANDS = ['bandOverall', 'bandTask', 'bandCoherence', 'bandLexical', 'bandGrammar'];
const MAX_ESSAY = 8000;
const MIN_ESSAY_WORDS = 20;
// Map and process descriptions are the task itself, so they must not be cut.
const MAX_DATA = 2000;

const TASK_LABEL: Record<1 | 2, string> = {
  1: 'Task Achievement',
  2: 'Task Response',
};

function readTask(v: unknown): 1 | 2 {
  if (v === 1 || v === 2) return v;
  throw new BadRequest('"task" must be 1 or 2.');
}

function build(p: Record<string, unknown>): BuiltRequest {
  const task = readTask(p.task);
  const prompt = reqStr(p, 'prompt', 1000);
  const letter = task === 1 && p.category === 'letter';
  const dataDescription = optLine(p, 'dataDescription', MAX_DATA);
  const figures = optLine(p, 'figures', MAX_DATA);
  const essay = reqStr(p, 'essay', MAX_ESSAY);
  const wordCount = essay.split(/\s+/).filter(Boolean).length;
  if (wordCount < MIN_ESSAY_WORDS) {
    throw new BadRequest(`Write at least ${MIN_ESSAY_WORDS} words before asking for a score.`);
  }

  const taskLabel = TASK_LABEL[task];
  const context = letter
    ? `This is IELTS General Training Writing Task 1 (a letter).\n\nPrompt: ${prompt}\n\nFor Task Achievement, judge it as a letter: whether its purpose is clear, whether every bullet point in the prompt is covered and developed, and whether the tone, greeting and sign-off suit the person it is written to. It is not a report — do not ask for an overview, data or comparisons.`
    : task === 1
    ? `This is IELTS Academic Writing Task 1 (a report). The prompt refers to a visual the candidate could see; what it shows is given below for you to check their facts against.${figures ? '' : ' The candidate was given the same description, so credit their own wording over copying it.'}\n\nPrompt: ${prompt}${dataDescription ? `\n\nWhat it shows: ${dataDescription}` : ''}${figures ? `\n\nExact figures: ${figures}\n\nThey may have read these off an axis, so accept sensible approximations.` : ''}`
    : `This is IELTS Writing Task 2 (an essay).\n\nPrompt: ${prompt}`;

  const prompt_ = `${context}

The candidate's response (${wordCount} words):
"""
${essay}
"""

Score this response the way a certified IELTS examiner would, against the four official criteria: ${taskLabel}, Coherence and Cohesion, Lexical Resource, and Grammatical Range and Accuracy. Give each a band from 0 to 9 in half-band steps, then an overall band (also 0-9, half-band steps) following the standard rule of averaging the four and rounding to the nearest half band. Be realistic and specific, the way a real examiner report reads — don't default to a flattering score.

Return ONLY this JSON (no markdown fences, no commentary):
{
  "bandOverall": 6.5,
  "bandTask": 6,
  "bandCoherence": 7,
  "bandLexical": 6,
  "bandGrammar": 6.5,
  "summary": "2-3 sentences summarizing the response's overall band and the main reason for it",
  "strengths": ["short, specific strength", "..."],
  "improvements": ["short, specific, actionable thing to fix", "..."],
  "fixes": [{ "said": "the candidate's exact words, copied from the response", "better": "the same words put right", "why": "one short sentence", "kind": "grammar", "lesson": "past-simple-irregular" }]
}

"strengths" and "improvements" should have 2-4 items each, every item one short sentence pointing at something concrete in THIS response (a phrase, a missing linking device, a grammar slip) rather than generic advice.

"fixes": up to 8 language errors, the ones that matter most for the band, each different from the others. "said" is a phrase of 3 to 8 words copied character for character from the response, long enough to make sense alone, never a whole sentence; for a misspelt word it is just that word. "better" is the same phrase with only the error put right. Only list real errors: never swap correct wording for something fancier, never list punctuation or capital letters, and leave the list empty if nothing is wrong. "kind" is "grammar" for a broken rule (tense, article, plural, preposition, word order, word form), "vocabulary" for a wrong word or words that don't go together ("do a mistake"), or "spelling". "lesson", for grammar only: the id from the list below of the lesson that teaches the rule they broke; leave it out if none does.

Lessons, as id: title
${LESSON_LIST}`;

  return {
    system: `You are a certified IELTS examiner scoring ${letter ? 'General Training Writing Task 1 letters' : `Writing Task ${task} responses`}. Score strictly against the official band descriptors for ${taskLabel}, Coherence and Cohesion, Lexical Resource, and Grammatical Range and Accuracy. Return ONLY valid JSON matching the requested schema — no markdown fences, no commentary.`,
    messages: [{ role: 'user', content: prompt_ }],
    maxTokens: 2200,
  };
}

/** Exported for supabase/functions/_local/serve.ts — see progress/index.ts. */
export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse(405, { error: 'Method not allowed' });

  const auth = await aiGate(req, { pro: true });
  if (auth instanceof Response) return auth;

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

  if (params.stream === true) {
    return jsonLines(async (send) => {
      let shown = 0;
      const text = await streamProvider(built.system, built.messages, built.maxTokens, (soFar) => {
        const fields = finishedFields(soFar);
        const count = Object.keys(fields).length;
        // The bands are the first five fields asked for; fewer isn't a score yet.
        if (count > shown && BANDS.every((b) => b in fields)) { shown = count; send({ type: 'partial', fields }); }
      });
      return { text };
    });
  }

  try {
    const text = await callProvider(built.system, built.messages, built.maxTokens);
    return jsonResponse(200, { text });
  } catch (err) {
    return jsonResponse(502, { error: (err as Error).message || 'AI provider error.' });
  }
}

if (import.meta.main) Deno.serve(handler);
