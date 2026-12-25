import { describe, expect, it } from 'vitest';
import type { IeltsWritingQuestion } from '../data/ieltsWriting';
import { ieltsScoreParams, showsDescription, taskLabelId } from './ieltsWritingTask';

const base: IeltsWritingQuestion = { id: 'q', task: 1, category: 'line-graph', prompt: 'P', sampleAnswers: [], minWords: 150, timeMinutes: 20 };
const chart: IeltsWritingQuestion = {
  ...base,
  dataDescription: 'A rises.',
  chartData: { kind: 'line', xLabels: ['2000', '2010'], unit: '%', series: [{ name: 'A', values: [1, 2] }] },
};

describe('IELTS writing task', () => {
  it('holds a chart’s description back until the score, but not a map’s', () => {
    expect(showsDescription(chart, false)).toBe(false);
    expect(showsDescription(chart, true)).toBe(true);
    expect(showsDescription({ ...base, category: 'map', dataDescription: 'A map.' }, false)).toBe(true);
    expect(showsDescription({ ...base, category: 'letter' }, true)).toBe(false);
  });

  it('still sends the examiner the description, with the chart’s own figures', () => {
    expect(ieltsScoreParams(chart, ' essay ')).toMatchObject({
      category: 'line-graph', dataDescription: 'A rises.', figures: '(%) — A: 2000 = 1, 2010 = 2', essay: 'essay',
    });
  });

  it('calls a letter a letter', () => {
    expect(taskLabelId({ ...base, category: 'letter' })).toBe('writing.ieltsTask1LetterLabel');
  });
});
