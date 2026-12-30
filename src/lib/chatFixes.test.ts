import { describe, expect, it } from 'vitest';
import { fixesFor, improvedIn, mistakesIn, readReply, spokenFixes } from './chatFixes';

const block = (json: string) => `Nice! Why the kitchen?\n\n~~~learnings\n${json}\n~~~`;
const one = '{"category":"grammar","original":"it make me relax","corrected":"it relaxes me","explanation":"-s"}';

describe('an AI chat reply', () => {
  it('splits into what to say and what to fix', () => {
    expect(readReply(block(`[${one}]`))).toEqual({
      text: 'Nice! Why the kitchen?', fixes: [{ kind: 'grammar', said: 'it make me relax', better: 'it relaxes me', why: '-s' }],
    });
    expect(readReply(block('[]'))).toEqual({ text: 'Nice! Why the kitchen?', fixes: [] });
    expect(readReply('Just words.')).toEqual({ text: 'Just words.', fixes: [] });
  });

  it('never shows the block, even cut short, and keeps the fixes that are whole', () => {
    const cut = readReply(`Go on.\n~~~learnings\n[${one}, {"category":"gram`);
    expect(cut.text).toBe('Go on.');
    expect(cut.fixes).toHaveLength(1);
    expect(readReply('Go on.\n~~~lear')).toEqual({ text: 'Go on.', fixes: [] });
  });

  it('drops kinds it does not know and fixes with nothing better to say', () => {
    expect(readReply(block('[{"category":"style","corrected":"x"},{"category":"tip","corrected":""},null,3]')).fixes).toEqual([]);
  });

  it('shows only fixes that quote the answer and change a word', () => {
    const f = (kind: 'grammar' | 'tip', said: string, better: string) => ({ kind, said, better, why: '' });
    const kept = fixesFor('I like it because it make me relax', [
      f('grammar', 'It make me relax.', 'it relaxes me'),
      f('grammar', 'he go home', 'he goes home'),
      f('grammar', 'i like it', 'I like it,'),
      f('tip', '', 'wind down'),
    ]);
    expect(kept.map((x) => x.better)).toEqual(['it relaxes me', 'wind down']);
    expect(mistakesIn(kept).map((x) => x.better)).toEqual(['it relaxes me']);
  });

  it('keeps the whole answer said better apart from the fixes, and not when it only repeats the answer', () => {
    const improved = (better: string) => ({ kind: 'improved' as const, said: '', better, why: 'Adds a reason.' });
    const kept = fixesFor('I like cook', [improved('I like cooking because it helps me relax.'), improved('Another one.')]);
    expect(improvedIn(kept)?.better).toBe('I like cooking because it helps me relax.');
    expect(kept).toHaveLength(1);
    expect(spokenFixes(kept)).toEqual([]);
    expect(mistakesIn(kept)).toEqual([]);
    expect(fixesFor('I like cooking', [improved('I like cooking.')])).toEqual([]);
  });
});
