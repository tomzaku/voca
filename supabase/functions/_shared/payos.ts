// payOS, the payment gateway behind the `payments` function: signing, checking
// signatures, and the two calls we make. Docs: https://payos.vn/docs/api/

const API = 'https://api-merchant.payos.vn/v2/payment-requests';

export interface PayosKeys {
  clientId: string;
  apiKey: string;
  checksumKey: string;
}

/** Null until all three secrets are set, which is what keeps paying switched off. */
export function payosKeys(): PayosKeys | null {
  const clientId = Deno.env.get('PAYOS_CLIENT_ID');
  const apiKey = Deno.env.get('PAYOS_API_KEY');
  const checksumKey = Deno.env.get('PAYOS_CHECKSUM_KEY');
  return clientId && apiKey && checksumKey ? { clientId, apiKey, checksumKey } : null;
}

/** `a=1&b=2`, keys sorted, nothing URL-encoded, and nulls as empty: the string payOS signs. */
export function signedText(data: Record<string, unknown>): string {
  return Object.keys(data).sort().map((key) => {
    const v = data[key];
    const text = v === null || v === undefined || v === 'null' || v === 'undefined' ? ''
      : typeof v === 'object' ? JSON.stringify(v)
      : String(v);
    return `${key}=${text}`;
  }).join('&');
}

const hmacKey = (secret: string) => crypto.subtle.importKey(
  'raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'],
);

export async function sign(data: Record<string, unknown>, secret: string): Promise<string> {
  const mac = await crypto.subtle.sign('HMAC', await hmacKey(secret), new TextEncoder().encode(signedText(data)));
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Whether `signature` is payOS's for this data. `verify` compares in constant time. */
export async function isSigned(data: Record<string, unknown>, signature: unknown, secret: string): Promise<boolean> {
  if (typeof signature !== 'string' || !/^[0-9a-f]{64}$/i.test(signature)) return false;
  const bytes = Uint8Array.from(signature.match(/../g)!, (h) => parseInt(h, 16));
  return await crypto.subtle.verify('HMAC', await hmacKey(secret), bytes, new TextEncoder().encode(signedText(data)));
}

async function call<T>(keys: PayosKeys, path: string, body?: unknown): Promise<T> {
  const res = await fetch(API + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'x-client-id': keys.clientId, 'x-api-key': keys.apiKey, 'content-type': 'application/json', 'user-agent': '' },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(10_000),
  });
  const reply = await res.json().catch(() => null) as { code?: string; desc?: string; data?: T } | null;
  if (!res.ok || reply?.code !== '00' || !reply.data) {
    throw new Error(`payOS answered ${res.status} ${reply?.code ?? ''} ${reply?.desc ?? ''}`);
  }
  return reply.data;
}

export async function createLink(
  keys: PayosKeys,
  order: { orderCode: number; amount: number; description: string; returnUrl: string; cancelUrl: string },
  expiresAt: Date,
): Promise<{ qrCode: string; checkoutUrl: string }> {
  return await call(keys, '', {
    ...order,
    expiredAt: Math.floor(expiresAt.getTime() / 1000),
    signature: await sign(order, keys.checksumKey),
  });
}

/** What payOS has for an order: how much arrived, and whether it can still be paid. */
export async function lookUp(keys: PayosKeys, orderCode: number): Promise<{ status: string; amountPaid: number }> {
  return await call(keys, `/${orderCode}`);
}
