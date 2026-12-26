import { afterEach, expect, it, vi } from 'vitest';

vi.mock('./supabase', () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: { access_token: 'test' } } }) } },
}));
vi.stubEnv('VITE_SUPABASE_URL', 'http://test');

const { callChatAction } = await import('./chatApi');
const { generateCollectionWords } = await import('./collectionWordsApi');
const { createSpeakingDialogue } = await import('./speakingApi');
const { scoreIeltsWriting } = await import('./ieltsWritingApi');
const { scoreIeltsSpeaking } = await import('./ieltsSpeakingApi');
const { warm } = await import('./api');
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

it('hands over a conversation line by line, then the stored one', async () => {
  answers({ type: 'partial', draft: { title: 'T', lines: [1] } }, { type: 'done', dialogue: { id: 'x' } });
  const onDraft = vi.fn();
  expect(await createSpeakingDialogue(['a'], '', onDraft)).toEqual({ id: 'x' });
  expect(onDraft).toHaveBeenCalledWith({ title: 'T', lines: [1] });
});

const bands = { bandOverall: 6, bandTask: 6, bandCoherence: 6, bandLexical: 6, bandGrammar: 6 };
it('hands over the bands before the feedback', async () => {
  answers({ type: 'partial', fields: bands }, { type: 'done', text: JSON.stringify({ ...bands, summary: 'Good.', strengths: ['x'], improvements: [] }) });
  const onPartial = vi.fn();
  const score = await scoreIeltsWriting({}, { signal: new AbortController().signal, onPartial });
  expect(onPartial).toHaveBeenCalledWith({ ...bands, summary: '', strengths: [], improvements: [] });
  expect(score).toMatchObject({ ...bands, summary: 'Good.', strengths: ['x'] });
});
it('keeps the fixes that quote the essay, with their kind', async () => {
  const fix = (said: string, better: string, kind: string, lesson?: string) => ({ said, better, why: 'x', kind, lesson });
  answers({ type: 'done', text: JSON.stringify({ ...bands, summary: 'Good.', fixes: [
    fix('people is happy', 'people are happy', 'grammar', 'be-present'), fix('he go', 'he goes', 'grammar'), fix('goverment', 'government', 'spelling'), fix('very', 'very', 'grammar'), null,
  ] }) });
  const score = await scoreIeltsWriting({ essay: 'The goverment says people\nis happy, very.' }, { signal: new AbortController().signal, onPartial: () => {} });
  expect(score?.fixes?.map((f) => [f.better, f.kind, f.lesson])).toEqual([['people are happy', 'grammar', 'be-present'], ['government', 'spelling', undefined]]);
});
it('says so when a score stops part way, instead of passing off the bands as whole', async () => {
  answers({ type: 'partial', fields: bands });
  await expect(scoreIeltsWriting({}, { signal: new AbortController().signal, onPartial: () => {} })).rejects.toThrow('part way');
  answers({ type: 'partial', score: {} });
  await expect(scoreIeltsSpeaking('Part 1', [], undefined, () => {})).rejects.toThrow('part way');
});

it('wakes a function once a minute at most, and never fails', () => {
  const fetched = vi.fn(async () => { throw new Error('offline'); });
  vi.stubGlobal('fetch', fetched);
  warm('/chat'); warm('/chat'); warm('/ai-mindmap');
  expect(fetched).toHaveBeenCalledTimes(2);
});
