#!/usr/bin/env node
// Make and manage Pro voucher codes.
//
//   npm run voucher                         a menu: add, list, get a link, edit, turn off/on, remove
//
// Or in one line:
//   npm run voucher -- create --days 30 --uses 50 --valid 14
//       one code: 30 days of Pro, for the first 50 people, redeemable for 14 days
//   npm run voucher -- create --days 365 --count 10
//       ten separate codes, one person each
//   npm run voucher -- create --days 7 --uses 200 --code VOCATET2027
//       a code you choose (see the warning it prints)
//   npm run voucher -- list                 every code with its note, link and how much is left
//   npm run voucher -- show <code>          who redeemed it, and when
//   npm run voucher -- edit <code> --uses 100 --valid 30
//       change any of --days --uses --valid --note; the rest stays as it was
//   npm run voucher -- disable <code>       stop it now; people who redeemed it keep their Pro
//   npm run voucher -- enable <code>
//   npm run voucher -- remove <code>        delete it, if nobody has redeemed it
//
//   --days   how long Pro lasts once redeemed (required to create)
//   --uses   how many people can redeem the code (1)
//   --valid  days from now until the code can't be redeemed any more (30)
//   --count  how many codes to make (1)
//   --note   a reminder for yourself, never shown to anyone
//
// These write to the live project. Env (.env): VITE_SUPABASE_URL and
// SUPABASE_SERVICE_ROLE_KEY — the key bypasses every access rule, which is why
// this is a script on your machine and not a page in the app.

import { spawnSync } from 'node:child_process';
import { randomInt } from 'node:crypto';
import { emitKeypressEvents } from 'node:readline';
import { createInterface } from 'node:readline/promises';
import { parseArgs, stripVTControlCharacters } from 'node:util';

const APP_URL = (process.env.VOCA_APP_URL || 'https://v.trile.site').replace(/\/+$/, '');
// Without 0/O, 1/I/L: codes get read aloud and copied off slides.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
/** 31^12 is about 2^59 — not guessable at ten tries an hour. */
const CODE_LENGTH = 12;
const DAY_MS = 86_400_000;
/** What each number may be. The table has the same bounds for days and uses. */
const LIMITS = { days: [1, 3650], uses: [1, 100_000], valid: [1, 3650], count: [1, 500] };

/** Something to tell the user: ends a one-line command, but only a step of the menu. */
class Problem extends Error {}
const fail = (message) => { throw new Problem(message); };

// ─── Database ───────────────────────────────────────────────────────

