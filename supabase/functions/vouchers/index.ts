// The `vouchers` resource — turning a code into Pro time.
//
//   POST /vouchers/redemptions { code } → { days, proExpiresAt }
//
//   400 not a code that works   409 you've used it, or already have Pro for life
//   410 expired or fully claimed   429 too many tries
//
// Making and listing codes is deliberately not here: that's the owner's job,
// done from a terminal with the service-role key (scripts/vouchers.mjs), so
// there is no admin route to break into.
//
// Every rule — the limits, once each, ten tries an hour — is enforced inside
// redeem_voucher() in one transaction (see the vouchers migration). Checking
// here first would only add a gap for two requests to slip through.
//
// Deploy: `npm run deploy:vouchers`

import { corsHeaders, jsonResponse, requireUser, serviceClient } from '../_shared/ai.ts';

/** Longest input looked at; a real code is at most 32 characters, plus dashes. */
const MAX_INPUT = 64;

/** What each refusal looks like from outside. */
const REFUSALS: Record<string, [status: number, error: string]> = {
  invalid: [400, 'That code isn’t valid.'],
  already: [409, 'You’ve already used this code.'],
  lifetime: [409, 'You already have Pro for life.'],
  expired: [410, 'This code has expired or been fully claimed.'],
  used_up: [410, 'This code has expired or been fully claimed.'],
  rate_limited: [429, 'Too many tries. Please wait an hour and try again.'],
};

function refuse(reason: string): Response {
  const [status, error] = REFUSALS[reason];
  return jsonResponse(status, { error });
}

/** Upper-case, without the spaces and dashes people add. Null if it can't be a code. */
function normaliseCode(input: unknown): string | null {
  if (typeof input !== 'string' || input.length > MAX_INPUT) return null;
  const code = input.toUpperCase().replace(/[\s-]+/g, '');
  return /^[A-Z0-9]{8,32}$/.test(code) ? code : null;
}

/** Exported for supabase/functions/_local/serve.ts — see progress/index.ts. */
export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const parts = new URL(req.url).pathname.split('/').filter(Boolean);
  const sub = parts.slice(parts.lastIndexOf('vouchers') + 1).join('/');
  if (sub !== 'redemptions' || req.method !== 'POST') return jsonResponse(404, { error: 'Not found' });

  const auth = await requireUser(req);
  if (!auth) return jsonResponse(401, { error: 'Please sign in to use this feature.' });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON body.' });
  }
  const code = normaliseCode((body as { code?: unknown } | null)?.code);
  if (!code) return refuse('invalid');

  try {
    const svc = serviceClient();
    if (!svc) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set');
    const { data, error } = await svc.rpc('redeem_voucher', { p_user_id: auth.user.id, p_code: code });
    if (error) throw new Error(error.message);

    if (data?.status === 'ok') {
      return jsonResponse(200, { days: data.days, proExpiresAt: data.pro_expires_at });
    }
    if (!REFUSALS[data?.status]) throw new Error(`Unexpected status ${data?.status}`);
    return refuse(data.status);
  } catch (err) {
    console.error('[vouchers]', err);
    return jsonResponse(500, { error: 'Something went wrong.' });
  }
}

if (import.meta.main) Deno.serve(handler);
