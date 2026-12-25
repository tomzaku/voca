// What an IELTS Speaking run sends to be marked, and how its bands read — the
// Speak page and the world's stage both go through here.

import { MIN_SPOKEN_WORDS, spokenWords, type SpeakingScore, type SpokenTurn } from '../../supabase/functions/_shared/ieltsSpeaking.ts';
import { gradeDictation } from './listeningRules';

export { MIN_SPOKEN_WORDS };

/** This much of the model answer heard, and it was read aloud rather than answered. */
const READ_MODEL_ACCURACY = 70;

interface Line { speaker: 'a' | 'b'; text: string }
interface Take { heard: string; score: number | null; seconds: number | null }

export interface SpokenRun {
  turns: SpokenTurn[];
  /** Turns left out because the model answer was read aloud: its band isn't the learner's. */
  readModel: number;
  /** The device's own sound score over the marked turns, 0–100; null where it can't score. */
  pronunciation: number | null;
  enough: boolean;
}

/** The candidate's ('b') own answers in a run, each with the question it answers. */
export function spokenRun(lines: Line[], results: ReadonlyMap<number, Take>): SpokenRun {
  const turns: SpokenTurn[] = [];
  const sounds: number[] = [];
  let readModel = 0;
  for (const [i, r] of [...results].sort((a, b) => a[0] - b[0])) {
    const answer = r.heard.trim();
    if (lines[i]?.speaker !== 'b' || !answer) continue;
    if (gradeDictation(lines[i].text, answer).accuracy >= READ_MODEL_ACCURACY) { readModel++; continue; }
    const question = lines.slice(0, i).reverse().find((l) => l.speaker === 'a')?.text ?? '';
    if (!question) continue;
    turns.push({ question, answer, ...(r.seconds ? { seconds: r.seconds } : {}) });
    if (r.score !== null) sounds.push(r.score);
  }
  return {
    turns, readModel,
    pronunciation: sounds.length ? Math.round(sounds.reduce((a, b) => a + b, 0) / sounds.length) : null,
    enough: spokenWords(turns) >= MIN_SPOKEN_WORDS,
  };
}

/**
 * Where the three bands put this run: a half-band range, not a number. One
 * part, marked from a transcript, without pronunciation, can't be surer.
 */
export function bandRange(s: Pick<SpeakingScore, 'bandFluency' | 'bandLexical' | 'bandGrammar'>): { low: number; high: number } {
  const mean = (s.bandFluency + s.bandLexical + s.bandGrammar) / 3;
  const low = Math.min(8.5, Math.floor(mean * 2) / 2);
  return { low, high: low + 0.5 };
}

export const rangeLabel = ({ low, high }: { low: number; high: number }) => `${low.toFixed(1)}–${high.toFixed(1)}`;

/** The whole test's band: the parts weigh the same, as they do for an examiner. */
export function overallRange(parts: Parameters<typeof bandRange>[0][]): { low: number; high: number } {
  const mean = (k: 'bandFluency' | 'bandLexical' | 'bandGrammar') => parts.reduce((n, p) => n + p[k], 0) / parts.length;
  return bandRange({ bandFluency: mean('bandFluency'), bandLexical: mean('bandLexical'), bandGrammar: mean('bandGrammar') });
}
