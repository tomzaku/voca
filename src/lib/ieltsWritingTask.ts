import type { IeltsWritingQuestion } from '../data/ieltsWriting';
import { chartTables } from './ieltsChartTable';

// What every IELTS Writing screen (the page, the world's exam hall, the
// widget) does with a question the same way.

/** A letter is Task 1 too, but it isn't a report. */
export const taskLabelId = (q: IeltsWritingQuestion) =>
  q.task === 2 ? 'writing.ieltsTask2Label' : q.category === 'letter' ? 'writing.ieltsTask1LetterLabel' : 'writing.ieltsTask1Label';

export const categoryName = (category: string) => category.replace(/-/g, ' ');

/**
 * Whether the data's description shows yet. Beside a chart it's the overview
 * the learner is being asked to write, so it waits for the score. A map or a
 * process has no picture here — the words are the task, and always show.
 */
export const showsDescription = (q: IeltsWritingQuestion, scored: boolean) => !!q.dataDescription && (!q.chartData || scored);

/** The chart's numbers on one line: "Museum A: 2000 = 100, 2005 = 260; …". */
function figuresOf(q: IeltsWritingQuestion): string | undefined {
  if (!q.chartData) return undefined;
  return chartTables(q.chartData).map((t) => {
    const head = [t.title, t.unit && `(${t.unit})`].filter(Boolean).join(' ');
    const rows = t.rows.map(([name, ...values]) => `${name}: ${values.map((v, i) => `${t.columns[i + 1]} = ${v}`).join(', ')}`);
    return `${head ? `${head} — ` : ''}${rows.join('; ')}`;
  }).join('. ');
}

/** What the examiner is sent (ai-ielts-writing). */
export const ieltsScoreParams = (q: IeltsWritingQuestion, essay: string) => ({
  task: q.task,
  category: q.category,
  prompt: q.prompt,
  dataDescription: q.dataDescription,
  figures: figuresOf(q),
  essay: essay.trim(),
});
