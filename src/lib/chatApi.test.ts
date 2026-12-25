import { afterEach, expect, it, vi } from 'vitest';

vi.mock('./supabase', () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: { access_token: 'test' } } }) } },
}));
vi.stubEnv('VITE_SUPABASE_URL', 'http://test');

const { callChatAction } = await import('./chatApi');
const { generateCollectionWords } = await import('./collectionWordsApi');
afterEach(() => vi.unstubAllGlobals());

const answers = (...lines: unknown[]) => vi.stubGlobal('fetch', async () =>
  new Response(lines.map((l) => `${JSON.stringify(l)}\n`).join(''), { headers: { 'content-type': 'application/x-ndjson' } }));

it('hands over what the partner says, then the whole answer', async () => {
  answers({ type: 'said', text: 'Nice!' }, { type: 'done', text: 'Nice!\n~~~learnings\n[]\n~~~' });
  const onSaid = vi.fn();
  expect(await callChatAction('reply', {}, { onSaid })).toBe('Nice!\n~~~learnings\n[]\n~~~');
  expect(onSaid.mock.calls).toEqual([['Nice!']]);
});
it('throws what the server said went wrong', async () => {
  answers({ type: 'error', error: 'AI busy' });
  await expect(callChatAction('reply', {}, { onSaid: () => {} })).rejects.toThrow('AI busy');
});
it('reads a server that answers in one piece', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ text: 'Hi', words: ['a'] }));
  expect(await callChatAction('reply', {}, { onSaid: () => {} })).toBe('Hi');
  expect(await generateCollectionWords('x', 1, () => {})).toEqual(['a']);
});
it('hands over a word list as it grows', async () => {
  answers({ type: 'words', words: ['a'] }, { type: 'words', words: ['a', 'b'] }, { type: 'done', words: ['a', 'b', 'c'] });
  const onWords = vi.fn();
  expect(await generateCollectionWords('x', 3, onWords)).toEqual(['a', 'b', 'c']);
  expect(onWords).toHaveBeenCalledTimes(2);
});
