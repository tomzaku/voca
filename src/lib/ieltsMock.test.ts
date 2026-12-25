import { describe, expect, it } from 'vitest';
import { ieltsConversations } from '../data/englishIelts';
import { part3After } from '../data/ielts/part3Links';
import { nextQuestionPrompt, readNextQuestion } from '../../supabase/functions/_shared/ieltsSpeaking';
import { buildMock, mockMinutes } from './ieltsMock';

const topicOf = (id: string) => ieltsConversations.find((c) => c.id === id)!.topic;

describe('buildMock', () => {
  it('runs a whole test in order, with two subjects in Part 1 and one across Parts 2 and 3', () => {
    for (const r of [0, 0.37, 0.8, 0.999]) {
      const test = buildMock(ieltsConversations, {}, undefined, () => r);
      expect(test.map((s) => s.part)).toEqual(['Part 1', 'Part 2', 'Part 3']);
      const [one, two, three] = test;
      expect(new Set(one.conversationIds.map(topicOf)).size).toBe(2);
      expect(part3After(two.conversationIds[0])).toContain(three.conversationIds[0]);
      expect(mockMinutes(test)).toBeGreaterThanOrEqual(10);
      expect(mockMinutes(test)).toBeLessThanOrEqual(16);
    }
  });

  it('knows which discussions follow every card', () => {
    const part = new Map(ieltsConversations.map((c) => [c.id, c.part]));
    for (const c of ieltsConversations.filter((x) => x.part === 'Part 2')) {
      const after = part3After(c.id);
      expect(after.length, `${c.id} ${c.title}`).toBeGreaterThan(0);
      expect(after.map((id) => part.get(id)), c.id).toEqual(after.map(() => 'Part 3'));
    }
  });

  it('asks a conversation’s own questions when started from it', () => {
    const [s] = buildMock(ieltsConversations, { from: 'ielts-1' });
    expect(s.part).toBe('Part 1');
    expect(s.questions[0]).toMatchObject({ ask: "Let's talk about your work. What do you do?", followsOn: false });
    expect(s.questions.slice(1).every((q) => q.followsOn && !q.intro)).toBe(true);
  });

  it('gives every Part 2 in the bank its cue card, first and only', () => {
    for (const c of ieltsConversations.filter((x) => x.part === 'Part 2')) {
      const [s] = buildMock(ieltsConversations, { from: c.id });
      expect(s.questions.map((q) => !!q.card), c.id).toEqual(s.questions.map((_, i) => i === 0));
    }
  });

  it('asks what is new while there is anything new', () => {
    const fresh = ieltsConversations.find((c) => c.part === 'Part 2' && c.topic === 'Technology')!.id;
    expect(buildMock(ieltsConversations, {}, (id) => id !== fresh)[1].conversationIds).toEqual([fresh]);
    expect(buildMock(ieltsConversations, {}, () => true)).toHaveLength(3);
  });
});

describe('the examiner’s next question', () => {
  const planned = 'What do you like most about your job?';
  it('takes one plain question', () => {
    expect(readNextQuestion('Examiner: "What do you like most about your studies?"\n', planned)).toBe('What do you like most about your studies?');
  });
  it('falls back to the list for anything else', () => {
    for (const bad of ['', 'Great answer!', 'Why?', `${'very '.repeat(80)}long?`]) expect(readNextQuestion(bad, planned)).toBe(planned);
  });
  it('sends only the latest turns', () => {
    const turns = Array.from({ length: 9 }, (_, i) => ({ question: `Q${i}?`, answer: `answer ${i}` }));
    const { content } = nextQuestionPrompt('Part 1', turns, planned);
    expect(content).toContain('answer 8');
    expect(content).not.toContain('answer 4');
  });
});
