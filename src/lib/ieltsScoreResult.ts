// Parses the JSON the `ielts_writing` AI action returns (see
// supabase/functions/ai-ielts-writing/index.ts) into band scores plus brief
// feedback. Same best-effort convention as ./improveWritingApi.ts: a model
// that ignores the JSON instruction shouldn't break the feature, it should
// just come back with nothing to show.

import { readSort } from '../../supabase/functions/_shared/mistakes.ts';
import type { Fix } from './mistakes';

export interface IeltsScoreResult {
  bandOverall: number;
  bandTask: number;
  bandCoherence: number;
  bandLexical: number;
  bandGrammar: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  /** What was wrong, word for word. Only on a fresh score: the history doesn't keep them. */
  fixes?: Fix[];
}

function readBand(v: unknown): number | null {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 9) return null;
  return Math.round(v * 2) / 2;
}

function readStringList(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).map((s) => s.trim());
}

const flat = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '');

/** Whole words only: "he go" isn't a quote from "the government". */
const quotes = (text: string, said: string) =>
  new RegExp(`(^|\\W)${said.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\w)`).test(text);

/** The examiner's fixes, less any that quote what the essay never said or change nothing. */
function readFixes(v: unknown, essay: string): Fix[] {
  if (!Array.isArray(v)) return [];
  const written = flat(essay);
  return v.flatMap((f): Fix[] => {
    const said = flat(f?.said), better = flat(f?.better);
    return said && better && said !== better && quotes(written, said) ? [{ said, better, why: flat(f.why), ...readSort(f.kind, f.lesson) }] : [];
  });
}

/** Returns null on any parse failure — there's no partial-score fallback worth showing. */
export function parseIeltsScoreResult(raw: string, essay = ''): IeltsScoreResult | null {
  const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;
    const bandOverall = readBand(parsed.bandOverall);
    const bandTask = readBand(parsed.bandTask);
    const bandCoherence = readBand(parsed.bandCoherence);
    const bandLexical = readBand(parsed.bandLexical);
    const bandGrammar = readBand(parsed.bandGrammar);
    const summary = typeof parsed.summary === 'string' ? parsed.summary.trim() : '';
    if (bandOverall == null || bandTask == null || bandCoherence == null
      || bandLexical == null || bandGrammar == null || !summary) {
      return null;
    }
    const fixes = readFixes(parsed.fixes, essay);
    return {
      bandOverall,
      bandTask,
      bandCoherence,
      bandLexical,
      bandGrammar,
      summary,
      strengths: readStringList(parsed.strengths),
      improvements: readStringList(parsed.improvements),
      ...(fixes.length && { fixes }),
    };
  } catch {
    return null;
  }
}

/**
 * The fields finished so far of a score still being written: the bands with an
 * empty summary and lists until those are in. Null until every band is.
 */
export function partialIeltsScore(fields: Record<string, unknown>, essay = ''): IeltsScoreResult | null {
  const score = parseIeltsScoreResult(JSON.stringify({ ...fields, summary: fields.summary || '…' }), essay);
  return score && { ...score, summary: typeof fields.summary === 'string' ? fields.summary.trim() : '' };
}
