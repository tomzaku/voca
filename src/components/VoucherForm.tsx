import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAuth } from '../hooks/useAuth';
import { setProStatus, useIsPro } from '../hooks/useProStatus';
import { ApiError } from '../lib/api';
import { redeemVoucher, VOUCHER_PARAM } from '../lib/vouchersApi';

/** The refusals worth saying in the reader's language; anything else shows the server's own words. */
const ERROR_IDS: Record<number, string> = {
  400: 'pro.voucherInvalid',
  409: 'pro.voucherUsed',
  410: 'pro.voucherGone',
  429: 'pro.voucherTooMany',
};

/**
 * Where a voucher code becomes Pro. A shared link (/pro?voucher=…) fills the
 * box in but never redeems on sight: codes are one per person, so spending one
 * is the reader's call. Signed out, the code goes along in the URL through the
 * Google round trip, which ends on /pro with it still in the box.
 *
 * `embedded` drops the frame and heading, for sitting inside another card.
 */
export function VoucherForm({ embedded = false }: { embedded?: boolean }) {
  const intl = useIntl();
  const { user, loading: authLoading, signInWithGoogle } = useAuth();
  const { isPro, proExpiresAt, loading } = useIsPro();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [code, setCode] = useState(() => params.get(VOUCHER_PARAM)?.slice(0, 64) ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Pro for life: a code has nothing to add.
  if (authLoading || loading || (isPro && !proExpiresAt)) return null;

  const dropFromUrl = () => {
    if (!params.has(VOUCHER_PARAM)) return;
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete(VOUCHER_PARAM);
      return next;
    }, { replace: true });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const entered = code.trim();
    if (!entered || saving) return;
    if (!user) {
      // Sign-in returns to the current address, and only /pro reads a code from it.
      navigate(`/pro?${new URLSearchParams({ [VOUCHER_PARAM]: entered })}`, { replace: !embedded });
      await signInWithGoogle();
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const got = await redeemVoucher(entered);
      setProStatus(user.id, { isPro: true, proExpiresAt: got.proExpiresAt, isTrial: false });
      setCode('');
      dropFromUrl();
      toast.success(intl.formatMessage({ id: 'pro.voucherDone' }, { count: got.days }));
    } catch (err) {
      const id = err instanceof ApiError ? ERROR_IDS[err.status] : undefined;
      setError(id ? intl.formatMessage({ id }) : (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(e) => void submit(e)} className={`flex flex-col gap-3 ${embedded ? '' : 'rounded-xl border border-border bg-bg-card p-4'}`}>
      {!embedded && <div>
        <h2 className="text-sm font-bold text-text-primary">
          <label htmlFor="voucher-code"><FormattedMessage id={isPro ? 'pro.voucherExtend' : 'pro.voucherTitle'} /></label>
        </h2>
        <p className="text-xs text-text-muted mt-0.5"><FormattedMessage id="pro.voucherHint" /></p>
      </div>}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          id="voucher-code"
          value={code}
          onChange={(e) => { setCode(e.target.value); setError(null); }}
          maxLength={64}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-label={embedded ? intl.formatMessage({ id: 'pro.voucherPlaceholder' }) : undefined}
          placeholder={intl.formatMessage({ id: embedded ? 'pro.voucherAsk' : 'pro.voucherPlaceholder' })}
          aria-invalid={error !== null}
          aria-describedby={error ? 'voucher-error' : undefined}
          className="flex-1 min-w-0 px-3 py-2.5 rounded-lg bg-bg-tertiary border border-border text-base text-text-primary uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal focus:outline-none focus:border-accent-cyan"
        />
        <button
          type="submit"
          disabled={saving || !code.trim()}
          className="btn-3d px-5 py-2.5 text-sm bg-accent-green text-bg-primary font-bold disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {saving && <Icon icon="lucide:loader-2" className="animate-spin" />}
          <FormattedMessage id={user ? 'pro.voucherRedeem' : 'pro.voucherSignIn'} />
        </button>
      </div>
      {error && <p id="voucher-error" role="alert" className="text-xs text-accent-red">{error}</p>}
    </form>
  );
}
