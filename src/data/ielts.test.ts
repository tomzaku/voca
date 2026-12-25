import { describe, expect, it } from 'vitest';
import { ieltsScoreParams } from '../lib/ieltsWritingTask';
import { ieltsConversations, ieltsTopics } from './englishIelts';
import { ieltsCategories, ieltsWritingQuestions, onPaper, randomIeltsWritingQuestion } from './ieltsWriting';

// Most of this content is written in batches (src/data/ielts/), so these pin
// what every batch must get right: unique ids, the right shapes, and enough
// of each kind.

const TASK1 = ['line-graph', 'bar-chart', 'pie-chart', 'table', 'process', 'map', 'letter'];
const TASK2 = ['opinion', 'discussion', 'advantages-disadvantages', 'problem-solution', 'two-part'];

describe('IELTS speaking', () => {
  it('has unique ids and titles', () => {
    const ids = ieltsConversations.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    const titles = ieltsConversations.map((c) => c.title.toLowerCase());
    expect(new Set(titles).size).toBe(titles.length);
  });

  it.each(['Part 1', 'Part 2', 'Part 3'] as const)('has more than 150 conversations for %s', (part) => {
    expect(ieltsConversations.filter((c) => c.part === part).length).toBeGreaterThan(150);
  });

  it('keeps each conversation well formed', () => {
    for (const c of ieltsConversations) {
      expect(ieltsTopics as readonly string[], c.id).toContain(c.topic);
      expect(c.exchanges.length, c.id).toBeGreaterThanOrEqual(2);
      expect(c.exchanges[0].role, c.id).toBe('examiner');
      c.exchanges.forEach((e, i) => {
        expect(e.role, `${c.id} #${i}`).toBe(i % 2 === 0 ? 'examiner' : 'candidate');
        expect(e.text.trim().length, `${c.id} #${i}`).toBeGreaterThan(0);
      });
    }
  });
});

describe('IELTS writing', () => {
  it('has unique ids and prompts', () => {
    const ids = ieltsWritingQuestions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    const prompts = ieltsWritingQuestions.map((q) => q.prompt.toLowerCase());
    expect(new Set(prompts).size).toBe(prompts.length);
  });

  it.each([1, 2] as const)('has more than 150 questions for Task %s', (task) => {
    expect(ieltsWritingQuestions.filter((q) => q.task === task).length).toBeGreaterThan(150);
  });

  it('gives Academic reports, General Training letters, and both the essays', () => {
    expect(ieltsCategories('general', 1)).toEqual(['letter']);
    expect(ieltsCategories('academic', 1)).not.toContain('letter');
    expect(ieltsCategories('general', 2)).toEqual(ieltsCategories('academic', 2));
  });

  it('picks within the filter, and not the same question twice running', () => {
    for (let i = 0; i < 50; i++) {
      const first = randomIeltsWritingQuestion({ paper: 'academic', task: 1, category: 'map' });
      const next = randomIeltsWritingQuestion({ paper: 'academic', task: 1, category: 'map' }, first.id);
      expect(next.category).toBe('map');
      expect(next.id).not.toBe(first.id);
      expect(onPaper(randomIeltsWritingQuestion({ paper: 'general' }), 'general')).toBe(true);
    }
  });

  // The scorer cuts anything past its caps (MAX_DATA in ai-ielts-writing).
  it('sends the scorer nothing it would cut short', () => {
    for (const q of ieltsWritingQuestions) {
      const p = ieltsScoreParams(q, 'x');
      expect(q.prompt.length, q.id).toBeLessThanOrEqual(1000);
      expect(p.dataDescription?.length ?? 0, q.id).toBeLessThanOrEqual(2000);
      expect(p.figures?.length ?? 0, q.id).toBeLessThanOrEqual(2000);
    }
  });

  it('keeps each question well formed', () => {
    for (const q of ieltsWritingQuestions) {
      expect(q.task === 1 ? TASK1 : TASK2, q.id).toContain(q.category);
      expect(q.minWords, q.id).toBe(q.task === 1 ? 150 : 250);
      expect(q.timeMinutes, q.id).toBe(q.task === 1 ? 20 : 40);
      expect(q.sampleAnswers.length, q.id).toBe(3);
      const bands = q.sampleAnswers.map((a) => a.band);
      expect([...bands].sort((a, b) => a - b), q.id).toEqual(bands);
      for (const a of q.sampleAnswers) {
        expect(a.text.trim().length, q.id).toBeGreaterThan(200);
        expect(a.explanation.trim().length, q.id).toBeGreaterThan(40);
      }
      if (q.task === 1 && q.category !== 'letter') expect(q.dataDescription, q.id).toBeTruthy();
      const d = q.chartData;
      if (!d) continue;
      if (d.kind === 'line') d.series.forEach((s) => expect(s.values.length, q.id).toBe(d.xLabels.length));
      if (d.kind === 'bar') d.series.forEach((s) => expect(s.values.length, q.id).toBe(d.categories.length));
      if (d.kind === 'table') d.rows.forEach((r) => expect(r.length, q.id).toBe(d.columns.length));
      if (d.kind === 'pie') d.charts.forEach((c) => expect(c.slices.reduce((n, s) => n + s.value, 0), q.id).toBeGreaterThan(95));
    }
  });
});
