import { describe, expect, it } from 'vitest';
import { MAX_KEPT, readFixList, readMistakes } from '../../supabase/functions/_shared/mistakes.ts';
import { GRAMMAR_LESSON_TITLES } from '../../supabase/functions/_shared/grammarLessons.ts';
import { GRAMMAR_LESSONS } from '../data/grammar';
import { addFixes, answered, dismissed, dueMistakes, keptMistakes, LEARNED, mergeMistakes, mistakeLessons, nextMistakes, restored, saidPhrase, settleFixes, weakLesson, wrotePhrase, type Mistake } from './mistakes';
import { lessonTitle } from './lessonTitles';

const NOW = new Date(2026, 11, 25, 21, 0).getTime();
const day = (n: number) => new Date(2026, 11, 25 + n, 8, 0).getTime();
const fix = { said: 'it make me relax', better: 'it relaxes me', why: 'x' };
const [one] = addFixes([], [fix], NOW);

describe('practising your own mistakes', () => {
  it('keeps what can be said, once', () => {
    const list = addFixes([one], [
      { ...fix, said: 'It make me relax.' },
      { said: 'a big house', better: 'a large / spacious house', why: '' },
      { said: 'I am agree', better: 'i am agree.', why: '' },
      { said: 'x', better: Array(20).fill('word').join(' '), why: '' },
    ], NOW + 5);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ better: 'it relaxes me', step: 0, at: NOW + 5 });
  });

  it('comes back further off each time it is right, from the morning', () => {
    let m = one;
    const gaps: number[] = [];
    for (let i = 0, now = NOW; i < LEARNED; i++) {
      m = answered(m, true, now);
      gaps.push(Math.round((m.dueAt - new Date(now).setHours(0, 0, 0, 0)) / 86_400_000));
      now = m.dueAt + 1000;
    }
    expect(gaps.slice(0, 4)).toEqual([1, 3, 7, 16]);
    expect(dueMistakes([m], NOW + 1e12)).toEqual([]);
    expect(dueMistakes([answered(one, true, NOW)], day(0))).toEqual([]);
    expect(dueMistakes([answered(one, true, NOW)], day(1))).toHaveLength(1);
  });

  it('starts over when wrong, and when it is made again', () => {
    const far = answered(answered(one, true, NOW), true, NOW);
    expect(answered(far, false, NOW)).toMatchObject({ step: 0 });
    expect(dueMistakes(addFixes([dismissed(one, NOW)], [fix], NOW + 1), NOW + 1)).toHaveLength(1);
  });

  it('keeps learned ones to look back over, but not ones that were never theirs', () => {
    let learned = one;
    for (let i = 0; i < LEARNED; i++) learned = answered(learned, true, Math.max(NOW, learned.dueAt));
    const other: Mistake = { ...one, said: 'in home', better: 'at home' };
    expect(learned.step).toBe(LEARNED);
    expect(keptMistakes([learned, dismissed(one, NOW), other])).toEqual([other, learned]);
  });

  it('comes back as it was when a removal is undone', () => {
    const m = answered(one, true, NOW);
    const back = restored(m, NOW + 5);
    expect(back).toEqual({ ...m, at: NOW + 5 });
    expect(mergeMistakes([back], [dismissed(m, NOW + 1)]).all).toEqual([back]);
  });

  it('wants every letter when it is typed', () => {
    expect(wrotePhrase('She goes to school', 'she goes to school.')).toBe(true);
    expect(wrotePhrase('school', 'I went to school')).toBe(true);
    expect(wrotePhrase('school', 'scool')).toBe(false);
    expect(wrotePhrase('school', '')).toBe(false);
  });

  it('can be practised again before it is due, which only counts when wrong', () => {
    const m = answered(one, true, NOW);
    expect(nextMistakes([m], NOW + 1)).toEqual([m]);
    expect(answered(m, true, NOW + 1)).toEqual({ ...m, at: NOW + 1 });
    expect(answered(m, false, NOW + 1)).toMatchObject({ step: 0 });
    expect(nextMistakes([m, one], NOW + 1)).toEqual([one]);
  });

  it('takes the newer copy of each between two devices', () => {
    const mine = answered(one, true, NOW + 10);
    const other: Mistake = { ...one, said: 'I was child', better: 'I was a child' };
    const { all, unsaved } = mergeMistakes([mine], [one, other]);
    expect(all).toHaveLength(2);
    expect(unsaved).toEqual([mine]);
    expect(mergeMistakes([one], [mine])).toEqual({ all: [mine], unsaved: [] });
  });

  it('lets go of learned ones first', () => {
    const many = Array.from({ length: MAX_KEPT }, (_, i): Mistake => ({ ...one, said: `wrong ${i}`, at: i + 1, step: i === 150 ? LEARNED : 0 }));
    const list = addFixes(many, [fix], NOW);
    expect(list).toHaveLength(MAX_KEPT);
    expect(list.some((m) => m.said === 'wrong 150')).toBe(false);
  });

  it('hears it alone or inside a sentence, but not the mistake', () => {
    expect(saidPhrase('it relaxes me', 'It relaxes me.')).toBe(true);
    expect(saidPhrase('it relaxes me', 'I like cooking because it relaxes me after work')).toBe(true);
    expect(saidPhrase('it relaxes me', 'it make me relax')).toBe(false);
    expect(saidPhrase('when I was a child', 'when I was child')).toBe(false);
  });

  it('says what became of last time’s fixes, and nothing of ones that never came up', () => {
    const fixes = [fix, { said: 'when I was child', better: 'when I was a child', why: '' }, { said: 'in home', better: 'at home', why: '' }];
    expect(settleFixes(fixes, 'it relaxes me like when I was child')).toEqual([
      { said: fix.said, better: fix.better, fixed: true },
      { said: 'when I was child', better: 'when I was a child', fixed: false },
    ]);
  });
});

