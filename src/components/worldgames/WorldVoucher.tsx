import { useEffect, useRef, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { useIsPro } from '../../hooks/useProStatus';
import { useVoucher } from '../../hooks/useVoucher';
import { HudClose, PixelButton, PixelIcon } from './pixel';

// A voucher code, used without leaving Huế: opened from the world's menu, and
// by itself for someone who came in on a voucher link (/world?voucher=…). The
// app's own box is VoucherForm; what a code does is in hooks/useVoucher.

export function WorldVoucher({ onClose }: { onClose: () => void }) {
  const intl = useIntl();
  const { loading: authLoading } = useAuth();
  const { isPro, proExpiresAt, loading } = useIsPro();
  /** Days just added: the box gives way to the good news. */
  const [added, setAdded] = useState<number | null>(null);
  const { code, setCode, error, saving, signedIn, submit, dropFromUrl } = useVoucher(setAdded);
  // Pro for life: a code has nothing to add.
  const forLife = isPro && !proExpiresAt && !loading;
  const asking = added === null && !forLife;

  const close = () => { dropFromUrl(); onClose(); };
  const closeRef = useRef(close);
  useEffect(() => { closeRef.current = close; });
  // Esc closes. Captured first, so nothing in the world takes it too.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      closeRef.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  return (
    <div className="px fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="world-voucher-title"
        className="relative px-notch px-frame px-in-up w-[min(100%,400px)] p-4"
        onSubmit={(e) => { e.preventDefault(); if (asking) void submit(); else close(); }}
      >
        <HudClose onClick={close} />
        <div className="flex items-center gap-3 mb-3 pr-9">
          <span className="px-inset px-notch w-12 h-12 shrink-0 flex items-center justify-center text-[var(--px-gold)]">
            <PixelIcon name={added === null ? 'star' : 'check'} size={3} />
          </span>
          <h2 id="world-voucher-title" role={added === null ? undefined : 'status'} className="px-title !text-[18px] leading-tight text-[var(--px-gold)]">
            {added !== null
              ? <FormattedMessage id="pro.voucherDone" values={{ count: added }} />
              : <FormattedMessage id={forLife ? 'pro.pillLife' : isPro ? 'pro.voucherExtend' : 'pro.voucherTitle'} />}
          </h2>
        </div>

        {added !== null && proExpiresAt && (
          <p className="text-[14px] leading-snug mb-3"><FormattedMessage id="pro.youHaveProUntil" values={{ date: new Date(proExpiresAt) }} /></p>
        )}

        {asking ? (
          <>
            <p className="text-[14px] leading-snug mb-3"><FormattedMessage id="pro.voucherHint" /></p>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              // Typing is for the code, not for walking the buddy.
              onKeyDown={(e) => e.stopPropagation()}
              autoFocus
              maxLength={64}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-label={intl.formatMessage({ id: 'pro.voucherPlaceholder' })}
              placeholder={intl.formatMessage({ id: 'pro.voucherPlaceholder' })}
              aria-invalid={error !== null}
              aria-describedby={error ? 'world-voucher-error' : undefined}
              className="px-inset px-notch w-full mb-3 px-3 py-2.5 text-[16px] font-bold uppercase tracking-wider text-[var(--px-text)] placeholder:normal-case placeholder:tracking-normal placeholder:text-[var(--px-muted)] focus:outline-none"
            />
            {error && <p id="world-voucher-error" role="alert" className="mb-3 text-[14px] leading-snug text-[var(--px-bad)]">{error}</p>}
            <PixelButton type="submit" tone="gold" block disabled={saving || authLoading || loading || !code.trim()} aria-busy={saving}>
              <FormattedMessage id={signedIn || authLoading ? 'pro.voucherRedeem' : 'pro.voucherSignIn'} />
            </PixelButton>
          </>
        ) : (
          <PixelButton type="submit" tone="gold" block autoFocus><FormattedMessage id="world.voucherPlay" /></PixelButton>
        )}
      </form>
    </div>
  );
}
