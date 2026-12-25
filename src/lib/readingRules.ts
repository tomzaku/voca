// How IELTS Reading is numbered and marked, with no UI.

import type { ReadingGroup, ReadingPassage, ReadingQuestion } from '../data/ieltsReading';

/** Twenty minutes a passage: sixty for the test's three. */
export const READING_SECONDS = 20 * 60;

export const TRUTHS = ['TRUE', 'FALSE', 'NOT GIVEN'] as const;
export const letter = (i: number) => String.fromCharCode(65 + i);
export const numeral = (i: number) => ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'][i];

export interface NumberedQuestion extends ReadingQuestion { n: number }
export interface NumberedGroup extends Omit<ReadingGroup, 'questions'> { questions: NumberedQuestion[] }

/** The groups with their questions numbered straight through, from 1. */
export function numbered(p: ReadingPassage): NumberedGroup[] {
  let n = 0;
  return p.groups.map((g) => ({ ...g, questions: g.questions.map((q) => ({ ...q, n: ++n })) }));
}

export const questionCount = (p: ReadingPassage) => p.groups.reduce((n, g) => n + g.questions.length, 0);

/** Answers by question number; unanswered ones are missing or blank. */
export type ReadingAnswers = Record<number, string>;

// Capitals and stray spaces don't matter on the answer sheet; spelling does.
const tidy = (s: string) => s.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, ' ').trim().replace(/[.,;:!?]+$/, '');

export const isRight = (q: ReadingQuestion, given: string | undefined) => !!given && q.answers.some((a) => tidy(a) === tidy(given));

export const answeredCount = (answers: ReadingAnswers) => Object.values(answers).filter((a) => a.trim()).length;

export const rightCount = (p: ReadingPassage, answers: ReadingAnswers) =>
  numbered(p).flatMap((g) => g.questions).filter((q) => isRight(q, answers[q.n])).length;

/** A paragraph cut round the words that prove an answer; null when it isn't here. */
export function around(paragraph: string, proof: string | undefined): [before: string, proof: string, after: string] | null {
  const at = proof ? paragraph.indexOf(proof) : -1;
  return at < 0 ? null : [paragraph.slice(0, at), proof!, paragraph.slice(at + proof!.length)];
}
