// The `payments` resource — paying for Pro by bank transfer, through payOS.
//
//   GET  /payments/offer              → { available, amount, days }   (open to anyone)
//   POST /payments                    → Payment   start one, or carry on with the one still open
//   GET  /payments/status ?order=…    → Payment   what we know
//   POST /payments/checks { order }   → Payment   ask payOS, in case its message never came
//
// and two that payOS uses, not the app:
//   POST /payments/webhook            a signed "money arrived"
//   GET  /payments/return             where its page sends people back to
//
// Payment: { order, status: pending | paid | closed, amount, days, qrCode,
//            checkoutUrl, expiresAt, proExpiresAt }
//
// Pro is only added by settle_pro_payment(), and only on payOS's word: a webhook
// that carries its signature, or our own question to its API. What the browser
// says, the return address included, never counts.
//
// Runs with verify_jwt off (config.toml) because payOS has no Supabase token;
// the app's routes check the session themselves.
//
// Deploy: `npm run deploy:payments`

import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders, jsonResponse, requireUser, serviceClient } from '../_shared/ai.ts';
import { createLink, isSigned, lookUp, payosKeys, type PayosKeys } from '../_shared/payos.ts';

/** The price, in đồng, and what it buys. */
const AMOUNT = 99_000;
const DAYS = 30;
/** Shown on the bank transfer. payOS allows nine characters for some accounts. */
const DESCRIPTION = 'VOCA PRO';
const OPEN_MINUTES = 30;
/** Don't hand back an open payment that's about to run out under them. */
const REUSE_MARGIN_MS = 5 * 60_000;

/**
 * The switch: nothing is for sale until the PAYMENTS_ON secret is `true`. It only
 * stops new payments. One already under way still settles, or switching off
 * would keep someone's money and give them nothing.
 */
const switchedOn = () => Deno.env.get('PAYMENTS_ON') === 'true';

const APP_URL = Deno.env.get('APP_URL') || 'https://v.trile.site';

interface Row {
  order_code: number;
  user_id: string | null;
  amount: number;
  pro_days: number;
  status: 'pending' | 'paid' | 'closed';
  qr_code: string | null;
  checkout_url: string | null;
  expires_at: string;
  pro_expires_at: string | null;
}

const toPayment = (r: Row) => ({
  order: r.order_code,
  status: r.status,
  amount: r.amount,
  days: r.pro_days,
  qrCode: r.qr_code ?? '',
  checkoutUrl: r.checkout_url ?? '',
  expiresAt: r.expires_at,
  proExpiresAt: r.pro_expires_at,
});

function orderFrom(v: unknown): number | null {
  const n = typeof v === 'string' ? Number(v) : v;
  return typeof n === 'number' && Number.isSafeInteger(n) && n > 0 ? n : null;
}

async function rowFor(svc: SupabaseClient, order: number, userId: string): Promise<Row | null> {
  const { data, error } = await svc.from('pro_payments').select('*')
    .eq('order_code', order).eq('user_id', userId).maybeSingle();
  if (error) throw new Error(error.message);
  return data as Row | null;
}

async function settle(svc: SupabaseClient, order: number, amount: number): Promise<string> {
  const { data, error } = await svc.rpc('settle_pro_payment', { p_order_code: order, p_amount: amount });
  if (error) throw new Error(error.message);
  if (data?.status === 'short') console.warn(`[payments] order ${order}: only ${amount} arrived`);
  return data?.status;
}

/** Ask payOS about an unpaid order and bring our row up to date. */
async function refresh(svc: SupabaseClient, keys: PayosKeys, row: Row): Promise<Row> {
  if (row.status === 'paid') return row;
  const there = await lookUp(keys, row.order_code);
  if (there.amountPaid >= row.amount) {
    await settle(svc, row.order_code, there.amountPaid);
  } else if (row.status === 'pending' && !['PENDING', 'PROCESSING'].includes(there.status)) {
    // Not if it was settled while we were asking.
    const { error } = await svc.from('pro_payments').update({ status: 'closed' })
      .eq('order_code', row.order_code).eq('status', 'pending');
    if (error) throw new Error(error.message);
  } else {
    return row;
  }
  return await rowFor(svc, row.order_code, row.user_id!) ?? row;
}

