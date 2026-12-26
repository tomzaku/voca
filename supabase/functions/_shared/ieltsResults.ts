// Every marked IELTS attempt: the shape the `ielts-results` function keeps,
// shared with the app. Free of Deno imports so vitest can pin it
// (src/lib/ieltsResults.test.ts).

import { line, type SpeakingFix, type SpeakingScore } from './ieltsSpeaking.ts';
import { readSort } from './mistakes.ts';
import { readScore } from './practice.ts';

export const IELTS_SKILLS = ['listening', 'reading', 'writing', 'speaking'] as const;
export type IeltsSkill = (typeof IELTS_SKILLS)[number];

export interface IeltsResult {
  skill: IeltsSkill;
  /** What was answered: a section, a passage, a conversation, or a mock's two essays. */
  itemId: string;
  /** Epoch ms. */
  at: number;
  /** The mock test it was part of. */
  mock?: string;
  /** Listening and Reading: how many were right. */
  score?: { correct: number; total: number };
  /** Writing and Speaking: the band, or the half band it's between. */
  band?: { low: number; high: number };
  /** Speaking: the examiner's words, and the device's own sound score. */
  feedback?: { score: SpeakingScore; pronunciation: number | null };
}

/** The most one request may save. */
export const MAX_BATCH = 50;
const MAX_ITEM = 200;
const MAX_MOCK = 40;

/** Starts with the time, so ids sort by when; the same attempt always has the same one. */
export const resultId = (r: Pick<IeltsResult, 'skill' | 'itemId' | 'at'>) => `${String(r.at).padStart(13, '0')}:${r.skill}:${r.itemId}`;

const band = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 9 ? Math.round(v * 2) / 2 : null);

function readBand(v: unknown): IeltsResult['band'] {
  const low = band((v as { low?: unknown } | null)?.low), high = band((v as { high?: unknown } | null)?.high);
  return low !== null && high !== null && low <= high ? { low, high } : undefined;
}

/** Checked again on the way back in: it's shown as the examiner's own words. */
export function readFeedback(v: unknown): IeltsResult['feedback'] {
  const { score, pronunciation } = (v ?? {}) as { score?: Record<string, unknown>; pronunciation?: unknown };
  if (!score || typeof score !== 'object') return undefined;
  const bandFluency = band(score.bandFluency), bandLexical = band(score.bandLexical), bandGrammar = band(score.bandGrammar);
  if (bandFluency === null || bandLexical === null || bandGrammar === null) return undefined;
  const improved = score.improved as Record<string, unknown> | null | undefined;
  const text = typeof improved?.text === 'string' ? improved.text.trim().slice(0, 4000) : '';
  return {
    score: {
      bandFluency, bandLexical, bandGrammar,
      summary: line(score.summary, 800),
      strengths: (Array.isArray(score.strengths) ? score.strengths : []).map((s) => line(s, 300)).filter(Boolean).slice(0, 3),
      fixes: (Array.isArray(score.fixes) ? score.fixes : []).slice(0, 5).flatMap((f): SpeakingFix[] => {
        const said = line(f?.said, 300), better = line(f?.better, 300);
        return said && better ? [{ said, better, why: line(f?.why, 300), ...readSort(f?.kind, f?.lesson) }] : [];
      }),
      improved: text ? { question: line(improved?.question, 700), text } : null,
    },
    pronunciation: typeof pronunciation === 'number' && Number.isFinite(pronunciation) ? Math.min(100, Math.max(0, Math.round(pronunciation))) : null,
  };
}

/** The caller's results, clamped, one of each; ones without a mark are dropped. */
export function readResults(v: unknown, now: number): IeltsResult[] {
  if (!Array.isArray(v)) return [];
  const out = new Map<string, IeltsResult>();
  for (const r of v.slice(0, MAX_BATCH)) {
    const skill = IELTS_SKILLS.find((s) => s === r?.skill);
    const itemId = typeof r?.itemId === 'string' ? r.itemId.trim() : '';
    if (!skill || !itemId || itemId.length > MAX_ITEM) continue;
    if (typeof r.at !== 'number' || !Number.isFinite(r.at) || r.at < 0) continue;
    const counted = skill === 'listening' || skill === 'reading';
    const score = counted ? readScore(r.score) : undefined;
    const banded = counted ? undefined : readBand(r.band);
    if (!score && !banded) continue;
    const feedback = skill === 'speaking' ? readFeedback(r.feedback) : undefined;
    const mock = typeof r.mock === 'string' && r.mock.length <= MAX_MOCK ? r.mock : '';
    const read: IeltsResult = {
      skill, itemId, at: Math.min(Math.round(r.at), now),
      ...(mock && { mock }), ...(score && { score }), ...(banded && { band: banded }), ...(feedback && { feedback }),
    };
    out.set(resultId(read), read);
  }
  return [...out.values()];
}
