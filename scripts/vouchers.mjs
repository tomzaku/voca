#!/usr/bin/env node
// Make and manage Pro voucher codes.
//
//   npm run voucher -- create --days 30 --uses 50 --valid 14
//       one code: 30 days of Pro, for the first 50 people, redeemable for 14 days
//   npm run voucher -- create --days 365 --count 10
//       ten separate codes, one person each
//   npm run voucher -- create --days 7 --uses 200 --code VOCATET2027
//       a code you choose (see the warning it prints)
//   npm run voucher -- list                 every code, and how much of it is left
//   npm run voucher -- show <code>          who redeemed it, and when
//   npm run voucher -- disable <code>       stop it now; people who redeemed it keep their Pro
//   npm run voucher -- enable <code>
//
//   --days   how long Pro lasts once redeemed (required)
//   --uses   how many people can redeem the code (1)
//   --valid  days until the code can't be redeemed any more (30)
//   --count  how many codes to make (1)
//   --note   a reminder for yourself, never shown to anyone
//
// These write to the live project. Env (.env): VITE_SUPABASE_URL and
// SUPABASE_SERVICE_ROLE_KEY — the key bypasses every access rule, which is why
// this is a script on your machine and not a page in the app.

import { randomInt } from 'node:crypto';
import { parseArgs } from 'node:util';

const APP_URL = (process.env.VOCA_APP_URL || 'https://v.trile.site').replace(/\/+$/, '');
// Without 0/O, 1/I/L: codes get read aloud and copied off slides.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
/** 31^12 is about 2^59 — not guessable at ten tries an hour. */
const CODE_LENGTH = 12;
const DAY_MS = 86_400_000;

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: {
      days: { type: 'string' },
      uses: { type: 'string', default: '1' },
      valid: { type: 'string', default: '30' },
      count: { type: 'string', default: '1' },
      code: { type: 'string' },
      note: { type: 'string' },
    },
  });
} catch (err) {
  fail(err.message);
}
const { values: opts, positionals: [command, target] } = args;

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
  if (data?.code === 'PGRST205' || data?.code === '42P01') fail('The vouchers table isn’t there yet. Run `npm run db:push` first.');
  return fail(`Supabase said ${res.status}: ${data?.message ?? 'no message'}`);
}

/** A whole number within bounds, or a clear refusal: a typo here gives away Pro. */
function whole(name, min, max) {
  const raw = opts[name];
  if (raw === undefined) fail(`--${name} is needed`);
  const n = Number(raw);
  if (!/^\d+$/.test(raw) || n < min || n > max) fail(`--${name} must be a whole number from ${min} to ${max}`);
  return n;
}

function normalise(input) {
  const code = String(input ?? '').toUpperCase().replace(/[\s-]+/g, '');
  if (!/^[A-Z0-9]{8,32}$/.test(code)) fail('A code is 8 to 32 letters and digits.');
  return code;
}

const randomCode = () => Array.from({ length: CODE_LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
const linkFor = (code) => `${APP_URL}/pro?voucher=${code}`;
const date = (iso) => new Date(iso).toLocaleString('sv-SE').slice(0, 16);
const people = (n) => `${n} ${n === 1 ? 'person' : 'people'}`;
const daysText = (n) => `${n} ${n === 1 ? 'day' : 'days'}`;

function stateOf(v) {
  if (v.disabled_at) return 'disabled';
  if (new Date(v.expires_at) <= new Date()) return 'expired';
  if (v.redeemed_count >= v.max_redemptions) return 'used up';
  return 'active';
}

async function find(input) {
  const [voucher] = await db('GET', `vouchers?code=eq.${normalise(input)}`);
  return voucher ?? fail('No such code.');
}

async function create() {
  const days = whole('days', 1, 3650);
  const uses = whole('uses', 1, 100_000);
  const valid = whole('valid', 1, 3650);
  const count = whole('count', 1, 500);
  if (opts.code !== undefined && count > 1) fail('--code makes one code; leave out --count.');

  const custom = opts.code === undefined ? null : normalise(opts.code);
  const expires = new Date(Date.now() + valid * DAY_MS).toISOString();
  const rows = await db('POST', 'vouchers', Array.from({ length: count }, () => ({
    code: custom ?? randomCode(),
    pro_days: days,
    max_redemptions: uses,
    expires_at: expires,
    note: opts.note ?? null,
  })));

  console.log(`✓ ${rows.length} ${rows.length === 1 ? 'code' : 'codes'}: ${daysText(days)} of Pro, ${people(uses)} each, redeem by ${date(expires)}\n`);
  for (const { code } of rows) console.log(`${code}  ${linkFor(code)}`);
  if (custom && uses > 1) {
    console.log('\n! A code you choose can be guessed or passed around. --uses is what caps how much it gives away.');
  }
}

async function list() {
  const rows = await db('GET', 'vouchers?order=created_at.desc&limit=1000');
  if (!rows.length) return console.log('No codes yet.');
  console.table(rows.map((v) => ({
    code: v.code,
    state: stateOf(v),
    used: `${v.redeemed_count}/${v.max_redemptions}`,
    'Pro days': v.pro_days,
    'redeem by': date(v.expires_at),
    note: v.note ?? '',
  })));
}

async function show() {
  const v = await find(target);
  console.log(`${v.code}: ${stateOf(v)}, ${v.redeemed_count}/${v.max_redemptions} used, ${daysText(v.pro_days)} of Pro, redeem by ${date(v.expires_at)}`);
  console.log(linkFor(v.code));
  const rows = await db('GET', `voucher_redemptions?voucher_id=eq.${v.id}&order=redeemed_at.desc&limit=1000`);
  if (rows.length) {
    console.table(rows.map((r) => ({ user: r.user_id, redeemed: date(r.redeemed_at), 'Pro until': date(r.pro_expires_at) })));
  }
}

async function setDisabled(disabled) {
  const v = await find(target);
  await db('PATCH', `vouchers?id=eq.${v.id}`, { disabled_at: disabled ? new Date().toISOString() : null });
  console.log(`✓ ${v.code} is ${disabled ? 'disabled' : stateOf({ ...v, disabled_at: null })}.`);
}

const commands = { create, list, show, disable: () => setDisabled(true), enable: () => setDisabled(false) };
if (!Object.hasOwn(commands, command ?? '')) fail('Usage: npm run voucher -- create | list | show <code> | disable <code> | enable <code>');
await commands[command]();
