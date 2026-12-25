import { describe, expect, it } from 'vitest';
import { parseSpeakingReply, partialSpeakingScore, readTurns, speakingPrompt } from './ieltsSpeaking';

const turns = [
  { question: 'Do you like cooking?', answer: 'yes I am like cooking very much because it make me relax', seconds: 6 },
  { question: 'Who taught you?', answer: 'my mother teach me when I was child' },
];
const reply = (extra: object = {}) => JSON.stringify({
  bandFluency: 5.4, bandLexical: 5, bandGrammar: 4.5, summary: 'Clear but basic.', strengths: ['Gives a reason'],
  fixes: [{ said: 'I am like cooking', better: 'I like cooking', why: 'No "am" before "like".' }],
  improved: { turn: 2, text: 'My mother taught me when I was a child.' }, ...extra,
});

describe('readTurns', () => {
  it('drops empty answers, caps the list and ignores times that make no sense', () => {
    expect(readTurns([{ question: 'Q', answer: ' ' }, { question: 'Q', answer: 'a  b', seconds: -3 }])).toEqual([{ question: 'Q', answer: 'a b' }]);
    expect(readTurns(Array(50).fill({ question: 'Q', answer: 'A' }))).toHaveLength(12);
    expect(readTurns('nope')).toEqual([]);
    expect(readTurns([null, 3])).toEqual([]);
  });
});

describe('speakingPrompt', () => {
  it('gives the pace only where the turn was timed', () => {
    const { content } = speakingPrompt('Part 1', turns);
    expect(content).toContain('12 words, 6 seconds, about 120 words a minute');
    expect(content).toContain('(8 words)');
  });
});

describe('parseSpeakingReply', () => {
  it('reads a reply, fenced or not, rounding to half bands', () => {
    const s = parseSpeakingReply(`\`\`\`json\n${reply()}\n\`\`\``, turns)!;
    expect(s.bandFluency).toBe(5.5);
    expect(s.fixes).toHaveLength(1);
    expect(s.improved).toEqual({ question: 'Who taught you?', text: 'My mother taught me when I was a child.' });
  });

  it('says what kind each fix is, and drops lessons the course has not got', () => {
    const f = (kind: string, lesson: string) => ({ said: 'I am like cooking', better: 'I like cooking', why: 'x', kind, lesson });
    const [a, b, c] = parseSpeakingReply(reply({ fixes: [f('grammar', 'present-simple'), f('grammar', 'nope'), f('style', 'wish')] }), turns)!.fixes;
    expect([a.kind, a.lesson, b.kind, b.lesson, c.kind, c.lesson]).toEqual(['grammar', 'present-simple', 'grammar', undefined, undefined, undefined]);
  });

  it('drops fixes that quote words nobody said, or change nothing', () => {
    const fixes = [
      { said: 'he go to school', better: 'he goes to school', why: 'x' },
      { said: 'my mother', better: 'My mother.', why: 'x' },
      { said: 'other teach', better: 'other taught', why: 'x' },
      { said: 'It make me relax.', better: 'it relaxes me', why: 'x' },
    ];
    expect(parseSpeakingReply(reply({ fixes }), turns)!.fixes.map((f) => f.better)).toEqual(['it relaxes me']);
  });

  it('is null without every band, and keeps the bands when the rewrite points nowhere', () => {
    expect(parseSpeakingReply('sorry', turns)).toBeNull();
    expect(parseSpeakingReply('null', turns)).toBeNull();
    expect(parseSpeakingReply(reply({ bandGrammar: 12 }), turns)).toBeNull();
    expect(parseSpeakingReply(reply({ improved: { turn: 9, text: 'x' } }), turns)!.improved).toBeNull();
    expect(parseSpeakingReply(reply({ improved: { turn: 2, text: 'My mother teach me when I was child.' } }), turns)!.improved).toBeNull();
  });
});

describe('partialSpeakingScore', () => {
  const turns = [{ question: 'Q?', answer: 'I go there yesterday' }];
  const bands = '{"bandFluency": 6, "bandLexical": 5.5, "bandGrammar": 6, ';
  it('waits for every band, then shows them before the rest', () => {
    expect(partialSpeakingScore('{"bandFluency": 6, "bandLexical": 5', turns)).toBeNull();
    expect(partialSpeakingScore(`${bands}"summary": "You sp`, turns)).toEqual({
      bandFluency: 6, bandLexical: 5.5, bandGrammar: 6, summary: '', strengths: [], fixes: [], improved: null,
    });
    expect(partialSpeakingScore(`${bands}"summary": "Clear.", "strengths": ["x"], "fixes": [`, turns)).toMatchObject({ summary: 'Clear.', strengths: ['x'] });
  });
});
