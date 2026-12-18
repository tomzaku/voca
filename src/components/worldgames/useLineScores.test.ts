import { describe, expect, it } from 'vitest';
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
