import { describe, expect, it } from 'vitest';
import { alongPos, karaokeQueue, lastHeard, litWords, scoreAlong, starsFor, summarize, turnLimitMs } from './karaoke';

const line = (text: string, start = 0, end = 3) => ({ start, end, text });

describe('karaokeQueue', () => {
  it('sings real lines and passes over one-word cries', () => {
    expect(karaokeQueue([line('Hello, it’s me'), line('Oh'), line('Yeah —'), line('I was wondering')])).toEqual([0, 3]);
  });
});

describe('turnLimitMs', () => {
  it('gives twice the line plus a start, within bounds', () => {
    expect(turnLimitMs(line('a b', 10, 14))).toBe(12_000);
    expect(turnLimitMs(line('a b', 10, 14), 0.5)).toBe(20_000);
    expect(turnLimitMs(line('a b', 0, 0.5))).toBe(6000);
    expect(turnLimitMs(line('a b', 0, 60))).toBe(30_000);
  });
});

describe('summarize', () => {
  it('scores the mean, counts hits, and lists the weakest lines worst first', () => {
    const s = summarize([
      { index: 0, accuracy: 100 },
      { index: 1, accuracy: 40 },
      { index: 2, accuracy: 80 },
      { index: 3, accuracy: 60 },
    ]);
    expect(s).toEqual({
      score: 70,
      stars: 1,
      sung: 4,
      hits: 2,
      hardest: [{ index: 1, accuracy: 40 }, { index: 3, accuracy: 60 }],
    });
  });

  it('counts a line sung again by its last take', () => {
    const s = summarize([{ index: 1, accuracy: 40 }, { index: 1, accuracy: 90 }]);
    expect(s.score).toBe(90);
    expect(s.sung).toBe(1);
    expect(s.hardest).toEqual([]);
  });

  it('is zero with nothing sung', () => {
    expect(summarize([])).toEqual({ score: 0, stars: 0, sung: 0, hits: 0, hardest: [] });
  });
});

describe('starsFor', () => {
  it.each([[95, 3], [90, 3], [80, 2], [60, 1], [30, 0]])('%i → %i', (score, stars) => {
    expect(starsFor(score)).toBe(stars);
  });
});

describe('scoreAlong', () => {
  const song = ['Hello, it’s me', 'I was wondering if after all these years', 'You’d like to meet'];

  it('splits one transcript of the whole song back into lines', () => {
    expect(scoreAlong(song, "hello it's me I was wondering after all these years you'd like to meet")).toEqual([100, 88, 100]);
  });

  it('scores the lines that went unsung as zero', () => {
    expect(scoreAlong(song, 'hello it’s me')).toEqual([100, 0, 0]);
  });

  it('doesn’t charge a line for ad-libs around it', () => {
    expect(scoreAlong(['you’d like to meet'], 'yeah yeah oh you’d like to meet baby')).toEqual([100]);
  });

  it('keeps the numbers lined up when a line has digits', () => {
    expect(scoreAlong(['Call me at 3', 'and we can go'], 'call me at three and we can go')).toEqual([100, 100]);
  });
});

describe('what the stage shows', () => {
  it('lights the words heard so far', () => {
    expect(litWords('Hello, it’s me', '').some((w) => w.lit)).toBe(false);
    expect(litWords('Here comes the sun', 'here comes').map((w) => w.lit)).toEqual([true, true, false, false]);
  });
  it('keeps only the last few words heard', () => {
    expect(lastHeard('one two three')).toBe('one two three');
    expect(lastHeard('one two three four five six seven')).toBe('… two three four five six seven');
  });
  it('finds where the song has got to, past lines nobody sings', () => {
    expect(alongPos([0, 3, 5], 4)).toBe(1);
    expect(alongPos([2, 3], 0)).toBe(0);
  });
});
