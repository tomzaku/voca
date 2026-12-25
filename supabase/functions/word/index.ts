// Word-data endpoint. Cache-first: it usually returns stored vocabulary data
// with NO AI call, which is why it lives apart from the always-generative `ai`
// function.
//
//   POST /word        { word, learnLang, motherLang, stream? }  → { word, suggestions }
//   GET  /word/usage  ?word=<English seed>             → { usage }
//   GET  /word/ccq    ?word=<English seed>             → { questions }
//
// POST /word is a read despite the verb: it predates the REST conversion and
// its clients, and the body is what it has always taken.
//
// /usage is the learner's-dictionary layer — grammar patterns, forms, CEFR,
// register, common mistakes (see usage.ts). Fetched separately so the card
// shows the definition without waiting on it. A word with nothing stored and a
// signed-in caller is generated on the spot and cached for everyone, the same
// way POST /word fills in a missing translation; a visitor gets what's there.
// Only words already in word_cache have usage — 404 otherwise — so this can't
// be used to generate notes for arbitrary strings.
//
// /ccq is concept check questions for a teacher's slides (see ccq.ts) — the
// same rules as /usage: stored once per word, generated for a signed-in
// caller, [] for a visitor when nothing's stored.
//
// With `stream: true` the same answer comes as JSON lines, after a preview of
// the fields written so far — see stream.ts. A word that needs generating
// shows its meaning a second or two in instead of after the whole entry.
//
// One shape either way, as everywhere else:
//
//   word        the vocabulary object — phonetics { "en-US":…, "en-GB":… },
//               partOfSpeech, definition, translation, examples,
//               exampleTranslations (examples in the mother tongue, same
//               order; [] when none), synonyms,
//               antonyms, collocations, wordFamily [{word,pos}],
//               idioms [{idiom,meaning,example}], level, imageKeywords,
//               senses [{partOfSpeech,phonetics,definition,shortDefinition,
//               translation,examples}] (every part of speech, primary first;
//               [] when the word has one) —
//               or null when the lookup isn't a real word (a typo, nonsense).
//   suggestions "did you mean" spellings, filled in exactly when word is null.
//
// The flow, in order — each step exists to avoid the next one's cost:
//
//   word_cache?             → hit: return it (no AI call)
//   translations, reversed? → hit: a prior "chó"/"perro"-style search already
//                              resolved this term (no AI call) — see below.
//   word_rejects?           → hit: return suggestions (no AI call)
//   generate                → the only step that costs anything: ONE AI call
//                              that settles validity, which of the learner's
//                              three languages the term was typed in, and the
//                              full entry, all at once — see generate.ts.
//
// Every real result is stored in whichever table it belongs to, so nobody pays
// for the same word — in any of these languages — twice.
//
// **A word typed in the mother tongue or the learn language, not just
// English.** The cache is keyed on an English seed (`seedWord` in the
// generation response), but the search term itself may be English, the
// mother tongue, or the learn language — the single generation call resolves
// which. The model reproduces the matching language's form verbatim, which
// `storeWord` writes into `translations` (the same per-language map used for
// mother-tongue translations) under that language's key — see cache.ts — so
// the exact string typed is a direct, AI-free hit next time.
//
// `level` is decided here, not by the client: word_cache holds ONE level per
// word for everyone, so a per-request level could only ever apply to whoever
// happened to search it first.
//
// **Signing in is not required.** The cache is shared by everyone, so a visitor
// without an account sees any word already in it, and a word nobody has looked
// up yet is generated for them too — studying a topic is the app's basic
// feature, and it shouldn't stop at whichever words happen to be cached.
// Generation costs tokens, so a visitor is throttled separately from users
// (underAnonRateLimit: per hashed IP, plus a daily cap shared by all visitors);
// running out of that answers 429 with a nudge to sign in. A visitor never gets
// a fresh translate call for a cached word, though — see hitReply.
//
// Storage lives in cache.ts / rejects.ts / family.ts / idioms.ts; prompts and
// provider calls in generate.ts; shapes in types.ts, with sanitize.ts turning
// untrusted model output into them.
//
// Deploy: `supabase functions deploy word`

import {
  BadRequest,
  corsHeaders,
  jsonResponse,
  reqStr,
  optionalUser,
  serviceClient,
  underAnonRateLimit,
  underRateLimit,
} from '../_shared/ai.ts';
import {
  buildTranslations, type CachedWord, exampleTranslationsFor, mergeTranslations, readByTranslation, readWord, storeWord, translationFor,
} from './cache.ts';
import { allSenses, fetchSenses, knownSenses, storeSenses } from './senseRows.ts';
import { readReject, storeReject } from './rejects.ts';
import { fetchFamily, storeFamily } from './family.ts';
import { fetchIdioms, storeIdioms } from './idioms.ts';
import { generateWordData } from './generate.ts';
import { asSeedWord, isVerdict } from './sanitize.ts';
import { usageFor } from './usage.ts';
import { ccqFor } from './ccq.ts';
import { storedExampleTranslations } from './exampleTranslations.ts';
import { previewer, type Reply, streamReply } from './stream.ts';
import type { WordData } from './types.ts';

