import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage } from 'react-intl';
import { useAuth } from '../hooks/useAuth';
import { useIsPro } from '../hooks/useProStatus';
import { daysLeft } from '../lib/proDays';
import { VOUCHER_PARAM } from '../lib/vouchersApi';
import { ConversationSample, FeatureSample } from './pro/ProSamples';
import { ProPurchase } from './pro/ProPurchase';
import { VoucherForm } from './VoucherForm';

// What Pro unlocks is kept in sync with the actual gates: EnglishPractice/
// PracticeButton (AI conversation), HistoryPage (Story Gaps, Speaking dialogues,
// Mind Map), CollectionForm (AI word lists), ImproveWritingPage and
// IeltsWritingPage, and Leaderboard (creating a team). FlashCard's word doodles are
// Pro too, but too small a thing to sell it on. These are what stays open to everyone.
const FREE = ['freeCards', 'freeHistory', 'freePlanDaily', 'freeTeam'];
/** In the order they're shown. `key` is the `pro.<key>` label; `to` is where someone with Pro finds it. */
const PRO_FEATURES = [
  { key: 'rowImproveWriting', to: '/writing/improve' },
  { key: 'rowWordLists', to: '/collections' },
  { key: 'rowStoryGaps', to: '/review' },
  { key: 'rowDialogues', to: '/review' },
  { key: 'rowMindMap', to: '/history' },
  { key: 'rowCreateTeam', to: '/dashboard' },
];
const QUESTIONS = ['qEnds', 'qCodes'];

/** Which plan you're on, in a few words. Empty until it's known, but keeps its place. */
function PlanPill() {
  const { user, loading: authLoading } = useAuth();
  const { isPro, isTrial, proExpiresAt, known } = useIsPro();
  if (authLoading || (user && !known)) return <span className="h-8" />;
  const pro = isPro && !isTrial;
  return (
    <span className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-sm font-extrabold ${
      isPro ? 'bg-accent-green/15 text-accent-green' : 'bg-bg-tertiary border border-border text-text-secondary'
    }`}>
      {isPro && <Icon icon="lucide:crown" />}
      {!user ? <FormattedMessage id="pro.pillGuest" />
        : pro && proExpiresAt ? <FormattedMessage id="pro.youHaveProUntil" values={{ date: new Date(proExpiresAt) }} />
        : pro ? <FormattedMessage id="pro.pillLife" />
        : isTrial && proExpiresAt ? <FormattedMessage id="pro.inviteTrialTitle" values={{ count: daysLeft(proExpiresAt) }} />
        : <FormattedMessage id="pro.freePlan" />}
    </span>
  );
}

/**
 * /pro — what Pro does, shown rather than listed, and the two ways
 * to get it: paying, or a voucher code. For someone who already has it, the same tiles open the features.
 */
export function ProComparisonPage() {
  const { user, loading: authLoading, signInWithGoogle } = useAuth();
  const { isPro, isTrial } = useIsPro();
  const [params] = useSearchParams();
  const hasPro = isPro && !isTrial;
  // With a code in hand its own button signs them in; two would compete.
  const offerSignIn = !authLoading && !user && !params.has(VOUCHER_PARAM);

  return (
    <div className="max-w-5xl mx-auto px-4 pt-8 pb-14 flex flex-col gap-14">
      <section className="grid gap-8 lg:grid-cols-2 lg:gap-12 lg:items-center">
        <div className="flex flex-col gap-5 min-w-0">
          <div className="flex flex-col items-start gap-4">
            <PlanPill />
            <h1 className="font-title font-black text-3xl sm:text-4xl leading-tight text-balance text-text-primary">
              <FormattedMessage id={hasPro ? 'pro.heroHave' : 'pro.hero'} />
            </h1>
            <p className="text-base text-text-secondary max-w-prose">
              <FormattedMessage id={hasPro ? 'pro.heroHaveBody' : 'pro.heroBody'} />
            </p>
            {offerSignIn && (
              <button onClick={() => void signInWithGoogle()} className="btn-3d px-5 py-3 text-base bg-accent-green text-bg-card">
                <FormattedMessage id="pro.startTrial" />
              </button>
            )}
            {isPro && (
              <Link to="/speaking/conversation" className="btn-3d px-5 py-3 text-base bg-accent-green text-bg-card">
                <FormattedMessage id="pro.startTalking" />
              </Link>
            )}
          </div>
          <ProPurchase />
          <VoucherForm />
        </div>
        <ConversationSample />
      </section>

      <section className="flex flex-col gap-5">
        <h2 className="font-title font-black text-2xl text-text-primary">
          <FormattedMessage id={hasPro ? 'pro.moreHave' : 'pro.more'} />
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PRO_FEATURES.map((f) => (
            <article key={f.key} className="rounded-2xl border border-border bg-bg-card overflow-hidden flex flex-col">
              <FeatureSample feature={f.key} />
              <div className="p-4 flex-1 flex flex-col gap-1">
                <h3 className="text-base font-extrabold text-text-primary"><FormattedMessage id={`pro.${f.key}`} /></h3>
                <p className="text-sm text-text-secondary"><FormattedMessage id={`pro.${f.key}Detail`} /></p>
                {isPro && (
                  <Link to={f.to} className="mt-auto pt-2 self-start text-sm font-extrabold text-accent-cyan hover:underline">
                    <FormattedMessage id="pro.open" />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-10 lg:grid-cols-2 lg:gap-12">
        <div>
          <h2 className="font-title font-black text-2xl text-text-primary mb-4"><FormattedMessage id="pro.freeTitle" /></h2>
          <ul className="flex flex-col gap-3">
            {FREE.map((key) => (
              <li key={key} className="flex items-start gap-3 text-base text-text-secondary">
                <Icon icon="lucide:check" className="mt-1 shrink-0 text-accent-green" />
                <FormattedMessage id={`pro.${key}`} />
              </li>
            ))}
          </ul>
        </div>
        <dl className="flex flex-col gap-5">
          {QUESTIONS.map((key) => (
            <div key={key}>
              <dt className="text-base font-extrabold text-text-primary"><FormattedMessage id={`pro.${key}`} /></dt>
              <dd className="mt-1 text-base text-text-secondary"><FormattedMessage id={`pro.${key}Answer`} /></dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
