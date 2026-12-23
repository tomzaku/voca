import { describe, expect, it } from 'vitest';
import { dialogues } from '../../data/englishDialogues';
import { scoreLine } from './useLineScores';

describe('scoreLine', () => {
  it('marks each word of the line heard or missed', () => {
    const s = scoreLine('Could I get a large iced latte, please?', 'could I get a large latte please');
    expect(s.words.filter((w) => !w.ok).map((w) => w.word.toLowerCase())).toEqual(['iced']);
    expect(s.pct).toBe(88);
  });

  it("doesn't count extra words against the line", () => {
    expect(scoreLine('To take away, please.', 'um yes to take away please thank you').pct).toBe(100);
  });

  it('scores nothing heard as zero', () => {
    expect(scoreLine('Hi there!', 'something else').pct).toBe(0);
  });
});

describe('scoreLine on the dialogues', () => {
  // Every line read perfectly has to be able to reach 100%.
  it('gives full marks to each line heard exactly as written', () => {
    const short = dialogues.flatMap((d) => d.lines).filter((l) => scoreLine(l.text, l.text).pct < 100);
    expect(short.map((l) => l.text)).toEqual([]);
  });

  it('takes a price or a time however the captions write it', () => {
    expect(scoreLine("That's four fifty. Can I get a name for the order?", "That's $4.50 can I get a name for the order").pct).toBe(100);
    expect(scoreLine("There's one at ten forty-five from platform 9.", "there's one at 10:45 from platform nine").pct).toBe(100);
  });
});