type Svc = ReturnType<typeof serviceClient>;
type Auth = Awaited<ReturnType<typeof optionalUser>>;

/** The 200 reply for a word already in the cache: translation, family, idioms. */
async function hitReply(svc: Svc, auth: Auth, cached: CachedWord, learnLang: string, motherLang: string): Promise<Reply> {
  // Null client for a visitor: they get the translations already stored,
  // never a fresh translate call (nobody to rate-limit).
  const userClient = auth.user ? auth.supabase : null;
  const [translation, exampleTranslations, wordFamily, idioms, senses] = await Promise.all([
    translationFor(svc, userClient, cached.word, cached, motherLang),
    exampleTranslationsFor(svc, userClient, cached, learnLang, motherLang),
    fetchFamily(svc, cached.word, cached.headword),
    fetchIdioms(svc, cached.word),
    fetchSenses(svc, cached.word, motherLang),
  ]);
  const word = { ...cached.data, translation, exampleTranslations, wordFamily, idioms };
  return { status: 200, body: { word: { ...word, senses: allSenses(word, senses) }, suggestions: [] } };
}

/**
 * A cached word that's about to wait on a translate call (its first lookup in
 * this mother tongue) is worth previewing: the stored content is ready now.
 */
function waitsOnTranslation(cached: CachedWord, auth: Auth, learnLang: string, motherLang: string): boolean {
  if (!auth.user) return false;
  const mother = motherLang.toLowerCase();
  if (!cached.translations[mother]) return true;
  const examples = cached.data.examples ?? [];
  return examples.length > 0 && mother !== learnLang.toLowerCase()
    && !storedExampleTranslations(cached.exampleTranslations, mother, examples);
}

/** GET /word/usage?word=… */
async function usage(url: URL, auth: Auth): Promise<Response> {
  const word = (url.searchParams.get('word') ?? '').trim().toLowerCase();
  if (!word || word.length > 100) return jsonResponse(400, { error: 'word is required (max 100 characters).' });
  const svc = serviceClient();
  const cached = await readWord(svc, word);
  if (!cached) return jsonResponse(404, { error: 'Unknown word.' });
  return jsonResponse(200, { usage: await usageFor(svc, auth.user ? auth.supabase : null, cached) });
}

/** GET /word/ccq?word=… */
async function ccq(url: URL, auth: Auth): Promise<Response> {
  const word = (url.searchParams.get('word') ?? '').trim().toLowerCase();
  if (!word || word.length > 100) return jsonResponse(400, { error: 'word is required (max 100 characters).' });
  const svc = serviceClient();
  const cached = await readWord(svc, word);
  if (!cached) return jsonResponse(404, { error: 'Unknown word.' });
  return jsonResponse(200, { questions: await ccqFor(svc, auth.user ? auth.supabase : null, cached) });
}

/** The path under the function's own name — see progress/index.ts. */
function subPath(url: URL): string {
  const parts = url.pathname.split('/').filter(Boolean);
  const at = parts.lastIndexOf('word');
  return '/' + (at === -1 ? parts : parts.slice(at + 1)).join('/');
}

/** Exported for supabase/functions/_local/serve.ts — see progress/index.ts. */
export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const url = new URL(req.url);
  const path = subPath(url);
  if (req.method === 'GET' && path === '/usage') {
    try {
      return await usage(url, await optionalUser(req));
    } catch (err) {
      console.error('[word] usage', err);
      return jsonResponse(500, { error: 'Something went wrong.' });
    }
  }
  if (req.method === 'GET' && path === '/ccq') {
    try {
      return await ccq(url, await optionalUser(req));
    } catch (err) {
      console.error('[word] ccq', err);
      return jsonResponse(500, { error: 'Something went wrong.' });
    }
  }
  if (path !== '/') return jsonResponse(404, { error: 'Not found' });
  return lookup(req);
}

/** POST /word */
async function lookup(req: Request): Promise<Response> {
  if (req.method !== 'POST') return jsonResponse(405, { error: 'Method not allowed' });

  let params: Record<string, unknown>;
  try {
    params = await req.json();
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON body.' });
  }

  let word: string, learnLang: string, motherLang: string;
  try {
    word = reqStr(params, 'word', 100);
    learnLang = reqStr(params, 'learnLang', 40);
    motherLang = reqStr(params, 'motherLang', 40);
  } catch (err) {
    if (err instanceof BadRequest) return jsonResponse(400, { error: err.message });
    return jsonResponse(400, { error: 'Invalid request parameters.' });
  }

  // Most lookups are a word already stored, so it's read while the caller is checked.
  const [auth, cached] = await Promise.all([optionalUser(req), readWord(serviceClient(), word.toLowerCase())]);
  const ask: Ask = { req, auth, cached, word, learnLang, motherLang };
  if (params.stream === true) return streamReply((onPreview) => resolve(ask, onPreview));
  const { status, body } = await resolve(ask);
  return jsonResponse(status, body);
}

