// Client for the `vouchers` resource — turning a code into Pro time.
//
//   POST /vouchers/redemptions { code } → { days, proExpiresAt }
//
// Throws: there's no local fallback for redeeming, and the reason it failed is
// exactly what the person needs to hear.

import { request } from './api';

export interface Redemption {
  /** Days of Pro this code added. */
  days: number;
  /** ISO datetime Pro now runs until, earlier time included. */
  proExpiresAt: string;
}

/** The query parameter a shared link carries. Not `code`: that one is the sign-in callback's (useAuth). */
export const VOUCHER_PARAM = 'voucher';

export async function redeemVoucher(code: string): Promise<Redemption> {
  return await request.post<Redemption>('/vouchers/redemptions', { code });
}
