import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAuth } from '../hooks/useAuth';
import { useIsPro } from '../hooks/useProStatus';
import { daysLeft } from '../lib/proDays';

const DISMISSED_KEY = 'voca-pro-invite-dismissed';
/** Waved off, it stays away this long. */
const QUIET_MS = 14 * 24 * 60 * 60 * 1000;

function recentlyDismissed(): boolean {
  try { return Date.now() - Number(localStorage.getItem(DISMISSED_KEY)) < QUIET_MS; } catch { return false; }
}

/**
 * The invitation to Pro on the home page, under the word. For people on the
 * free plan or the signup trial; never for someone who has Pro, and not for a
 * visitor, who gets a trial just by signing in.
 */
export function ProInvite() {
  const intl = useIntl();
  const { user } = useAuth();
  const { isPro, isTrial, proExpiresAt, loading } = useIsPro();
  const [hidden, setHidden] = useState(recentlyDismissed);

  if (!user || loading || hidden || (isPro && !isTrial)) return null;

  const dismiss = () => {
    setHidden(true);
    try { localStorage.setItem(DISMISSED_KEY, String(Date.now())); } catch { /* private mode */ }
  };

  return (
    <div className="mt-6 flex items-center gap-3 rounded-xl border border-border bg-bg-card p-3 sm:p-4">
      <span className="hidden sm:flex w-9 h-9 shrink-0 rounded-full bg-accent-green/15 text-accent-green items-center justify-center">
        <Icon icon="lucide:crown" className="text-lg" />
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-text-primary">
          {isTrial && proExpiresAt
            ? <FormattedMessage id="pro.inviteTrialTitle" values={{ count: daysLeft(proExpiresAt) }} />
            : <FormattedMessage id="pro.inviteTitle" />}
        </p>
        <p className="text-xs text-text-muted mt-0.5"><FormattedMessage id="pro.inviteBody" /></p>
      </div>
      <Link to="/pro" className="btn-3d shrink-0 px-4 py-2 text-sm bg-accent-green text-bg-primary font-bold">
        <FormattedMessage id="pro.get" />
      </Link>
      <button
        onClick={dismiss}
        aria-label={intl.formatMessage({ id: 'common.close' })}
        className="shrink-0 p-1.5 rounded-md text-text-muted hover:bg-bg-hover cursor-pointer"
      >
        <Icon icon="lucide:x" />
      </button>
    </div>
  );
}