interface Ask {
  req: Request;
  auth: Auth;
  cached: CachedWord | null;
  word: string;
  learnLang: string;
  motherLang: string;
}

async function resolve({ req, auth, cached, word, learnLang, motherLang }: Ask, onPreview?: (word: WordData) => void): Promise<Reply> {
  const wordKey = word.toLowerCase();
  const learnKey = learnLang.toLowerCase();
  const svc = serviceClient();
  const t0 = Date.now();
  console.log(`[word] request word="${wordKey}" learn=${learnKey} mother=${motherLang} user=${auth.user?.id ?? 'anon'}`);

  const hit = (cached: CachedWord) => {
    if (onPreview && waitsOnTranslation(cached, auth, learnLang, motherLang)) {
      onPreview({ ...cached.data, translation: cached.translations[motherLang.toLowerCase()] });
    }
    return hitReply(svc, auth, cached, learnLang, motherLang);
  };

  // ── 1. Known word? ──
  if (cached) {
    console.log(`[word] cache HIT "${wordKey}" (${Date.now() - t0}ms)`);
    return await hit(cached);
  }

  // ── 1.5 / 2. Known under a different language, or a known typo? ── Both at
  // once; a translation hit still wins over a verdict, as when they ran in turn.
  const [byTranslation, suggestions] = await Promise.all([
    readByTranslation(svc, wordKey, motherLang, learnLang),
    readReject(svc, wordKey, learnKey),
  ]);
  if (byTranslation) {
    console.log(`[word] translation HIT "${wordKey}" -> "${byTranslation.word}" (${Date.now() - t0}ms, no AI call)`);
    return await hit(byTranslation);
  }
  if (suggestions) {
    console.log(`[word] reject HIT "${wordKey}" (${Date.now() - t0}ms, no AI call)`);
    return { status: 200, body: { word: null, suggestions } };
  }

  // ── 3. None of the above — ask the AI, and remember whatever it says ──
  // The only step that costs anything, so the only one that's rate-limited.
  if (!auth.user) {
    if (!await underAnonRateLimit(svc, req)) {
      console.warn(`[word] rate-limited anon word="${wordKey}"`);
      return { status: 429, body: { error: "You've looked up a lot of new words — sign in to keep going, it's free." } };
    }
  } else if (!await underRateLimit(auth.supabase)) {
    console.warn(`[word] rate-limited user=${auth.user.id} word="${wordKey}"`);
    return { status: 429, body: { error: 'Too many requests — please slow down and try again shortly.' } };
  }

  console.log(`[word] cache MISS "${wordKey}" — AI call: full generation${onPreview ? ' (streamed)' : ''}`);
  let result;
  try {
    result = await generateWordData(word, learnLang, motherLang, onPreview && previewer(onPreview));
  } catch (err) {
    console.error(`[word] generation FAILED "${wordKey}" (${Date.now() - t0}ms):`, (err as Error).message);
    return { status: 502, body: { error: (err as Error).message || 'Failed to generate word data.' } };
  }

  if (isVerdict(result)) {
    storeReject(svc, wordKey, learnKey, result.suggestions);
    console.log(`[word] REJECTED "${wordKey}" (${Date.now() - t0}ms, suggestions=${result.suggestions.length})`);
    return { status: 200, body: { word: null, suggestions: result.suggestions } };
  }

  // The model resolved which language "${word}" was in and settled on this
  // English seed key — strip it before the response reaches the client, it's
  // an internal cache key, not part of the documented word shape.
  const { seedWord, otherSenses, ...data } = result;
  const resolvedKey = asSeedWord(seedWord, wordKey);

  const already = resolvedKey !== wordKey ? await readWord(svc, resolvedKey) : null;
  if (already) {
    // This concept was already cached under its canonical key — reuse the
    // existing content rather than overwrite it with this one-off
    // regeneration, and just record the language this search came in as.
    mergeTranslations(svc, resolvedKey, already.translations, buildTranslations(learnLang, motherLang, data));
    console.log(`[word] resolved "${wordKey}" -> "${resolvedKey}" (${Date.now() - t0}ms, already cached)`);
    return await hitReply(svc, auth, already, learnLang, motherLang);
  }

  const others = await knownSenses(svc, resolvedKey, otherSenses ?? []);
  storeSenses(svc, resolvedKey, others, motherLang, storeWord(svc, resolvedKey, learnLang, motherLang, data));
  storeFamily(svc, resolvedKey, data);
  storeIdioms(svc, resolvedKey, data);
  console.log(`[word] generated "${wordKey}" -> "${resolvedKey}" (${Date.now() - t0}ms, family=${data.wordFamily?.length ?? 0})`);
  return {
    status: 200,
    body: {
      word: { ...data, exampleTranslations: data.exampleTranslations ?? [], senses: allSenses(data, others) },
      suggestions: [],
    },
  };
}

if (import.meta.main) Deno.serve(handler);
