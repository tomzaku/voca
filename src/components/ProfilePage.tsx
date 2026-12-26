import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAuth } from '../hooks/useAuth';
import { usePushNotifications } from '../hooks/usePushNotifications';
import { useStreak } from '../hooks/useStreak';
import { useIsPro } from '../hooks/useProStatus';
import {
  ALL_DAYS,
  MAX_REMINDER_TIMES,
  dayName,
  SLOT_MINUTES,
  formatSchedule,
  formatTime,
  fromTimeInputValue,
  nextFreeSlot,
  toTimeInputValue,
} from '../lib/push';
import { ToggleSwitch } from './ToggleSwitch';
import { ProfileMistakes } from './ProfileMistakes';
import { FriendsSection } from './FriendsSection';
import { accountName, MAX_ACCOUNT_NAME } from '../lib/accountName';

export function ProfilePage() {
  const intl = useIntl();
  const { user, signOut, renameAccount } = useAuth();
  const navigate = useNavigate();
  const push = usePushNotifications(user?.id);
  const { isPro, isTrial } = useIsPro();
  const streak = useStreak((s) => s.count);
  const longest = useStreak((s) => s.longest);

  // The name is edited in place; null when not editing.
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const saveName = async () => {
    if (draft === null || saving) return;
    setSaving(true);
    try {
      await renameAccount(draft);
      setDraft(null);
      toast.success(intl.formatMessage({ id: 'profile.nameSaved' }));
    } catch {
      toast.error(intl.formatMessage({ id: 'profile.nameFailed' }));
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const avatarUrl = user?.user_metadata?.avatar_url as string | undefined;
  const name = accountName(user, MAX_ACCOUNT_NAME) || intl.formatMessage({ id: 'profile.defaultName' });
  const email = user?.email || '';
  const initial = name[0]?.toUpperCase() ?? '?';

  if (!user) {
    return (
      <div className="max-w-sm mx-auto px-4 py-20 flex flex-col items-center gap-4 text-center">
        <p className="text-text-muted text-sm"><FormattedMessage id="profile.notSignedIn" /></p>
        <Link
          to="/login"
          className="px-4 py-2 rounded-lg bg-accent-cyan/10 text-accent-cyan text-sm font-medium hover:bg-accent-cyan/20 transition-colors"
        >
          <FormattedMessage id="auth.signIn" />
        </Link>
      </div>
    );
  }

  return (
    // Desktop: who you are across the top, then the links and sign out on the
    // left, friends and reminders on the right. Phone: one column, with sign
    // out last, which is why it comes after both in the markup.
    <div className="max-w-sm sm:max-w-xl lg:max-w-5xl mx-auto px-4 py-10 lg:py-8 grid grid-cols-1 gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr] lg:items-start">
      {/* Avatar + name */}
      <div className="flex flex-col items-center gap-3 py-6 lg:col-span-2 lg:flex-row lg:gap-5 lg:rounded-xl lg:border lg:border-border lg:bg-bg-card lg:p-6">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={name}
            className="w-20 h-20 rounded-full object-cover ring-2 ring-border"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-accent-purple/15 border-2 border-accent-purple/20 flex items-center justify-center text-2xl font-semibold text-accent-purple">
            {initial}
          </div>
        )}
        <div className="text-center lg:text-left lg:flex-1 lg:min-w-0">
          {draft === null ? (
            <button
              onClick={() => setDraft(accountName(user, MAX_ACCOUNT_NAME))}
              className="group inline-flex items-center gap-1.5 font-medium lg:text-xl lg:font-display lg:font-bold text-text-primary hover:text-accent-cyan transition-colors cursor-pointer"
              aria-label={intl.formatMessage({ id: 'profile.editName' })}
            >
              {name}
              <Icon icon="lucide:pencil" className="text-xs text-text-muted group-hover:text-accent-cyan" />
            </button>
          ) : (
            <form
              className="flex items-center gap-1.5"
              onSubmit={(e) => { e.preventDefault(); void saveName(); }}
            >
              <input
                autoFocus
                value={draft}
                maxLength={MAX_ACCOUNT_NAME}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Escape') setDraft(null); }}
                placeholder={intl.formatMessage({ id: 'profile.namePlaceholder' })}
                aria-label={intl.formatMessage({ id: 'profile.editName' })}
                className="w-44 px-2 py-1 rounded-md bg-bg-tertiary border border-border text-sm text-text-primary text-center lg:text-left focus:outline-none focus:border-accent-cyan"
              />
              <button type="submit" disabled={saving} className="p-1.5 rounded-md text-accent-green hover:bg-bg-hover disabled:opacity-40 cursor-pointer" aria-label={intl.formatMessage({ id: 'profile.saveName' })}>
                <Icon icon={saving ? 'lucide:loader-2' : 'lucide:check'} className={saving ? 'animate-spin' : ''} />
              </button>
              <button type="button" onClick={() => setDraft(null)} className="p-1.5 rounded-md text-text-muted hover:bg-bg-hover cursor-pointer" aria-label={intl.formatMessage({ id: 'profile.cancelName' })}>
                <Icon icon="lucide:x" />
              </button>
            </form>
          )}
          {email && <p className="text-sm text-text-muted">{email}</p>}
        </div>

        {streak > 0 && (
          <Link to="/dashboard" className="flex items-center gap-4 mt-1 lg:mt-0 lg:shrink-0 hover:opacity-80 transition-opacity">
            <div className="flex items-center gap-1.5 text-accent-orange">
              <Icon icon="lucide:flame" className="text-lg" />
              <span className="text-sm font-bold tabular-nums">{streak}</span>
              <span className="text-sm text-text-muted"><FormattedMessage id="profile.dayStreak" values={{ count: streak }} /></span>
            </div>
            {longest > streak && (
              <span className="text-xs text-text-muted/70"><FormattedMessage id="profile.best" values={{ count: longest }} /></span>
            )}
          </Link>
        )}
      </div>

      {/* Menu */}
      <div className="rounded-xl border border-border bg-bg-card divide-y divide-border overflow-hidden">
        <Link
          to="/pro"
          className="flex items-center justify-between px-4 py-3.5 text-sm text-text-primary hover:bg-bg-hover transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-lg bg-bg-tertiary flex items-center justify-center text-text-muted text-base">👑</span>
            <span><FormattedMessage id={isTrial ? 'profile.proTrial' : isPro ? 'profile.pro' : 'pro.get'} /></span>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-text-muted">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>
        <Link
          to="/companion"
          className="flex items-center justify-between px-4 py-3.5 text-sm text-text-primary hover:bg-bg-hover transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-lg bg-bg-tertiary flex items-center justify-center text-text-muted text-base">🐾</span>
            <span><FormattedMessage id="profile.buddy" /></span>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-text-muted">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>
        <Link
          to="/settings"
          className="flex items-center justify-between px-4 py-3.5 text-sm text-text-primary hover:bg-bg-hover transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-lg bg-bg-tertiary flex items-center justify-center text-text-muted text-base">⚙</span>
            <span><FormattedMessage id="settings.title" /></span>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-text-muted">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>
      </div>

      <div className="flex flex-col gap-6 min-w-0 lg:col-start-2 lg:row-start-2 lg:row-span-2">
        <ProfileMistakes />
        <FriendsSection />

        {/* Daily reminder. Hidden entirely where push can't work, rather than
            showing a control that would do nothing. */}
        {push.status !== 'loading' && push.status !== 'unsupported' && (
          <div className="rounded-xl border border-border bg-bg-card p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-bg-tertiary flex items-center justify-center text-text-muted shrink-0">
                  <Icon icon="lucide:bell" className="text-base" />
                </span>
                <div>
                  <p className="text-sm text-text-primary"><FormattedMessage id="profile.notifications" /></p>
                  <p className="text-xs text-text-muted">
                    <FormattedMessage
                      id={push.status === 'granted' && push.enabled ? 'profile.notificationsOn' : 'profile.notificationsOff'}
                    />
                  </p>
                </div>
              </div>

              {push.status === 'granted' && (
                <button
                  onClick={() => void push.toggle()}
                  disabled={push.busy}
                  aria-label={intl.formatMessage({ id: 'profile.toggleDaily' })}
                  aria-pressed={push.enabled}
                  className="inline-flex items-center shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <ToggleSwitch checked={push.enabled} />
                </button>
              )}
            </div>

            {push.status === 'granted' && push.enabled && (
              <>
                {/* Streak reminders */}
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-border">
                  <div className="flex items-center gap-2.5">
                    <Icon icon="lucide:flame" className="text-base text-accent-orange shrink-0" />
                    <div>
                      <p className="text-xs text-text-primary"><FormattedMessage id="profile.streakReminders" /></p>
                      <p className="text-[11px] text-text-muted">
                        {push.notifyStreak
                          ? intl.formatMessage({ id: 'profile.streakAtRisk' }, { time: formatTime(Math.max(...push.times)) })
                          : intl.formatMessage({ id: 'profile.muted' })}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => void push.toggleType('streak')}
                    aria-label={intl.formatMessage({ id: 'profile.toggleStreak' })}
                    aria-pressed={push.notifyStreak}
                    className="inline-flex items-center shrink-0 cursor-pointer"
                  >
                    <ToggleSwitch checked={push.notifyStreak} color="bg-accent-orange" />
                  </button>
                </div>

                {/* Word review */}
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-border">
                  <div className="flex items-center gap-2.5">
                    <Icon icon="lucide:repeat" className="text-base text-accent-cyan shrink-0" />
                    <div>
                      <p className="text-xs text-text-primary"><FormattedMessage id="profile.wordReview" /></p>
                      <p className="text-[11px] text-text-muted">
                        {push.notifyReview
                          ? formatSchedule(push.times, push.days)
                          : intl.formatMessage({ id: 'profile.muted' })}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => void push.toggleType('review')}
                    aria-label={intl.formatMessage({ id: 'profile.toggleReview' })}
                    aria-pressed={push.notifyReview}
                    className="inline-flex items-center shrink-0 cursor-pointer"
                  >
                    <ToggleSwitch checked={push.notifyReview} />
                  </button>
                </div>
              </>
            )}

            {/* The schedule belongs to word review, so it hides when review is
                muted. The streak warning borrows the last of these slots, which
                is why its own row spells that time out. */}
            {push.status === 'granted' && push.enabled && push.notifyReview && (
              <>
                <div className="flex flex-col gap-2 pt-1">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-text-muted"><FormattedMessage id="profile.remindAt" /></span>
                    <span className="text-xs text-text-muted/60">
                      {push.times.length}/{MAX_REMINDER_TIMES}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {push.times.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1 pl-2 pr-1 py-1 rounded-full bg-accent-cyan/10 text-accent-cyan text-xs border border-accent-cyan/25"
                      >
                        {/* Native <input type="time"> so each platform gives its
                            own picker — the iOS wheel, the Android clock dialog —
                            instead of a custom dropdown that matches neither.
                            step=1800 (30 min) is what makes it offer half hours. */}
                        <input
                          type="time"
                          step={SLOT_MINUTES * 60}
                          value={toTimeInputValue(t)}
                          onChange={(e) => {
                            const next = fromTimeInputValue(e.target.value);
                            // Clearing the field yields '' — keep the old time
                            // rather than dropping a reminder by accident.
                            if (next !== null) void push.updateTime(t, next);
                          }}
                          aria-label={intl.formatMessage({ id: 'profile.reminderTimeAria' }, { time: formatTime(t) })}
                          className="bg-transparent text-accent-cyan text-xs outline-none cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute"
                        />
                        {/* The last time can't be removed — an empty schedule
                            looks identical to a broken one. */}
                        {push.times.length > 1 && (
                          <button
                            onClick={() => void push.removeTime(t)}
                            aria-label={intl.formatMessage({ id: 'profile.removeReminderAria' }, { time: formatTime(t) })}
                            className="w-4 h-4 rounded-full inline-flex items-center justify-center hover:bg-accent-cyan/20 cursor-pointer"
                          >
                            <Icon icon="lucide:x" className="text-[10px]" />
                          </button>
                        )}
                      </span>
                    ))}

                    {!push.atCapacity && (
                      <button
                        onClick={() => void push.addTime(nextFreeSlot(push.times))}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-dashed border-border text-text-muted text-xs hover:border-accent-cyan/40 hover:text-accent-cyan transition-colors cursor-pointer"
                      >
                        <Icon icon="lucide:plus" className="text-[10px]" />
                        <FormattedMessage id="profile.addTime" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-xs text-text-muted"><FormattedMessage id="profile.repeatOn" /></span>
                  <div className="flex items-center justify-between gap-1 lg:justify-start lg:gap-2">
                    {ALL_DAYS.map((day) => {
                      const on = push.days.includes(day);
                      return (
                        <button
                          key={day}
                          onClick={() => void push.toggleDay(day)}
                          aria-label={intl.formatMessage({ id: 'profile.dayRemindersAria' }, { day: dayName(day) })}
                          aria-pressed={on}
                          className={`w-8 h-8 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                            on
                              ? 'bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/30'
                              : 'bg-bg-tertiary text-text-muted border border-transparent hover:bg-bg-hover'
                          }`}
                        >
                          {dayName(day, 'narrow')}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {push.status === 'default' && (
              <button
                onClick={() => void push.enable()}
                disabled={push.busy}
                className="btn-3d w-full py-2 text-xs bg-accent-cyan/10 text-accent-cyan disabled:opacity-50"
              >
                <FormattedMessage id="profile.enableReminders" />
              </button>
            )}

            {/* Dead end: the browser will never prompt again, so point at the
                only route back rather than offering a button that can't work. */}
            {push.status === 'denied' && (
              <p className="text-xs text-text-muted/70 leading-relaxed">
                <FormattedMessage id="profile.blocked" />
              </p>
            )}

            {push.status === 'ios-needs-install' && (
              <p className="text-xs text-text-muted/70 leading-relaxed">
                <FormattedMessage id="profile.iosInstall" />
              </p>
            )}
          </div>
        )}
      </div>

      {/* Sign out */}
      <button
        onClick={handleSignOut}
        className="w-full py-3 rounded-xl border border-border bg-bg-card text-sm text-accent-red hover:bg-accent-red/5 hover:border-accent-red/30 transition-colors font-medium"
      >
        <FormattedMessage id="settings.signOut" />
      </button>
    </div>
  );
}
