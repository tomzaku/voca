import { describe, expect, it } from 'vitest';
import { addRecentRead, MAX_RECENT_READS, removeRecentRead } from './readAloudRecents';

describe('addRecentRead', () => {
  it('puts the newest first', () => {
    const list = addRecentRead(addRecentRead([], 'one', 1), 'two', 2);
    expect(list.map((r) => r.text)).toEqual(['two', 'one']);
  });

  it('moves a text read again to the top instead of repeating it', () => {
    const list = addRecentRead(addRecentRead(addRecentRead([], 'one', 1), 'two', 2), '  one ', 3);
    expect(list).toEqual([{ text: 'one', at: 3 }, { text: 'two', at: 2 }]);
  });

  it('drops the oldest past the limit, and ignores blank text', () => {
    let list = addRecentRead([], '   ');
    for (let i = 0; i < MAX_RECENT_READS + 2; i++) list = addRecentRead(list, `t${i}`, i);
    expect(list).toHaveLength(MAX_RECENT_READS);
    expect(list[0].text).toBe(`t${MAX_RECENT_READS + 1}`);
    expect(list.some((r) => r.text === 't0')).toBe(false);
  });
});

describe('removeRecentRead', () => {
  it('takes one text out', () => {
    const list = addRecentRead(addRecentRead([], 'one', 1), 'two', 2);
    expect(removeRecentRead(list, 'one').map((r) => r.text)).toEqual(['two']);
  });
});
