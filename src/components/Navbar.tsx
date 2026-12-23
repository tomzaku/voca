import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useHotkey } from '../hooks/useHotkey';
import { useAuth } from '../hooks/useAuth';
import { useIsPro } from '../hooks/useProStatus';
import { useRailState } from '../hooks/useRailState';
import { isApple } from '../lib/device';
import { SearchModal } from './SearchModal';
import { useWordSearch } from '../hooks/useWordSearch';
import { QuickPrefs } from './QuickPrefs';
import { FestiveGarland } from './FestiveGarland';
import { accountName, MAX_ACCOUNT_NAME } from '../lib/accountName';
import { useDailyGoal, useWordsToday } from '../hooks/useDailyGoal';
import { GoalRing } from './GoalRing';
import { PlanMenu } from './course/PlanMenu';

// Desktop's Rail is always on screen, so this bar is just search + account
// there, offset to clear its fixed-left column. Mobile hides Rail entirely
// for full-width content, so this bar also carries the trigger that opens it.
export function Navbar() {
  const intl = useIntl();
  const { user } = useAuth();
  const { isPro, isTrial, loading: proLoading } = useIsPro();
  const setRailExpanded = useRailState((s) => s.setExpanded);
  // <main> in App.tsx shifts right by the Rail's actual width (pl-16 or
  // pl-60) as it toggles; this header sits outside <main> so it has to
  // mirror that by hand or its content drifts out of alignment with the
  // page body below it once the max-w-page cap centers each independently.
  const railExpanded = useRailState((s) => s.expanded);
  // The ring around the flame: today's reviews against the daily goal. A
  // visitor sees it too once they've started, since the goal is theirs before
  // any account is.
  const goal = useDailyGoal((s) => s.goal);
  const goalChosen = useDailyGoal((s) => s.chosen);
  const wordsToday = useWordsToday();
  const showGoal = !!user || goalChosen || wordsToday > 0;
  const goalLabel = intl.formatMessage({ id: 'navbar.goalProgress' }, { done: wordsToday, goal });

  const [searchOpen, setSearchOpen] = useState(false);
  // Inside the world, search is a building (the library) — open that instead
  // of the app's modal, which would take the learner out of the game.
  const inWorld = useLocation().pathname === '/world';
  const requestWorldSearch = useWordSearch((s) => s.requestOpen);
  const openSearch = () => (inWorld ? requestWorldSearch() : setSearchOpen(true));
  // ⌘K / Ctrl+K from anywhere, and "/" when not already typing — except in
  // the world, where "/" opens the chat (as in most games).
  useHotkey('mod+k', openSearch);
  useHotkey('/', () => { if (!inWorld) openSearch(); });

  const avatarUrl = user?.user_metadata?.avatar_url as string | undefined;
  const name = accountName(user, MAX_ACCOUNT_NAME);
  const initial = name[0]?.toUpperCase() ?? '?';

  return (
    <>
      <header className="sticky top-0 z-10 bg-bg-secondary/85 backdrop-blur border-b-[3px] border-border/50 pt-[env(safe-area-inset-top)]">
        {/* Same two-layer offset <main> uses below: an outer gutter matching
            the Rail's current width, then the page's own max-w-page/px on top
            of that — so this row lines up with the body exactly rather than
            approximating it with one combined padding value. */}
        <div className={`transition-[padding] duration-200 ${railExpanded ? 'sm:pl-60' : 'sm:pl-16'}`}>
          <div className="max-w-page mx-auto px-3 sm:px-4 h-16 flex items-center gap-2">
            {/* Mobile-only drawer trigger — desktop's Rail is always visible so it
                doesn't need one. Either icon opens the same overlay. */}
            <div className="flex items-center gap-1.5 sm:hidden">
              <button
                onClick={() => setRailExpanded(true)}
                className="btn-3d w-9 h-9 rounded-full bg-bg-card text-text-secondary flex items-center justify-center"
                title={intl.formatMessage({ id: 'navbar.openMenu' })}
              >
                <Icon icon="lucide:menu" className="text-lg" />
              </button>
              <button onClick={() => setRailExpanded(true)} className="w-9 h-9 shrink-0" title={intl.formatMessage({ id: 'navbar.openMenu' })}>
                <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="voca" className="w-full h-full rounded-xl" />
              </button>
            </div>

            <div className="flex-1" />

            <QuickPrefs />

            <button
              onClick={openSearch}
              aria-label={intl.formatMessage({ id: 'navbar.search' })}
              className="btn-3d flex items-center justify-center gap-1.5 w-9 min-[430px]:w-auto min-[430px]:pl-3 min-[430px]:pr-3.5 h-9 rounded-full bg-bg-card text-text-secondary hover:text-text-primary shrink-0"
              title={intl.formatMessage({ id: 'navbar.searchTitle' }, { shortcut: isApple() ? '⌘K' : 'Ctrl+K' })}
            >
              <Icon icon="lucide:search" className="text-base" />
              <span className="hidden min-[430px]:inline text-sm font-bold"><FormattedMessage id="navbar.search" /></span>
            </button>

            {/* Which plan you're on, and the way to Pro: /pro is where a voucher
                code goes. A phone fits only the crown and "Free", the narrowest
                just the crown. */}
            {user && !proLoading && (!isPro || isTrial) && (
              <Link
                to="/pro"
                aria-label={intl.formatMessage({ id: isTrial ? 'navbar.planTrial' : 'navbar.planFree' })}
                title={intl.formatMessage({ id: isTrial ? 'navbar.planTrial' : 'navbar.planFree' })}
                className="btn-3d flex max-[339px]:hidden items-center justify-center gap-1 sm:gap-1.5 min-w-9 px-2 sm:px-3 h-9 rounded-full bg-accent-green/15 text-accent-green shrink-0"
              >
                <Icon icon="lucide:crown" className="text-base" />
                {!isTrial && (
                  <span className="hidden min-[380px]:inline sm:hidden text-xs font-extrabold"><FormattedMessage id="pro.free" /></span>
                )}
                <span className="hidden sm:inline text-sm font-extrabold whitespace-nowrap">
                  <FormattedMessage id={isTrial ? 'navbar.planTrial' : 'navbar.planFree'} />
                </span>
              </Link>
            )}

            {/* Signed in, the account pill is also today's plan (sessions
                ring + streak) and opens it; the panel's foot links to the
                profile. A visitor gets a sign-in button with the goal ring. */}
            {user ? (
              <PlanMenu
                name={name}
                avatar={
                  <span className="relative w-7 h-7 rounded-full overflow-hidden shrink-0">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="w-full h-full bg-accent-purple/20 flex items-center justify-center text-xs font-extrabold text-accent-purple">
                        {initial}
                      </span>
                    )}
                    {/* Clipped by the avatar's own rounded-full + overflow-hidden,
                        so this reads as a ribbon along the bottom of the circle. */}
                    {isPro && (
                      <span className="absolute inset-x-0 bottom-0 h-2 bg-accent-green flex items-center justify-center text-[5px] leading-none font-extrabold text-bg-primary tracking-wide">
                        PRO
                      </span>
                    )}
                  </span>
                }
              />
            ) : (
              <Link
                to="/login"
                aria-label={`${intl.formatMessage({ id: 'navbar.signIn' })}${showGoal ? ` · ${goalLabel}` : ''}`}
                title={`${intl.formatMessage({ id: 'navbar.signIn' })}${showGoal ? ` · ${goalLabel}` : ''}`}
                className="btn-3d flex items-center gap-1.5 pl-1 pr-2.5 h-9 rounded-full transition-colors shrink-0 bg-accent-green/15"
              >
                {showGoal && <GoalRing done={wordsToday} goal={goal} active={wordsToday > 0} />}
                <span className="text-sm font-extrabold text-accent-green"><FormattedMessage id="navbar.signIn" /></span>
              </Link>
            )}
          </div>
        </div>
        <FestiveGarland />
      </header>
      {/* Rendered as a sibling of <header>, not inside it — <header> has
          backdrop-blur, and a backdrop-filter/filter/transform ancestor
          becomes the containing block for `position: fixed` descendants.
          Nested inside, this modal's "fixed inset-0" would size itself to
          the header's own box instead of the viewport. */}
      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </>
  );
}
