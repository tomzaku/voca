import { assert, assertEquals, assertRejects } from 'jsr:@std/assert@1';
import { aiGate, anthropicBody, optionalUser, providerSetup, tokenUserId, withRetry, WRITER } from './ai.ts';
import { asNodeTree } from '../ai-mindmap/index.ts';

const token = (claims: unknown) => `h.${btoa(JSON.stringify(claims))}.s`;
const asked = (t: string) => new Request('http://x/', { method: 'POST', headers: { Authorization: `Bearer ${t}` } });

/** Answers Supabase's calls after `ms`, counting them. */
async function withBackend<T>(o: { user?: string | null; allowed?: boolean; pro?: unknown; ms?: number }, run: (calls: string[]) => Promise<T>): Promise<T> {
  const real = globalThis.fetch;
  const calls: string[] = [];
  globalThis.fetch = (async (input: Request | string | URL) => {
    const path = new URL(input instanceof Request ? input.url : String(input)).pathname;
    calls.push(path);
    await new Promise((r) => setTimeout(r, o.ms ?? 0));
    if (path.includes('/auth/')) return o.user ? Response.json({ id: o.user }) : Response.json({ msg: 'bad token' }, { status: 401 });
    if (path.includes('/rpc/')) return Response.json(o.allowed ?? true);
    return Response.json(o.pro === undefined ? { expires_at: null } : o.pro);
  }) as typeof fetch;
  try { return await run(calls); } finally { globalThis.fetch = real; }
}
const status = async (r: ReturnType<typeof aiGate>) => { const v = await r; return v instanceof Response ? v.status : 'in'; };
const u1 = () => asked(token({ sub: 'u1' }));

Deno.test('aiGate lets a signed-in Pro learner in, checking everything at once', () => withBackend({ user: 'u1', ms: 80 }, async (calls) => {
  const t = Date.now();
  assertEquals(await status(aiGate(u1(), { pro: true })), 'in');
  assertEquals(calls.length, 3);
  assert(Date.now() - t < 200, 'three 80ms checks in turn take 240ms');
}));
Deno.test('aiGate turns away: a forged token', () => withBackend({ user: null }, async () => assertEquals(await status(aiGate(u1(), { pro: true })), 401)));
Deno.test('aiGate turns away: a token claiming to be someone else', () => withBackend({ user: 'u2' }, async () => assertEquals(await status(aiGate(u1(), { pro: true })), 401)));
Deno.test('aiGate turns away: the anon key, without asking anyone', () => withBackend({ user: 'u1' }, async (calls) => {
  assertEquals(await status(aiGate(asked(token({ role: 'anon' })), { pro: true })), 401);
  assertEquals(calls, []);
}));
Deno.test('aiGate turns away: too many calls', () => withBackend({ user: 'u1', allowed: false }, async () => assertEquals(await status(aiGate(u1(), { pro: true })), 429)));
Deno.test('aiGate turns away: not Pro, or Pro run out', async () => {
  await withBackend({ user: 'u1', pro: null }, async () => assertEquals(await status(aiGate(u1(), { pro: true })), 403));
  await withBackend({ user: 'u1', pro: { expires_at: '2020-01-01' } }, async () => assertEquals(await status(aiGate(u1(), { pro: true })), 403));
  await withBackend({ user: 'u1', pro: null }, async () => assertEquals(await status(aiGate(u1(), { pro: false })), 'in'));
});
Deno.test('a visitor with the anon key is nobody, with no auth call', () => withBackend({}, async (calls) => {
  assertEquals((await optionalUser(asked(token({ role: 'anon' })))).user, null);
  assertEquals(calls, []);
}));

Deno.test('withRetry: a stuck call is given up on and tried again', async () => {
  let n = 0;
  const answer = await withRetry(30, (signal) => ++n === 1
    ? new Promise<string>((_, no) => signal.addEventListener('abort', () => no(signal.reason)))
    : Promise.resolve('ok'));
  assertEquals([answer, n], ['ok', 2]);
});
Deno.test('withRetry: their server error is retried once, a refusal is not', async () => {
  for (const [status, tries] of [[503, 2], [429, 1], [400, 1]]) {
    let n = 0;
    await assertRejects(() => withRetry(1000, () => { n++; return Promise.reject(new Error(`API error ${status} (model=x)`)); }));
    assertEquals(n, tries);
  }
});

Deno.test('asNodeTree: the short answer becomes the tree the client draws, with every word asked for', () => {
  const { data } = JSON.parse(asNodeTree('MAP | Map | 🗺️\nTHEME | Moods | 🙂\ncultural etiquette | 🤝\n', ['Cultural etiquette', 'bold']));
  assertEquals([data.topic, data.children[0].topic], ['Map', 'Moods']);
  assertEquals(data.children[0].children, [{ id: 'word-cultural etiquette', topic: 'cultural etiquette', emoji: '🤝', children: [] }, { id: 'word-bold', topic: 'bold', emoji: '', children: [] }]);
  assertEquals(asNodeTree('no lines', []), 'no lines');
});

Deno.test('tokenUserId reads a real token: base64url, unpadded, accents in the name', () => {
  for (const full_name of ['Trí Lê', 'Nguyễn Thị Ánh ~~~???', '学生>>>', 'Al']) {
    const payload = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({ sub: 'u1', user_metadata: { full_name } }))))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    assertEquals(tokenUserId(asked(`h.${payload}.s`)), 'u1');
  }
});
Deno.test('anthropicBody: little thinking on Sonnet 5; a model that may refuse the setting is not sent it', () => {
  assertEquals(anthropicBody('claude-sonnet-5', 100, 's', []).output_config, { effort: 'low' });
  assertEquals('output_config' in anthropicBody('claude-haiku-4-5', 100, 's', []), false);
});
Deno.test('providerSetup: a route gets the model it asks for, or the configured one when that key is missing', () => {
  const names = ['GOOGLE_API_KEY', 'ANTHROPIC_API_KEY'];
  const before = names.map((n) => Deno.env.get(n));
  try {
    Deno.env.set('GOOGLE_API_KEY', 'g');
    const { provider, model, apiKey } = providerSetup(100, WRITER);
    assertEquals({ provider, model, apiKey }, { ...WRITER, apiKey: 'g' });
    // The configured provider here is Google too, so a choice of another shows the fallback.
    Deno.env.delete('ANTHROPIC_API_KEY');
    assertEquals(providerSetup(100, { provider: 'anthropic', model: 'x' }).provider, 'google');
  } finally {
    names.forEach((n, i) => before[i] === undefined ? Deno.env.delete(n) : Deno.env.set(n, before[i]!));
  }
});