const base = process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function db(method, path, body) {
  if (!base || !key) fail('VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are needed in .env');
  const res = await fetch(`${base.replace(/\/+$/, '')}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  }).catch((err) => fail(`Couldn't reach Supabase: ${err.message}`));
  const data = await res.json().catch(() => null);
  if (res.ok) return data;
  if (data?.code === '23505') fail('That code already exists. Choose another.');
  // The database has the last word on both of these, so a redemption landing
  // in the middle of an edit or a removal can't be lost.
  if (data?.code === '23503') fail('Someone has redeemed this code, so it stays as a record. Turn it off instead (disable).');
  if (data?.code === '23514') fail('More people than that have already redeemed this code. To stop it, turn it off (disable).');
  if (data?.code === 'PGRST205' || data?.code === '42P01') fail('The vouchers table isn’t there yet. Run `npm run db:push` first.');
  return fail(`Supabase said ${res.status}: ${data?.message ?? 'no message'}`);
}

const allVouchers = () => db('GET', 'vouchers?order=created_at.desc&limit=1000');
async function find(input) {
  const [voucher] = await db('GET', `vouchers?code=eq.${normalise(input)}`);
  return voucher ?? fail('No such code.');
}
const update = async (v, fields) => (await db('PATCH', `vouchers?id=eq.${v.id}`, fields))[0] ?? fail('That code is gone.');

// ─── Values and wording ─────────────────────────────────────────────

/** A whole number within bounds, or a clear refusal: a typo here gives away Pro. */
function whole(name, raw) {
  const [min, max] = LIMITS[name];
  if (raw === undefined) fail(`--${name} is needed`);
  const n = Number(raw);
  if (!/^\d+$/.test(raw) || n < min || n > max) fail(`${name} must be a whole number from ${min} to ${max}`);
  return n;
}

function normalise(input) {
  const code = String(input ?? '').toUpperCase().replace(/[\s-]+/g, '');
  if (!/^[A-Z0-9]{8,32}$/.test(code)) fail('A code is 8 to 32 letters and digits.');
  return code;
}

const randomCode = () => Array.from({ length: CODE_LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
const linkFor = (code) => `${APP_URL}/home?voucher=${code}`;
const date = (iso) => new Date(iso).toLocaleString('sv-SE').slice(0, 16);
const people = (n) => `${n} ${n === 1 ? 'person' : 'people'}`;
const daysText = (n) => `${n} ${n === 1 ? 'day' : 'days'}`;
const inDays = (n) => new Date(Date.now() + n * DAY_MS).toISOString();

function stateOf(v) {
  if (v.disabled_at) return 'off';
  if (new Date(v.expires_at) <= new Date()) return 'expired';
  if (v.redeemed_count >= v.max_redemptions) return 'used up';
  return 'active';
}

const summary = (v) =>
  `${v.code}: ${stateOf(v)}, ${v.redeemed_count}/${v.max_redemptions} used, ${daysText(v.pro_days)} of Pro, redeem by ${date(v.expires_at)}${v.note ? ` (${v.note})` : ''}`;

/** For lists: the note goes first, since that's what you remember a code by. */
const label = (v) =>
  `${v.note ? `${v.note} · ` : ''}${v.code} · ${stateOf(v)} · ${v.redeemed_count}/${v.max_redemptions} used · ${daysText(v.pro_days)} of Pro · until ${date(v.expires_at)}`;

// ─── What can be done ───────────────────────────────────────────────

/** `raw` holds what was typed: { days, uses, valid, count, code, note }. */
async function create(raw) {
  const days = whole('days', raw.days);
  const uses = whole('uses', raw.uses ?? '1');
  const valid = whole('valid', raw.valid ?? '30');
  const count = whole('count', raw.count ?? '1');
  if (raw.code !== undefined && count > 1) fail('--code makes one code; leave out --count.');

  const custom = raw.code === undefined ? null : normalise(raw.code);
  const expires = inDays(valid);
  const rows = await db('POST', 'vouchers', Array.from({ length: count }, () => ({
    code: custom ?? randomCode(),
    pro_days: days,
    max_redemptions: uses,
    expires_at: expires,
    note: raw.note || null,
  })));

  console.log(`✓ ${rows.length} ${rows.length === 1 ? 'code' : 'codes'}: ${daysText(days)} of Pro, ${people(uses)} each, redeem by ${date(expires)}\n`);
  for (const { code } of rows) console.log(`${code}  ${linkFor(code)}`);
  if (custom && uses > 1) {
    console.log('\n! A code you choose can be guessed or passed around. --uses is what caps how much it gives away.');
  }
}

async function list() {
  const rows = await allVouchers();
  if (!rows.length) return console.log('No codes yet.');
  // The link gets a line of its own: in a table it wraps, and then can't be clicked.
  for (const v of rows) console.log(`${label(v)}\n  ${linkFor(v.code)}\n`);
}

/** Prints a code's link, and on a Mac copies it too. */
function giveLink(v) {
  console.log(linkFor(v.code));
  const copied = process.platform === 'darwin' && spawnSync('pbcopy', { input: linkFor(v.code) }).status === 0;
  if (copied) console.log('✓ Copied. Paste it wherever you like.');
  if (stateOf(v) !== 'active') console.log(`! This code is ${stateOf(v)}, so the link won’t work for anyone.`);
}

async function show(v) {
  console.log(summary(v));
  console.log(linkFor(v.code));
  const rows = await db('GET', `voucher_redemptions?voucher_id=eq.${v.id}&order=redeemed_at.desc&limit=1000`);
  if (!rows.length) return console.log('Nobody has redeemed it yet.');
  console.table(rows.map((r) => ({ user: r.user_id, redeemed: date(r.redeemed_at), 'Pro until': date(r.pro_expires_at) })));
}

/** Changes only what was given. Pro already handed out is never touched. */
async function edit(v, raw) {
  const fields = {};
  if (raw.days !== undefined) fields.pro_days = whole('days', raw.days);
  if (raw.uses !== undefined) fields.max_redemptions = whole('uses', raw.uses);
  if (raw.valid !== undefined) fields.expires_at = inDays(whole('valid', raw.valid));
  if (raw.note !== undefined) fields.note = raw.note || null;
  if (!Object.keys(fields).length) fail('Nothing to change. Give any of --days --uses --valid --note.');
  console.log(`✓ ${summary(await update(v, fields))}`);
}

async function setOff(v, off) {
  console.log(`✓ ${summary(await update(v, { disabled_at: off ? new Date().toISOString() : null }))}`);
}

async function remove(v) {
  await db('DELETE', `vouchers?id=eq.${v.id}`);
  console.log(`✓ ${v.code} is removed.`);
}

// ─── The menu ───────────────────────────────────────────────────────

const HEIGHT = 12;
const quit = () => { process.stdout.write('\x1b[?25h\n'); process.exit(0); };

/** Pick one with the arrow keys. Resolves to its value, or null on Esc. */
function select(title, choices) {
  const { stdin, stdout } = process;
  return new Promise((resolve) => {
    let at = 0;
    let drawn = 0;
    const draw = () => {
      const width = (stdout.columns || 80) - 1;
      const top = Math.min(Math.max(0, at - HEIGHT + 1), Math.max(0, choices.length - HEIGHT));
      const lines = [title, ...choices.slice(top, top + HEIGHT).map((c, i) => `${top + i === at ? '❯' : ' '} ${c.label}`)];
      if (choices.length > HEIGHT) lines.push(`  ${at + 1} of ${choices.length}`);
      // Cut to the window: a wrapped line would throw off how far up to redraw.
      const text = lines.map((l) => `\x1b[2K${stripVTControlCharacters(l).slice(0, width)}\n`).join('');
      stdout.write(`${drawn ? `\x1b[${drawn}A` : '\x1b[?25l'}${text}`);
      drawn = lines.length;
    };
    const done = (value) => {
      stdin.off('keypress', onKey);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write('\x1b[?25h');
      resolve(value);
    };
    const onKey = (_, k) => {
      if (k.ctrl && k.name === 'c') { done(null); quit(); }
      else if (k.name === 'up') at = (at - 1 + choices.length) % choices.length;
      else if (k.name === 'down') at = (at + 1) % choices.length;
      else if (k.name === 'return') return done(choices[at].value);
      else if (k.name === 'escape') return done(null);
      draw();
    };
    emitKeypressEvents(stdin);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.on('keypress', onKey);
    draw();
  });
}

/** One typed answer; empty means "the default". */
async function ask(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  rl.on('SIGINT', quit);
  try { return (await rl.question(question)).trim(); } finally { rl.close(); }
}

/** Ask for a number again until it's one that's allowed. Empty gives `fallback`. */
async function askNumber(name, question, fallback) {
  for (;;) {
    const typed = await ask(question);
    if (!typed && fallback !== null) return fallback;
    try { return String(whole(name, typed)); } catch (err) { console.log(`✗ ${err.message}`); }
  }
}

async function pick(title) {
  const rows = await allVouchers();
  if (!rows.length) { console.log('No codes yet.'); return null; }
  return await select(`${title}  (↑↓, Enter, Esc to go back)`, rows.map((v) => ({ label: label(v), value: v })));
}

const MENU = [
  { label: 'Add a code', value: async () => {
    const days = await askNumber('days', 'Days of Pro each person gets: ', null);
    const uses = await askNumber('uses', 'How many people can use it [1]: ', '1');
    const valid = await askNumber('valid', 'Days until it can’t be redeemed any more [30]: ', '30');
    const code = await ask('Your own code, or Enter for a random one: ');
    const count = code ? '1' : await askNumber('count', 'How many codes [1]: ', '1');
    const note = await ask('Note for yourself, or Enter for none: ');
    await create({ days, uses, valid, count, note, ...(code ? { code } : {}) });
  } },
  { label: 'List codes', value: list },
  { label: 'Get a code’s link', value: async () => { const v = await pick('Link for which code?'); if (v) giveLink(v); } },
  { label: 'See who used a code', value: async () => { const v = await pick('Which code?'); if (v) await show(v); } },
  { label: 'Edit a code', value: async () => {
    const v = await pick('Edit which code?');
    if (!v) return;
    console.log('Press Enter to keep a value as it is. Pro already given doesn’t change.');
    const days = await askNumber('days', `Days of Pro [${v.pro_days}]: `, undefined);
    const uses = await askNumber('uses', `How many people can use it, ${v.redeemed_count} so far [${v.max_redemptions}]: `, undefined);
    const valid = await askNumber('valid', `Days from now to redeem it [until ${date(v.expires_at)}]: `, undefined);
    const typed = await ask(`Note, or - to clear it [${v.note ?? 'none'}]: `);
    const note = typed === '-' ? '' : typed || undefined;
    if ([days, uses, valid, note].every((x) => x === undefined)) return console.log('Nothing changed.');
    await edit(v, { days, uses, valid, note });
  } },
  { label: 'Turn a code off or on', value: async () => { const v = await pick('Switch which code?'); if (v) await setOff(v, !v.disabled_at); } },
  { label: 'Remove a code', value: async () => {
    const v = await pick('Remove which code?');
    if (!v) return;
    if (v.redeemed_count > 0) {
      console.log(`${people(v.redeemed_count)} redeemed ${v.code}, so it stays as a record.`);
      if (!v.disabled_at && /^y(es)?$/i.test(await ask('Turn it off instead? [y/N] '))) await setOff(v, true);
      return;
    }
    if (/^y(es)?$/i.test(await ask(`Remove ${v.code} for good? [y/N] `))) await remove(v);
    else console.log('Kept.');
  } },
  { label: 'Quit', value: null },
];

async function menu() {
  for (;;) {
    const run = await select('Pro vouchers  (↑↓, Enter)', MENU);
    if (!run) return;
    console.log();
    try { await run(); } catch (err) {
      if (!(err instanceof Problem)) throw err;
      console.log(`✗ ${err.message}`);
    }
    console.log();
  }
}

// ─── Start ──────────────────────────────────────────────────────────

const USAGE = 'Usage: npm run voucher            (the menu)\n       npm run voucher -- create | list | show | edit | disable | enable | remove  [code] [options]';

async function main() {
  const text = { type: 'string' };
  let args;
  try {
    args = parseArgs({ allowPositionals: true, options: { days: text, uses: text, valid: text, count: text, code: text, note: text } });
  } catch (err) {
    fail(err.message);
  }
  const { values, positionals: [command, target] } = args;
  if (command === undefined && !Object.keys(values).length && process.stdin.isTTY && process.stdout.isTTY) return menu();

  const commands = {
    create: () => create(values),
    list,
    show: async () => show(await find(target)),
    edit: async () => edit(await find(target), values),
    disable: async () => setOff(await find(target), true),
    enable: async () => setOff(await find(target), false),
    remove: async () => remove(await find(target)),
  };
  if (!Object.hasOwn(commands, command ?? '')) fail(USAGE);
  return commands[command]();
}

try {
  await main();
} catch (err) {
  if (!(err instanceof Problem)) throw err;
  console.error(`✗ ${err.message}`);
  process.exitCode = 1;
}
