// Client for the `payments` resource — paying for Pro by bank transfer.
//
//   GET  /payments/offer             → Offer
//   POST /payments                   → Payment   start one, or carry on with the open one
//   GET  /payments/status ?order=…   → Payment
//   POST /payments/checks { order }  → Payment   asks the bank's side, so it's slower
//
// The price comes from the server and nowhere else. The two that watch a payment
// are quiet: they're asked again a moment later anyway.

import { request } from './api';

export interface Offer {
  /** False until payments are set up on the server. */
  available: boolean;
  /** In đồng. */
  amount: number;
  days: number;
}

export interface Payment {
  order: number;
  status: 'pending' | 'paid' | 'closed';
  amount: number;
  days: number;
  /** What to draw as a QR code; any Vietnamese bank app reads it. */
  qrCode: string;
  /** The payment company's own page, for paying on the phone you're holding. */
  checkoutUrl: string;
  expiresAt: string;
  /** Once paid: when Pro now runs to. */
  proExpiresAt: string | null;
}

/** The query parameter someone comes back from the payment page with. */
export const ORDER_PARAM = 'order';

export async function fetchOffer(): Promise<Offer | null> {
  return await request.get<Offer>('/payments/offer', { allowAnon: true, quiet: true });
}

export async function startPayment(): Promise<Payment> {
  return await request.post<Payment>('/payments', {}, { timeout: 25_000 });
}

export async function fetchPayment(order: number): Promise<Payment | null> {
  return await request.get<Payment>('/payments/status', { params: { order }, quiet: true });
}

export async function checkPayment(order: number): Promise<Payment | null> {
  return await request.post<Payment>('/payments/checks', { order }, { timeout: 15_000, quiet: true });
}
