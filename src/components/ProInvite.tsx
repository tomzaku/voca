import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAuth } from '../hooks/useAuth';
import { useIsPro } from '../hooks/useProStatus';
import { daysLeft } from '../lib/proDays';
import { VOUCHER_PARAM } from '../lib/vouchersApi';
import { VoucherForm } from './VoucherForm';

const DISMISSED_KEY = 'voca-pro-invite-dismissed';
/** Waved off, it stays away this long. */
const QUIET_MS = 14 * 24 * 60 * 60 * 1000;

function recentlyDismissed(): boolean {
  try { return Date.now() - Number(localStorage.getItem(DISMISSED_KEY)) < QUIET_MS; } catch { return false; }
}

/** The Pro features worth naming here; /pro has the full list. Labels are `pro.<key>`. */
const FEATURES: { key: string; icon: string }[] = [
  { key: 'rowConversation', icon: 'lucide:mic' },
  { key: 'rowStoryGaps', icon: 'lucide:book-open' },
  { key: 'rowDialogues', icon: 'lucide:message-circle' },
  { key: 'rowMindMap', icon: 'lucide:network' },
  { key: 'rowWordLists', icon: 'lucide:list-plus' },
  { key: 'rowImproveWriting', icon: 'lucide:wand-2' },
];

/**
 * Pro on the home page: what it does, and the box a voucher code goes in, so
 * a newcomer learns about both without finding /pro first. For visitors, the
 * free plan and the signup trial; never for someone who already has Pro.
 *
 * `fromLink`: they opened a voucher link (/?voucher=…), so it shows even if
 * it was waved off before, and to people with Pro, who can add more time.
 */
export function ProInvite({ fromLink = false }: { fromLink?: boolean }) {
  const intl = useIntl();
  const { user, loading: authLoading } = useAuth();
  const { isPro, isTrial, proExpiresAt, loading, known } = useIsPro();
  const [hidden, setHidden] = useState(recentlyDismissed);
  const [, setParams] = useSearchParams();

  // Signed in but no answer about their plan: they may well have Pro.
  if (authLoading || loading || (user && !known)) return null;
  if (fromLink ? isPro && !proExpiresAt : hidden || (isPro && !isTrial)) return null;

  const dismiss = () => {
    setHidden(true);
    if (fromLink) {
      const next = new URLSearchParams(window.location.search);
      next.delete(VOUCHER_PARAM);
      setParams(next, { replace: true });
    }
    try { localStorage.setItem(DISMISSED_KEY, String(Date.now())); } catch { /* private mode */ }
  };

  return (
    <section className={`${fromLink ? 'mb-4' : 'mt-6'} rounded-xl border border-border bg-bg-card p-4 flex flex-col gap-4`}>
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 shrink-0 rounded-full bg-accent-green/15 text-accent-green flex items-center justify-center">
          <Icon icon="lucide:crown" className="text-lg" />
        </span>
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-bold text-text-primary">
            {fromLink
              ? <FormattedMessage id="pro.inviteLinkTitle" />
              : !user
              ? <FormattedMessage id="pro.inviteGuestTitle" />
              : isTrial && proExpiresAt
                ? <FormattedMessage id="pro.inviteTrialTitle" values={{ count: daysLeft(proExpiresAt) }} />
                : <FormattedMessage id="pro.inviteTitle" />}
          </h2>
          <p className="text-xs text-text-muted mt-0.5"><FormattedMessage id={fromLink ? 'pro.inviteLinkBody' : 'pro.inviteBody'} /></p>
        </div>
        <button
          onClick={dismiss}
          aria-label={intl.formatMessage({ id: 'common.close' })}
          className="shrink-0 p-1.5 rounded-md text-text-muted hover:bg-bg-hover cursor-pointer"
        >
          <Icon icon="lucide:x" />
        </button>
      </div>

      <ul className="grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2">
        {FEATURES.map((f) => (
          <li key={f.key} className="flex items-center gap-2 text-sm text-text-secondary">
            <Icon icon={f.icon} className="shrink-0 text-base text-accent-green" />
            <FormattedMessage id={`pro.${f.key}`} />
          </li>
        ))}
      </ul>

      <VoucherForm embedded />

      <Link to="/pro" className="self-start text-xs font-bold text-accent-cyan hover:underline">
        <FormattedMessage id="pro.compare" />
      </Link>
    </section>
  );
}
