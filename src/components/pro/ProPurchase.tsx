import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { setProStatus, useIsPro } from '../../hooks/useProStatus';
import { checkPayment, fetchOffer, fetchPayment, ORDER_PARAM, startPayment, type Offer, type Payment } from '../../lib/paymentsApi';
import { QrCode } from '../hunt/QrCode';

const POLL_MS = 3000;
/** Every so many polls, ask the payment company itself: its message to us may have gone missing. */
const CHECK_EVERY = 7;

/**
 * Buying 30 days of Pro. Starting a payment shows a QR code here, and the page
 * watches until the money arrives; Pro is switched on by the server, whether or
 * not this is still open. Shows nothing until the server says payments work.
 */
export function ProPurchase() {
  const intl = useIntl();
  const { user, loading: authLoading } = useAuth();
  const { isPro, proExpiresAt, loading } = useIsPro();
  const [params, setParams] = useSearchParams();
  const [offer, setOffer] = useState<Offer | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userId = user?.id;

  useEffect(() => {
    let alive = true;
    void fetchOffer().then((o) => { if (alive) setOffer(o); });
    return () => { alive = false; };
  }, []);

  const take = useCallback((next: Payment | null) => {
    if (!next || !userId) return;
    if (next.status !== 'paid') { setPayment(next); return; }
    setPayment(null);
    if (next.proExpiresAt) setProStatus(userId, { isPro: true, proExpiresAt: next.proExpiresAt, isTrial: false });
    // One id, so two answers arriving together say it once.
    toast.success(intl.formatMessage({ id: 'pro.payDone' }, { count: next.days }), { id: `paid-${next.order}` });
  }, [userId, intl]);

  // Back from the payment page: see how that one went, then tidy the address.
  const returned = Number(params.get(ORDER_PARAM)) || null;
  useEffect(() => {
    if (!returned || !userId) return;
    void checkPayment(returned).then(take);
    const next = new URLSearchParams(window.location.search);
    next.delete(ORDER_PARAM);
    setParams(next, { replace: true });
  }, [returned, userId, take, setParams]);

  const waitingFor = payment?.status === 'pending' ? payment.order : null;
  useEffect(() => {
    if (!waitingFor) return;
    let alive = true;
    let timer = 0;
    let polls = 0;
    const look = async (ask: boolean) => {
      window.clearTimeout(timer);
      const next = await (ask ? checkPayment(waitingFor) : fetchPayment(waitingFor));
      if (!alive) return;
      take(next);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void look(++polls % CHECK_EVERY === 0), POLL_MS);
    };
    // Coming back from the bank app is the likeliest moment for it to be done.
    const onShow = () => { if (document.visibilityState === 'visible') void look(true); };
    document.addEventListener('visibilitychange', onShow);
    timer = window.setTimeout(() => void look(false), POLL_MS);
    return () => {
      alive = false;
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onShow);
    };
  }, [waitingFor, take]);

  // Pro for life: nothing to buy.
  if (!offer?.available || authLoading || loading || (isPro && !proExpiresAt)) return null;

  const start = async () => {
    if (starting) return;
    setStarting(true);
    setError(null);
    try {
      take(await startPayment());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setStarting(false);
    }
  };

  const price = (amount: number) => intl.formatNumber(amount, { style: 'currency', currency: 'VND', currencyDisplay: 'narrowSymbol' });

  return (
    <section className="rounded-xl border border-border bg-bg-card p-4 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div>
          <h2 className="text-text-primary">
            <span className="text-2xl font-black tabular-nums">{price(offer.amount)}</span>{' '}
            <span className="text-sm font-bold text-text-secondary"><FormattedMessage id="pro.payFor" values={{ count: offer.days }} /></span>
          </h2>
          <p className="text-xs text-text-muted mt-0.5">
            <FormattedMessage id={user ? 'pro.payHint' : 'pro.payHintGuest'} />
          </p>
        </div>
        {user && !waitingFor && (
          <button onClick={() => void start()} disabled={starting} className="btn-3d w-full sm:w-auto px-5 py-2.5 text-sm bg-accent-green text-bg-primary font-bold disabled:opacity-60 flex items-center justify-center gap-2">
            {starting && <Icon icon="lucide:loader-2" className="animate-spin" />}
            <FormattedMessage id={isPro ? 'pro.payExtend' : 'pro.payStart'} />
          </button>
        )}
      </div>

      {payment && waitingFor && (
        <div className="flex flex-col sm:flex-row items-center gap-4 border-t border-border pt-4">
          <QrCode text={payment.qrCode} alt={intl.formatMessage({ id: 'pro.payQrAlt' })} size={176} className="shrink-0" />
          <div className="flex flex-col items-center sm:items-start gap-3 text-center sm:text-left text-sm text-text-secondary">
            <p><FormattedMessage id="pro.payScan" values={{ amount: price(payment.amount) }} /></p>
            <a href={payment.checkoutUrl} className="font-extrabold text-accent-cyan hover:underline">
              <FormattedMessage id="pro.payOpenPage" />
            </a>
            <p role="status" className="flex items-center gap-2 text-text-muted">
              <Icon icon="lucide:loader-2" className="shrink-0 animate-spin" />
              <FormattedMessage id="pro.payWaiting" values={{ time: new Date(payment.expiresAt) }} />
            </p>
          </div>
        </div>
      )}
      {payment?.status === 'closed' && <p role="status" className="text-sm text-text-secondary"><FormattedMessage id="pro.payClosed" /></p>}
      {error && <p role="alert" className="text-sm text-accent-red">{error}</p>}
    </section>
  );
}
