import toast from 'react-hot-toast';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAuth } from '../hooks/useAuth';
import { useIsPro } from '../hooks/useProStatus';
import { useVoucher } from '../hooks/useVoucher';

/**
 * Where a voucher code becomes Pro, in the app (the world has its own,
 * worldgames/WorldVoucher). How a code behaves is in hooks/useVoucher.
 *
 * `embedded` drops the frame and heading, for sitting inside another card.
 */
export function VoucherForm({ embedded = false }: { embedded?: boolean }) {
  const intl = useIntl();
  const { loading: authLoading } = useAuth();
  const { isPro, proExpiresAt, loading } = useIsPro();
  const { code, setCode, error, saving, signedIn, submit } = useVoucher((days) => {
    toast.success(intl.formatMessage({ id: 'pro.voucherDone' }, { count: days }));
  });

  // Pro for life: a code has nothing to add.
  if (authLoading || loading || (isPro && !proExpiresAt)) return null;

  return (
    <form onSubmit={(e) => { e.preventDefault(); void submit(); }} className={`flex flex-col gap-3 ${embedded ? '' : 'rounded-xl border border-border bg-bg-card p-4'}`}>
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
          onChange={(e) => setCode(e.target.value)}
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
          <FormattedMessage id={signedIn ? 'pro.voucherRedeem' : 'pro.voucherSignIn'} />
        </button>
      </div>
      {error && <p id="voucher-error" role="alert" className="text-xs text-accent-red">{error}</p>}
    </form>
  );
}
