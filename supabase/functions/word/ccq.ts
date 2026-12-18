// Concept check questions — the short questions an English teacher asks after
// introducing a word, to see whether the class has really understood it rather
// than just heard it: "borrow" → "Does the thing belong to you? (No)", "Will
// you give it back? (Yes)". The collection slide deck shows them as a step the
// teacher can turn on (see src/lib/slideFlow.ts).
//
// Same economics as usage.ts: generated once per word by its own small call,
// stored in word_ccq, and shared by everyone. A visitor only gets what's there.

import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { callProvider, stripFences, underRateLimit } from '../_shared/ai.ts';
import { keepAlive, type Svc } from './db.ts';
import type { CachedWord } from './cache.ts';

export interface Ccq { question: string; answer: string }

/** Most questions kept — a slide shows at most five. */
const MAX = 5;

const SYSTEM = 'You are an experienced CELTA-trained English teacher. Return ONLY valid JSON, no markdown, no explanation.';

/** Untrusted → questions: both fields present, trimmed, bounded. */
export function asCcqs(v: unknown): Ccq[] {
  const list = Array.isArray(v) ? v : (v && typeof v === 'object' ? (v as Record<string, unknown>).questions : null);
  const out: Ccq[] = [];
  for (const e of Array.isArray(list) ? list : []) {
    if (!e || typeof e !== 'object') continue;
    const r = e as Record<string, unknown>;
    const question = typeof r.question === 'string' ? r.question.trim().slice(0, 160) : '';
    const answer = typeof r.answer === 'string' ? r.answer.trim().slice(0, 60) : '';
    if (!question || !answer) continue;
    out.push({ question, answer });
    if (out.length === MAX) break;
  }
  return out;
}

async function generate(word: string, pos: string | undefined, definition: string): Promise<Ccq[]> {
  const prompt = `Write concept check questions (CCQs) for the English word "${word}"${pos ? ` (${pos})` : ''}, meaning: ${definition}

Return this exact JSON structure:
{ "questions": [{ "question": "a short question the teacher asks the class", "answer": "the expected answer" }] }

Rules:
- 3 to 5 questions that, together, check the core of the meaning — what makes this word different from near words.
- Mostly yes/no or either/or questions ("Is it big or small?"), answerable in one or two words.
- Use language simpler than the word itself, and never use the word or its family in a question.
- Mix the answers: not all "Yes".
- "answer" is short: "Yes", "No", "Small", "In the past".`;
  const raw = await callProvider(SYSTEM, [{ role: 'user', content: prompt }], 600);
  return asCcqs(JSON.parse(stripFences(raw)));
}

/**
 * A word's questions: stored, or generated now and stored. Any failure is [],
 * since a slide reads fine without them.
 */
export async function ccqFor(svc: Svc, userClient: SupabaseClient | null, cached: CachedWord): Promise<Ccq[]> {
  if (svc) {
    const { data: row } = await svc.from('word_ccq').select('questions').eq('word', cached.word).maybeSingle();
    if (row) return asCcqs(row.questions);
  }
  if (!userClient || !svc) return [];
  if (!await underRateLimit(userClient)) return [];
  try {
    console.log(`[word] AI call: ccq "${cached.word}"`);
    const questions = await generate(cached.word, cached.data.partOfSpeech, String(cached.data.definition));
    if (questions.length) {
      keepAlive(Promise.resolve(svc.from('word_ccq').upsert({ word: cached.word, questions }))
        .then((res: { error: unknown }) => { if (res.error) console.warn('[word] ccq write failed:', res.error); }));
    }
    return questions;
  } catch (err) {
    console.warn(`[word] ccq failed for "${cached.word}":`, (err as Error).message);
    return [];
  }
}
