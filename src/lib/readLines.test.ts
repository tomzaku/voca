import { describe, expect, it } from 'vitest';
import { readLines } from './readLines';

const body = (chunks: string[]) => new Response(new ReadableStream({
  start(c) { chunks.forEach((x) => c.enqueue(new TextEncoder().encode(x))); c.close(); },
}));

describe('readLines', () => {
  it('hands over each line, even one split across chunks, and resolves to the last', async () => {
    const seen: unknown[] = [];
    const last = await readLines(body(['{"type":"text","text":"I ha', 've"}\n{"type":"do', 'ne"}']), (l) => seen.push(l));
    expect(seen).toEqual([{ type: 'text', text: 'I have' }, { type: 'done' }]);
    expect(last).toEqual({ type: 'done' });
  });

  it('skips a line that is not JSON', async () => {
    const seen: unknown[] = [];
    await readLines(body(['oops\n{"a":1}\n']), (l) => seen.push(l));
    expect(seen).toEqual([{ a: 1 }]);
  });
});
