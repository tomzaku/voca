import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { ApiError } from '../lib/api';
import { redeemVoucher, VOUCHER_PARAM } from '../lib/vouchersApi';
import { useAuth } from './useAuth';
import { setProStatus } from './useProStatus';

/** The refusals worth saying in the reader's language; anything else shows the server's own words. */
const ERROR_IDS: Record<number, string> = {
  400: 'pro.voucherInvalid',
  409: 'pro.voucherUsed',
  410: 'pro.voucherGone',
  429: 'pro.voucherTooMany',
};

/**
 * Entering a voucher code, for the app's form (VoucherForm) and the world's
 * (worldgames/WorldVoucher) — they differ only in how they look. A shared link
 * (?voucher=…) fills the code in but never redeems on sight: codes are one per
 * person, so spending one is the reader's call. Signed out, the code stays in
 * the URL through the Google round trip and is still there on the way back.
 */
export function useVoucher(onRedeemed: (days: number) => void) {
  const intl = useIntl();
  const { user, signInWithGoogle } = useAuth();
  const [params, setParams] = useSearchParams();
  const [code, setCodeState] = useState(() => params.get(VOUCHER_PARAM)?.slice(0, 64) ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // From the live address: the page may have rewritten it since this render.
  const setInUrl = (value: string | null) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(VOUCHER_PARAM, value);
    else if (next.has(VOUCHER_PARAM)) next.delete(VOUCHER_PARAM);
    else return;
    setParams(next, { replace: true });
  };

  const submit = async () => {
    const entered = code.trim();
    if (!entered || saving) return;
    if (!user) {
      setInUrl(entered);
      await signInWithGoogle();
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const got = await redeemVoucher(entered);
      setProStatus(user.id, { isPro: true, proExpiresAt: got.proExpiresAt, isTrial: false });
      setCodeState('');
      setInUrl(null);
      onRedeemed(got.days);
    } catch (err) {
      const id = err instanceof ApiError ? ERROR_IDS[err.status] : undefined;
      setError(id ? intl.formatMessage({ id }) : (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return {
    code,
    setCode: (value: string) => { setCodeState(value); setError(null); },
    error,
    saving,
    signedIn: Boolean(user),
    submit,
    /** Forget the link's code, so it isn't offered again. */
    dropFromUrl: () => setInUrl(null),
  };
}