describe('what sort of mistake it is', () => {
  const sorted = { ...fix, kind: 'grammar', lesson: 'present-simple' } as const;
  it('is kept, and not lost to a copy that never knew it', () => {
    const [m] = addFixes([one], [sorted], NOW + 1);
    expect(m).toMatchObject({ kind: 'grammar', lesson: 'present-simple' });
    expect(addFixes([m], [fix], NOW + 2)[0]).toMatchObject({ kind: 'grammar', lesson: 'present-simple' });
    expect(mergeMistakes([{ ...one, at: NOW + 9 }], [m]).all[0]).toMatchObject({ at: NOW + 9, lesson: 'present-simple' });
  });
  it('is only what the course and the app know', () => {
    const read = (kind: unknown, lesson: unknown) => { const [m] = readMistakes([{ ...one, kind, lesson }], NOW); return [m.kind, m.lesson]; };
    expect(read('grammar', 'present-simple')).toEqual(['grammar', 'present-simple']);
    expect(read('grammar', 'no-such-lesson')).toEqual(['grammar', undefined]);
    expect(read('vocabulary', 'present-simple')).toEqual(['vocabulary', undefined]);
    expect(read('style', 'constructor')).toEqual([undefined, undefined]);
  });
  it('names the same lessons the course has', () => {
    expect(GRAMMAR_LESSON_TITLES).toEqual(Object.fromEntries(GRAMMAR_LESSONS.map((l) => [l.id, l.title.en])));
    expect(GRAMMAR_LESSONS.map((l) => lessonTitle(l.id, 'vi'))).toEqual(GRAMMAR_LESSONS.map((l) => l.title.vi));
  });
});

describe('the lesson the mistakes ask for', () => {
  const never = () => null;
  const m = (said: string, lesson?: string, more: Partial<Mistake> = {}): Mistake => ({ ...one, said, kind: 'grammar', lesson, ...more });
  it('is none without mistakes, or with none that a lesson covers', () => {
    expect(weakLesson([], never)).toBeUndefined();
    expect(weakLesson([one, m('a'), m('b', 'no-such-lesson')], never)).toBeUndefined();
    expect(weakLesson([m('a', 'plural-nouns', { step: LEARNED })], never)).toBeUndefined();
  });
  it('is the one behind most of them, the latest breaking a tie', () => {
    expect(weakLesson([m('a', 'plural-nouns'), m('b', 'present-simple'), m('c', 'plural-nouns')], never)).toBe('plural-nouns');
    expect(mistakeLessons([m('a', 'present-simple'), m('b', 'plural-nouns'), m('c', 'plural-nouns'), m('d'), m('e', 'plural-nouns', { step: LEARNED })]))
      .toEqual([{ lesson: 'plural-nouns', n: 2 }, { lesson: 'present-simple', n: 1 }]);
    expect(weakLesson([m('a', 'plural-nouns'), m('b', 'present-simple', { at: NOW + 5 })], never)).toBe('present-simple');
  });
  it('leaves out a lesson passed since, until the mistake is made again', () => {
    const passed = (id: string) => (id === 'plural-nouns' ? NOW + 10 : null);
    expect(weakLesson([m('a', 'plural-nouns')], passed)).toBeUndefined();
    expect(weakLesson([m('a', 'plural-nouns'), m('b', 'present-simple')], passed)).toBe('present-simple');
    expect(weakLesson([m('a', 'plural-nouns', { at: NOW + 20 })], passed)).toBe('plural-nouns');
  });
});

describe('what the server keeps', () => {
  it('clamps every value and drops what it cannot read', () => {
    const read = readMistakes([
      { ...one, step: 99, at: NOW + 1e9, dueAt: 1e18, source: 'elsewhere', said: 'a'.repeat(900) },
      { ...one, better: ' ' }, { ...one, at: 'now' }, null, 'text',
    ], NOW);
    expect(read).toHaveLength(1);
    expect(read[0]).toMatchObject({ step: LEARNED, at: NOW, source: 'speaking' });
    expect(read[0].said).toHaveLength(200);
    expect(Number.isFinite(new Date(read[0].dueAt).getTime())).toBe(true);
    expect(readMistakes('nope', NOW)).toEqual([]);
  });
  it('keeps the newest of a repeated one', () => {
    expect(readMistakes([{ ...one, at: 5, step: 2 }, { ...one, at: 3 }], NOW)).toMatchObject([{ step: 2 }]);
  });
});

describe('the fixes kept with an essay', () => {
  it('reads them back as they were, and nothing else', () => {
    const kept = { said: 'he go', better: 'he goes', why: 'x', kind: 'grammar' as const };
    expect(readFixList([kept, { said: 'same', better: 'same' }, { said: 'no fix' }, null, 'text'])).toEqual([kept]);
    expect(readFixList(null)).toEqual([]);
    expect(readFixList(Array(50).fill({ said: 'a'.repeat(999), better: 'b' }))).toHaveLength(8);
  });
});
