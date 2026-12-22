// Do the sample videos (src/data/videoSamples.ts) really have words to sing?
// Fetches each one's English captions the way the `captions` function does,
// from Supadata, and keeps them in `video_captions` — so this also warms the
// table, and learners open every sample at once.
//
//   npm run captions:status          what's stored already; spends nothing
//   npm run captions:check           fetch the rest: a credit a video, once
//   npm run captions:check -- --drop …and take the ones without captions out
//                                    of videoSamples.ts
//   npm run captions:check -- --limit 5   only the first few still to fetch
//
// A video fails when the service says it has no English captions, or has fewer
// than MIN_LINES lines worth singing. One that couldn't be asked (rate limit,
// timeout) is reported apart and never dropped: run it again.
//
// Env (.env): VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPADATA_API_KEY

import { readFileSync, writeFileSync } from 'node:fs';
import { fromSegments } from '../supabase/functions/_shared/captions.ts';

const FILE = new URL('../src/data/videoSamples.ts', import.meta.url);
const LANG = 'en';
/** A lullaby can be five lines, all of them worth singing. */
const MIN_LINES = 4;
const CONCURRENCY = 3;

const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const dryRun = has('--dry-run');
const limit = has('--limit') ? Number(args[args.indexOf('--limit') + 1]) : Infinity;
if (Number.isNaN(limit) || limit < 0) fail('--limit needs a number');

const base = process.env.VITE_SUPABASE_URL;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
const key = process.env.SUPADATA_API_KEY;
if (!base || !service) fail('VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are needed in .env');
if (!dryRun && !key) fail('SUPADATA_API_KEY is needed in .env');

function fail(msg) { console.error(msg); process.exit(1); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** Lines with something to sing — lib/karaoke's `singable`. */
const singable = (lines) => lines.filter((l) => l.text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length >= 2).length;

const source = readFileSync(FILE, 'utf8');
const samples = [...source.matchAll(/^ {2}\{ id: '([\w-]{11})', title: '([^']*)', by: '([^']*)'/gm)]
  .map(([, id, title, by]) => ({ id, title, by }));
if (!samples.length) fail('No videos found in src/data/videoSamples.ts');

const table = `${base}/rest/v1/video_captions`;
const auth = { apikey: service, Authorization: `Bearer ${service}` };

async function stored() {
  const ids = samples.map((s) => `"${s.id}"`).join(',');
  const res = await fetch(`${table}?select=video_id,lines&lang=eq.${LANG}&video_id=in.(${encodeURIComponent(ids)})`, {
    headers: auth, signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) fail(`Reading video_captions failed: ${res.status} ${await res.text()}`);
  return new Map((await res.json()).map((r) => [r.video_id, singable(r.lines)]));
}

/** Out of credits, or a bad key: nothing after this can work either. */
class Stop extends Error {}

async function supadata(path) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`https://api.supadata.ai/v1${path}`, { headers: { 'x-api-key': key }, signal: AbortSignal.timeout(30_000) });
    if (res.status === 401 || res.status === 402 || res.status === 403) throw new Stop(`Supadata ${res.status}: ${(await res.text()).slice(0, 200)}`);
    if (res.status !== 429) return res;
    // Too fast is worth waiting out; the month's allowance used up isn't.
    const body = await res.text();
    if (body.includes('limit-exceeded')) throw new Stop(`the Supadata plan's credits are used up: ${body.slice(0, 200)}`);
    if (attempt >= 4) return new Response(body, { status: 429 });
    await sleep(2000 * 2 ** attempt);
  }
}

