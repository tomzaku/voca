import { describe, expect, it } from 'vitest';
import { gradeDictation, scoreAnswers, splitSentences, assignVoices } from './listeningRules';

describe('gradeDictation', () => {
  it('ignores case and punctuation', () => {
    const g = gradeDictation('Could you pass me the salt, please?', 'could you pass me the salt please');
    expect(g.accuracy).toBe(100);
    expect(g.passed).toBe(true);
  });

  it('costs one missed word only that word, not everything after it', () => {
    const g = gradeDictation('She takes the bus to work every day.', 'She takes bus to work every day');
    expect(g.words.filter((w) => !w.ok).map((w) => w.word)).toEqual(['the']);
    expect(g.accuracy).toBe(88);
    expect(g.passed).toBe(false);
  });

  it('counts extra words against the score', () => {
    expect(gradeDictation('I like tea', 'I really really like tea').accuracy).toBe(60);
  });

  it('matches numbers said as words against digits, either way round', () => {
    expect(gradeDictation('I have three cats', 'I have 3 cats').accuracy).toBe(100);
    expect(gradeDictation('It costs 25 dollars', 'it costs twenty five dollars').accuracy).toBe(100);
    expect(gradeDictation('It costs twenty-five dollars', 'it costs 25 dollars').accuracy).toBe(100);
    expect(gradeDictation('The 3rd floor at 3:30', 'the third floor at three thirty').accuracy).toBe(100);
    expect(gradeDictation('About 1,200 people, 50%', 'about one thousand two hundred people fifty percent').accuracy).toBe(100);
    expect(gradeDictation('OK, see you', 'okay see you').accuracy).toBe(100);
  });

  it('shows the sentence as written and marks a number wrong only if it was misheard', () => {
    const g = gradeDictation('Wait 25 minutes', 'wait twenty minutes');
    expect(g.words).toEqual([{ word: 'wait', ok: true }, { word: '25', ok: false }, { word: 'minutes', ok: true }]);
  });

  // Recognition picks its own way to write a number; each of these is the line said right.
  it.each([
    ["That's four fifty.", "that's $4.50"],
    ["That's four fifty.", "that's 4.50"],
    ["That's four fifty.", "that's 450"],
    ['Four dollars and fifty cents', '$4.50'],
    ['That is fifteen pounds a month', 'that is £15 a month'],
    ['It costs $15', 'it costs fifteen dollars'],
    ['It is four hundred and fifty', 'it is 450'],
    ['About a hundred people', 'about 100 people'],
    ['Five million dollars', '$5 million'],
    ['At ten forty-five from platform 9', 'at 10:45 from platform nine'],
    ['Leaves at ten forty-five', 'leaves at 1045'],
    ["The seven o'clock ferry", 'the 7:00 ferry'],
    ['See you at seven', 'see you at 7:00'],
    ['At 10:05 p.m.', 'at ten oh five pm'],
    ['Room 902', 'room nine oh two'],
    ['Room four-one-two', 'room 412'],
    ["It's 0905 123 456.", "it's 0905123456"],
    ["It's 0905 123 456.", "it's zero nine zero five one two three four five six"],
    ["It's 0905 123 456.", "it's oh nine oh five one two three four five six"],
    ['In March, 1996', 'in march nineteen ninety six'],
    ['Since twenty-eighteen', 'since 2018'],
    ['The nineteen-sixties', 'the 1960s'],
    ['From one to ten', 'from 1-10'],
    ['It is three point five', "it is 3.5"],
    ['A seven and a half', 'a 7½'],
    ['Number twelve', '#12'],
    ["I'm in 7C", "i'm in seven c"],
  ])('takes "%s" heard as "%s"', (line, heard) => {
    const g = gradeDictation(line, heard);
    expect(g.words.filter((w) => !w.ok)).toEqual([]);
    expect(g.passed).toBe(true);
  });

  it.each([
    ['Wait thirteen minutes', 'wait 30 minutes'],
    ["That's four fifty", "that's $4.15"],
    ['Only five left', 'only 15 left'],
    ['At ten forty-five', 'at 10:54'],
    ['It is 3.5', 'it is three five'],
  ])('still marks "%s" wrong when "%s" was heard', (line, heard) => {
    expect(gradeDictation(line, heard).words.some((w) => !w.ok)).toBe(true);
  });

  it('never asks for a dash to be said', () => {
    expect(gradeDictation('Here you are — room 9', 'here you are room nine').accuracy).toBe(100);
  });

  it('keeps a time or a price as one word, as written', () => {
    expect(gradeDictation('Until 4:15?', 'until four fifteen').words.map((w) => w.word)).toEqual(['until', '4:15']);
  });

  it('scores nothing typed as zero', () => {
    expect(gradeDictation('I like tea', '').accuracy).toBe(0);
  });
});

describe('scoreAnswers', () => {
  it('counts right answers and treats unanswered as wrong', () => {
    const qs = [{ correctIndex: 1 }, { correctIndex: 0 }, { correctIndex: 2 }];
    expect(scoreAnswers(qs, [1, 0, null])).toBe(2);
  });
});

describe('splitSentences', () => {
  it('splits on sentence ends and paragraph breaks', () => {
    expect(splitSentences('Hi there. How are you?\n\nFine! Thanks')).toEqual(['Hi there.', 'How are you?', 'Fine!', 'Thanks']);
  });
  it('keeps a closing quote with its sentence', () => {
    expect(splitSentences('He said "stop." Then left.')).toEqual(['He said "stop."', 'Then left.']);
  });
  it('returns nothing for blank text', () => {
    expect(splitSentences(' \n ')).toEqual([]);
  });
});

describe('assignVoices', () => {
  it('gives each speaker one voice in order of first appearance, cycling the pool', () => {
    expect(assignVoices(['Staff', 'Customer', 'Staff', 'Manager'], ['a', 'b'])).toEqual({ Staff: 'a', Customer: 'b', Manager: 'a' });
  });
});
