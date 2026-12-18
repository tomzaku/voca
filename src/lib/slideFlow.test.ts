import { describe, expect, it } from 'vitest';
import {
  asFlow, asSelection, asSetup, DEFAULT_FLOW, DEFAULT_SELECTION, drawIsCurrent, drawWords, FLOW_PRESETS, flowFor, flowSteps,
  selectedWords, type SlideSelection,
} from './slideFlow';

describe('flowSteps', () => {
  it('reproduces the old deck: word and picture, then the meaning and the rest', () => {
    expect(flowSteps(DEFAULT_FLOW)).toEqual([
      ['picture', 'word'],
      ['meaning', 'translation', 'examples', 'synonyms'],
    ]);
  });

  it('drops parts with nothing to show, and presses left empty', () => {
    const picFirst = FLOW_PRESETS.find((p) => p.id === 'picture-first')!;
    const flow = { ...DEFAULT_FLOW, items: picFirst.items };
    expect(flowSteps(flow, (p) => p !== 'picture' && p !== 'ccq')).toEqual([
      ['word'],
      ['meaning', 'translation'],
      ['examples', 'synonyms', 'antonyms'],
    ]);
  });

  it('opens on its first on part even when that part is linked upward', () => {
    const flow = asFlow({ items: [{ part: 'picture', on: false }, { part: 'word', on: true, withPrev: true }] });
    expect(flowSteps(flow)[0]).toEqual(['word']);
  });
});

describe('asFlow / asSetup', () => {
  it('keeps every part exactly once, the word always on, counts clamped', () => {
    const f = asFlow({
      items: [{ part: 'word', on: false }, { part: 'word', on: true }, { part: 'bogus', on: true }, { part: 'ccq', on: true }],
      counts: { synonyms: 99, examples: 0, ccq: 'x' },
    });
    expect(f.items.map((i) => i.part).sort()).toEqual([...DEFAULT_FLOW.items.map((i) => i.part)].sort());
    expect(f.items[0]).toEqual({ part: 'word', on: true, withPrev: false });
    expect(f.counts).toEqual({ examples: 1, synonyms: 10, antonyms: 3, ccq: 3 });
    expect(f.layout).toBe('auto');
    expect(asFlow({ items: [{ part: 'word', on: true }], layout: 'split' }).layout).toBe('split');
    expect(asFlow({ items: [{ part: 'word', on: true }], layout: 'grid' }).layout).toBe('auto');
  });

  it('falls back to the default for junk, and uses a word’s own flow over the deck’s', () => {
    expect(asSetup('nope').flow).toEqual(DEFAULT_FLOW);
    const s = asSetup({ words: { borrow: { items: [{ part: 'word', on: true }], counts: { synonyms: 8 } } } });
    expect(flowFor(s, 'borrow').counts.synonyms).toBe(8);
    expect(flowFor(s, 'lend')).toEqual(s.flow);
  });
});

describe('word selection', () => {
  const list = ['a', 'b', 'c', 'd', 'e'];
  const sel = (o: Partial<SlideSelection>): SlideSelection => ({ ...DEFAULT_SELECTION, ...o });

  it('picks keep the list’s order, and an empty pick shows everything', () => {
    expect(selectedWords(sel({ mode: 'pick', picked: ['d', 'a'] }), list)).toEqual(['a', 'd']);
    expect(selectedWords(sel({ mode: 'pick', picked: ['gone'] }), list)).toEqual(list);
    expect(selectedWords(sel({ mode: 'all', picked: ['a'] }), list)).toEqual(list);
  });

  it('a random set is a draw of the asked size, kept in its own order', () => {
    const drawn = drawWords(list, 3);
    expect(drawn).toHaveLength(3);
    expect(new Set(drawn).size).toBe(3);
    expect(drawn.every((w) => list.includes(w))).toBe(true);
    expect(drawWords(list, 99)).toHaveLength(5);
    expect(selectedWords(sel({ mode: 'random', drawn: ['e', 'b'] }), list)).toEqual(['e', 'b']);
  });

  it('a draw is redrawn when its size or its words no longer match the list', () => {
    expect(drawIsCurrent(sel({ count: 2, drawn: ['e', 'b'] }), list)).toBe(true);
    expect(drawIsCurrent(sel({ count: 3, drawn: ['e', 'b'] }), list)).toBe(false);
    expect(drawIsCurrent(sel({ count: 2, drawn: ['e', 'z'] }), list)).toBe(false);
    expect(drawIsCurrent(sel({ count: 9, drawn: list }), list)).toBe(true);
  });

  it('sanitizes a stored selection', () => {
    expect(asSelection({ mode: 'nope', count: -4, picked: ['a', 'a', 3] })).toEqual({ mode: 'all', picked: ['a'], count: 1, drawn: [] });
    expect(asSetup({}).selection).toEqual(DEFAULT_SELECTION);
  });
});