/** The transcript, or null when the video has none — as captions/index.ts. */
async function transcript(id) {
  const q = new URLSearchParams({ url: `https://www.youtube.com/watch?v=${id}`, lang: LANG, text: 'false', mode: 'native' });
  const res = await supadata(`/transcript?${q}`);
  if (res.status === 206 || res.status === 404) return null;
  if (!res.ok) throw new Error(`transcript ${res.status}`);
  const body = await res.json();
  if (res.status !== 202) return body;
  for (let i = 0; i < 20; i++) {
    await sleep(1500);
    const poll = await supadata(`/transcript/${encodeURIComponent(body.jobId)}`);
    if (!poll.ok) throw new Error(`job ${poll.status}`);
    const job = await poll.json();
    if (job.status === 'completed') return job;
    if (job.status === 'failed') return null;
  }
  throw new Error('job still running');
}

async function check(s) {
  const t = await transcript(s.id);
  const got = t?.lang ?? '';
  const english = got === LANG || got.startsWith(`${LANG}-`);
  const lines = english && Array.isArray(t.content)
    ? fromSegments(t.content
      .filter((c) => typeof c.text === 'string' && typeof c.offset === 'number')
      .map((c) => ({ start: c.offset / 1000, end: (c.offset + (c.duration ?? 0)) / 1000, text: c.text })))
    : [];
  // Stored only when there's something, like the function: "none" is asked again.
  if (lines.length) {
    const res = await fetch(`${table}?on_conflict=video_id,lang`, {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates,return=minimal' },
      body: JSON.stringify({
        video_id: s.id, lang: LANG, title: `${s.by} – ${s.title}`,
        track: { lang: got, name: got, auto: false },
        tracks: (t.availableLangs ?? []).map((l) => ({ lang: l, name: l, auto: false })),
        lines,
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Stop(`Storing captions failed: ${res.status} ${(await res.text()).slice(0, 200)}`);
  }
  return singable(lines);
}

const known = await stored();
const missing = samples.filter((s) => !known.has(s.id));
if (key) {
  // These are the same credits learners' own links use, so say what's left.
  const me = await fetch('https://api.supadata.ai/v1/me', { headers: { 'x-api-key': key }, signal: AbortSignal.timeout(15_000) })
    .then((res) => (res.ok ? res.json() : null)).catch(() => null);
  if (me) console.log(`Supadata, ${me.plan}: ${me.usedCredits} of ${me.maxCredits} credits used. Learners' links use the same ones.`);
}
console.log(`${samples.length} videos: ${known.size} stored, ${missing.length} to fetch (up to ${missing.length} Supadata credits).`);

const unasked = [];
let stopped = null;
if (!dryRun) {
  const queue = missing.slice(0, limit);
  const total = queue.length;
  let done = 0;
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length && !stopped) {
      const s = queue.shift();
      try {
        const n = await check(s);
        known.set(s.id, n);
        console.log(`[${++done}/${total}] ${n >= MIN_LINES ? 'ok  ' : 'NONE'} ${s.title} — ${n} lines`);
      } catch (err) {
        if (err instanceof Stop) { stopped = err.message; return; }
        unasked.push(s);
        console.log(`[${++done}/${total}] ?    ${s.title} — ${err.message}`);
      }
    }
  }));
}

const bad = samples.filter((s) => known.has(s.id) && known.get(s.id) < MIN_LINES);
console.log(`\n${samples.filter((s) => known.get(s.id) >= MIN_LINES).length} have captions, ${bad.length} don't, ${samples.filter((s) => !known.has(s.id)).length} not checked.`);
for (const s of bad) console.log(`  no captions: ${s.id}  ${s.title} (${s.by})`);
if (unasked.length) console.log(`${unasked.length} couldn't be asked — run this again.`);

if (bad.length && has('--drop')) {
  const drop = new Set(bad.map((s) => s.id));
  const kept = source.split('\n').filter((l) => !drop.has(l.match(/^ {2}\{ id: '([\w-]{11})'/)?.[1]));
  writeFileSync(FILE, kept.join('\n'));
  console.log(`Removed ${drop.size} from src/data/videoSamples.ts.`);
} else if (bad.length) {
  console.log('Add --drop to remove them from src/data/videoSamples.ts.');
}
if (stopped) fail(`\nStopped: ${stopped}`);