async function start(svc: SupabaseClient, keys: PayosKeys, userId: string): Promise<Response> {
  const { data: allowed, error: limitError } = await svc.rpc('check_anon_rate_limit', {
    p_key: `payment:${userId}`, p_limit: 20, p_window_seconds: 3600,
  });
  if (limitError) throw new Error(limitError.message);
  if (!allowed) return jsonResponse(429, { error: 'Too many tries. Please wait an hour and try again.' });

  const { data: pro, error: proError } = await svc.from('pro_users').select('expires_at').eq('user_id', userId).maybeSingle();
  if (proError) throw new Error(proError.message);
  if (pro && pro.expires_at === null) return jsonResponse(409, { error: 'You already have Pro for life.' });

  // One already open is carried on with. It may even have been paid with nobody
  // told, and then a second QR code would be asking for the money twice.
  const { data: last, error: lastError } = await svc.from('pro_payments').select('*')
    .eq('user_id', userId).eq('status', 'pending').order('order_code', { ascending: false }).limit(1).maybeSingle();
  if (lastError) throw new Error(lastError.message);
  if (last?.checkout_url) {
    // payOS not knowing an old order mustn't stop someone starting a new one.
    const now = await refresh(svc, keys, last as Row).catch((err) => {
      console.warn('[payments] could not check the open payment', err);
      return last as Row;
    });
    if (now.status === 'paid') return jsonResponse(200, toPayment(now));
    const fresh = new Date(now.expires_at).getTime() - Date.now() > REUSE_MARGIN_MS;
    if (now.status === 'pending' && fresh && now.amount === AMOUNT && now.pro_days === DAYS) {
      return jsonResponse(200, toPayment(now));
    }
  }

  const expiresAt = new Date(Date.now() + OPEN_MINUTES * 60_000);
  const { data: made, error: makeError } = await svc.from('pro_payments')
    .insert({ user_id: userId, amount: AMOUNT, pro_days: DAYS, expires_at: expiresAt.toISOString() })
    .select('*').single();
  if (makeError) throw new Error(makeError.message);
  const row = made as Row;

  const back = `${Deno.env.get('SUPABASE_URL')}/functions/v1/payments/return`;
  try {
    const link = await createLink(keys, {
      orderCode: row.order_code, amount: AMOUNT, description: DESCRIPTION, returnUrl: back, cancelUrl: back,
    }, expiresAt);
    const { data, error } = await svc.from('pro_payments')
      .update({ qr_code: link.qrCode, checkout_url: link.checkoutUrl })
      .eq('order_code', row.order_code).select('*').single();
    if (error) throw new Error(error.message);
    return jsonResponse(200, toPayment(data as Row));
  } catch (err) {
    await svc.from('pro_payments').update({ status: 'closed' }).eq('order_code', row.order_code).eq('status', 'pending');
    throw err;
  }
}

async function webhook(req: Request, svc: SupabaseClient, keys: PayosKeys): Promise<Response> {
  const body = await req.json().catch(() => null) as { data?: Record<string, unknown>; signature?: unknown } | null;
  const data = body?.data;
  if (!data || typeof data !== 'object' || !(await isSigned(data, body.signature, keys.checksumKey))) {
    return jsonResponse(401, { error: 'Bad signature.' });
  }
  const order = orderFrom(data.orderCode);
  const amount = Number(data.amount);
  if (order && data.code === '00' && Number.isSafeInteger(amount)) {
    // This is one transfer's amount. Someone who paid in two parts comes up
    // short on each, so then it's the total payOS holds that counts.
    if (await settle(svc, order, amount) === 'short') {
      await settle(svc, order, (await lookUp(keys, order)).amountPaid);
    }
  }
  // An order we don't know is payOS trying the address out; it wants a 200 too.
  return jsonResponse(200, { ok: true });
}

/** Exported for supabase/functions/_local/serve.ts — see progress/index.ts. */
export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const url = new URL(req.url);
  const parts = url.pathname.split('/').filter(Boolean);
  const route = `${req.method} /${parts.slice(parts.lastIndexOf('payments') + 1).join('/')}`;

  // payOS adds ?code=… to the address it returns to, which the app's sign-in
  // would take for its own. Only the order number goes on from here.
  if (route === 'GET /return') {
    const order = orderFrom(url.searchParams.get('orderCode'));
    return new Response(null, { status: 302, headers: { location: `${APP_URL}/pro${order ? `?order=${order}` : ''}` } });
  }

  const keys = payosKeys();
  const svc = serviceClient();
  if (route === 'GET /offer') {
    return jsonResponse(200, { available: Boolean(switchedOn() && keys && svc), amount: AMOUNT, days: DAYS });
  }
  if (!['POST /webhook', 'POST /', 'GET /status', 'POST /checks'].includes(route)) {
    return jsonResponse(404, { error: 'Not found' });
  }
  if (!keys || !svc || (route === 'POST /' && !switchedOn())) return jsonResponse(503, { error: 'Payments aren’t available right now.' });

  try {
    if (route === 'POST /webhook') return await webhook(req, svc, keys);

    const auth = await requireUser(req);
    if (!auth) return jsonResponse(401, { error: 'Please sign in to use this feature.' });
    if (route === 'POST /') return await start(svc, keys, auth.user.id);

    const order = orderFrom(route === 'GET /status'
      ? url.searchParams.get('order')
      : (await req.json().catch(() => null) as { order?: unknown } | null)?.order);
    if (!order) return jsonResponse(400, { error: 'Which payment?' });
    const row = await rowFor(svc, order, auth.user.id);
    if (!row) return jsonResponse(404, { error: 'No such payment.' });
    return jsonResponse(200, toPayment(route === 'POST /checks' ? await refresh(svc, keys, row) : row));
  } catch (err) {
    console.error('[payments]', err);
    return jsonResponse(500, { error: 'Something went wrong.' });
  }
}

if (import.meta.main) Deno.serve(handler);
