import { useEffect, useRef, useState, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { useCollections } from '../../hooks/useCollections';
import { useCourse } from '../../hooks/useCourse';
import { DEFAULT_GOAL, useDailyGoal } from '../../hooks/useDailyGoal';
import { useIeltsPaper } from '../../hooks/useIeltsPaper';
import { useLevelTest } from '../../hooks/useLevelTest';
import { usePushNotifications } from '../../hooks/usePushNotifications';
import { localDateString } from '../../hooks/useStreak';
import { useVocabularyStore } from '../../hooks/useVocabulary';
import {
  actsNow, CATALOG, CEFR, cefrOfCollection, currentStage, examOutlook, IELTS_BANDS, IELTS_PAPERS, makeChoice, MAX_SESSIONS, MAX_WORDS,
  minutesFor, nextAct, planStages, presetOf, PRESETS, SAY_PASS, SAY_SHARES, sayCount, sayShare, sessionsOf, SKILLS, toggleDay, WEEK, WEEKDAYS,
  weekdayName, weekSessions, withAct, withCourse, withDays, withExamDate, withLevel, withSessions,
  type Cefr,
} from '../../lib/course';
import { formatTime, MAX_REMINDER_TIMES } from '../../lib/push';
import { nextReminderLabel, reminderSlots, shortTime } from '../../lib/reminderLabel';
import { HudClose, PixelButton, PixelChip, PixelIcon, PixelOption } from './pixel';

// Picking a plan, or changing the one you have, without leaving Huế: opened
// from today's plan on the status bar. The same course as the app's /plan, by
// the same rules (lib/course). Only the core is asked — goal, level, time a
// day. Everything else has a good default and waits under "More settings", so
// a learner isn't met by a wall of input. Nothing is saved until
// the button is pressed, so closing the window leaves the plan as it was.
// Reminders are the exception: they're the account's, not the course's, and
// turning them on asks the browser there and then.

export function WorldPlan({ onClose }: { onClose: () => void }) {
  const intl = useIntl();
  const saved = useCourse((s) => s.course);
  const setCourse = useCourse((s) => s.setCourse);
  const [paper] = useIeltsPaper();
  const savedGoal = useDailyGoal((s) => s.goal);
  const goalChosen = useDailyGoal((s) => s.chosen);
  const setGoal = useDailyGoal((s) => s.setGoal);
  const setActive = useCollections((s) => s.setActive);
  const progress = useVocabularyStore((s) => s.progress);
  const today = localDateString();

  const [course, setDraft] = useState(() => saved ?? makeChoice('everyday', 'A1', undefined, today));
  const [words, setWords] = useState(saved || goalChosen ? savedGoal : DEFAULT_GOAL);
  const [testing, setTesting] = useState(false);
  const [more, setMore] = useState(false);
  /** The folded row that's open, one at a time. */
  const [row, setRow] = useState<string | null>(null);
  const fold = (id: string) => ({ open: row === id, onToggle: () => setRow(row === id ? null : id) });

  // Esc closes the level test, then the window. Captured first, so nothing
  // in the world takes it too.
  const backRef = useRef(onClose);
  useEffect(() => { backRef.current = testing ? () => setTesting(false) : onClose; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      backRef.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);
  // Focus comes inside, so keys pressed here don't reach the world.
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.focus(); }, []);

  const sessions = sessionsOf(course, words);
  const setAmount = (w: number, s: number) => { setWords(w); setDraft(withSessions(course, w, s)); };
  const preset = presetOf({ words, sessions });
  const stages = planStages(course, progress);
  const outlook = examOutlook(course, stages, words, today);
  const acts = actsNow(course);
  const share = sayShare(course);
  const sayN = sayCount(words, share);
  const week = weekSessions(course, words, today)
    .map(({ skill, count }) => `${count} ${intl.formatMessage({ id: `plan.focus.${skill}` }).toLowerCase()}`)
    .join(' · ');

  const daysNow = !course.days
    ? <FormattedMessage id="plan.days.every" />
    : course.days.join() === WEEKDAYS.join()
      ? <FormattedMessage id="plan.days.weekdays" />
      : WEEK.filter((d) => course.days?.includes(d)).map((d) => weekdayName(intl.locale, d, 'short')).join(', ');

  const save = () => {
    setGoal(words);
    setCourse(course);
    // A new goal or level moves the flash cards to the band the plan now
    // starts on; changing only the days or the mix leaves your list alone.
    if (!saved || saved.id !== course.id || saved.level !== course.level || saved.target !== course.target) {
      const stage = currentStage(stages);
      setActive(stage.collectionId);
      toast.success(intl.formatMessage({ id: 'flashcard.start.studying' }, { name: stage.cefr }));
    }
    onClose();
  };

  return (
    <div className="px fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-2 sm:p-4">
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby="world-plan-title"
        tabIndex={-1}
        onKeyDown={(e) => e.stopPropagation()}
        className="relative px-notch px-frame px-in-up w-[min(100%,520px)] max-h-full flex flex-col focus:outline-none"
      >
        <HudClose onClick={onClose} />
        <h2 id="world-plan-title" className="shrink-0 flex items-center gap-2.5 px-4 pt-4 pb-3 pr-12 px-title !text-[18px] text-[var(--px-gold)]">
          <PixelIcon name="scroll" size={2} />
          <FormattedMessage id={testing ? 'levelTest.title' : saved ? 'world.planChange' : 'plan.bar.pickPlan'} />
        </h2>

        {testing ? (
          <LevelTest
            onBack={() => setTesting(false)}
            onDone={(level) => { setDraft(withLevel(course, level)); setTesting(false); }}
          />
        ) : (
          <>
            <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-4 space-y-5">
              <Section title={<FormattedMessage id="course.goal.title" />}>
                <div className="grid sm:grid-cols-2 gap-2">
                  <PixelOption
                    on={course.id === 'everyday'}
                    onClick={() => setDraft(withCourse(course, 'everyday'))}
                    label={intl.formatMessage({ id: 'course.everyday.name' })}
                    hint={intl.formatMessage({ id: 'plan.course.everydayHint' })}
                  />
                  <PixelOption
                    on={course.id === 'ielts'}
                    onClick={() => setDraft(withCourse(course, 'ielts', course.band))}
                    label={intl.formatMessage({ id: 'course.ielts.name' })}
                    hint={intl.formatMessage({ id: 'course.ielts.hint' })}
                  />
                </div>
              </Section>

              {course.id === 'ielts' && (
                <Section title={<FormattedMessage id="plan.course.band" />}>
                  <div className="flex flex-wrap gap-1.5">
                    {IELTS_BANDS.map((b) => (
                      <PixelChip key={b} on={course.band === b} onClick={() => setDraft(withCourse(course, 'ielts', b))}>
                        <span className="px-num inline-block min-w-7 py-1 text-center text-[16px]">{b}</span>
                      </PixelChip>
                    ))}
                  </div>
                </Section>
              )}
              {course.id === 'ielts' && (
                <Section title={<FormattedMessage id="course.paper.title" />}>
                  <div className="flex flex-wrap gap-1.5">
                    {IELTS_PAPERS.map((p) => (
                      <PixelChip key={p} on={(course.paper ?? paper) === p} onClick={() => setDraft({ ...course, paper: p })}>
                        <span className="inline-block py-1"><FormattedMessage id={`course.paper.${p}`} /></span>
                      </PixelChip>
                    ))}
                  </div>
                  <p className="mt-2 text-[13px] text-[var(--px-muted)]"><FormattedMessage id="course.paper.hint" /></p>
                </Section>
              )}

              <Section title={<FormattedMessage id="plan.level.title" />}>
                <div className="grid grid-cols-6 gap-1.5">
                  {CEFR.map((c) => (
                    <PixelChip key={c} on={course.level === c} onClick={() => setDraft(withLevel(course, c))}>
                      <span className="px-num inline-block py-1 text-[16px]">{c}</span>
                    </PixelChip>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13px] text-[var(--px-muted)]">
                    {course.id === 'ielts'
                      ? <FormattedMessage id="plan.level.needs" values={{ band: course.band, target: course.target }} />
                      : <FormattedMessage id="plan.level.path" values={{ from: course.level, to: course.target }} />}
                  </p>
                  <PixelButton tone="sky" size="sm" onClick={() => setTesting(true)}><FormattedMessage id="plan.level.test" /></PixelButton>
                </div>
              </Section>

              <Section title={<FormattedMessage id="course.time.title" />}>
                <div className="grid sm:grid-cols-3 gap-2">
                  {PRESETS.map((p) => (
                    <PixelOption
                      key={p.id}
                      on={preset === p.id}
                      onClick={() => setAmount(p.words, p.sessions)}
                      label={intl.formatMessage({ id: `plan.amount.${p.id}` })}
                      hint={`${intl.formatMessage({ id: 'plan.amount.min' }, { n: minutesFor(p) })} · ${intl.formatMessage({ id: 'plan.words' }, { n: p.words })}`}
                    />
                  ))}
                </div>
                {/* An amount of their own (More settings) matches none of the three. */}
                {!preset && (
                  <p className="mt-2 text-[13px] text-[var(--px-muted)]">
                    <FormattedMessage id="plan.amount.custom" />: <FormattedMessage id="plan.amount.detail" values={{ words, sessions, min: minutesFor({ words, sessions }) }} />
                  </p>
                )}
              </Section>

              {/* Reminders and the test date included: nothing here is needed to start. */}
              <PixelButton tone="paper" size="sm" block aria-expanded={more} onClick={() => setMore(!more)}>
                <FormattedMessage id="world.planMore" /> <PixelIcon name={more ? 'minus' : 'plus'} size={1.5} />
              </PixelButton>
              {more && <div className="!mt-2 space-y-1.5">
                {course.id === 'ielts' && (
                  <Fold
                    {...fold('date')}
                    title={<FormattedMessage id="plan.date.title" />}
                    now={course.examDate
                      ? intl.formatDate(`${course.examDate}T00:00:00`, { day: 'numeric', month: 'long', year: 'numeric' })
                      : <FormattedMessage id="plan.date.clear" />}
                  >
                    <input
                      type="date"
                      aria-label={intl.formatMessage({ id: 'plan.date.title' })}
                      min={today}
                      value={course.examDate ?? ''}
                      onChange={(e) => setDraft(withExamDate(course, e.target.value))}
                      className="px-inset px-notch w-full px-3 py-2 text-[16px] font-bold text-[var(--px-text)] [color-scheme:dark] focus:outline-none"
                    />
                    {course.examDate && (
                      <PixelButton tone="paper" size="sm" block className="mt-2" onClick={() => setDraft(withExamDate(course, ''))}><FormattedMessage id="plan.date.clear" /></PixelButton>
                    )}
                  </Fold>
                )}
                <Fold
                  {...fold('amount')}
                  title={<FormattedMessage id="plan.amount.custom" />}
                  now={<FormattedMessage id="plan.amount.detail" values={{ words, sessions, min: minutesFor({ words, sessions }) }} />}
                >
                  <div className="space-y-2">
                    <Stepper label={intl.formatMessage({ id: 'plan.amount.words' })} value={words} min={5} max={MAX_WORDS} step={5} onChange={(n) => setAmount(n, sessions)} />
                    <Stepper label={intl.formatMessage({ id: 'plan.amount.sessions' })} value={sessions} min={0} max={MAX_SESSIONS} step={1} onChange={(n) => setAmount(words, n)} />
                  </div>
                </Fold>
                <Fold {...fold('days')} title={<FormattedMessage id="plan.days.title" />} now={daysNow} hint={<FormattedMessage id="plan.days.hint" />}>
                  <DayRow isOn={(d) => !course.days || course.days.includes(d)} onToggle={(d) => setDraft(toggleDay(course, d))} />
                  <div className="mt-2 flex gap-2">
                    <PixelButton tone="paper" size="sm" className="flex-1" onClick={() => setDraft(withDays(course, WEEK))}><FormattedMessage id="plan.days.every" /></PixelButton>
                    <PixelButton tone="paper" size="sm" className="flex-1" onClick={() => setDraft(withDays(course, WEEKDAYS))}><FormattedMessage id="plan.days.weekdays" /></PixelButton>
                  </div>
                </Fold>
                <Fold {...fold('acts')} title={<FormattedMessage id="plan.acts.title" />} now={CATALOG.filter((t) => acts[t.key] !== 'off').length} hint={<FormattedMessage id="plan.acts.hint" />}>
                  <div className="space-y-3">
                    {SKILLS.map((skill) => (
                      <div key={skill}>
                        <p className="mb-1.5 text-[13px] font-bold text-[var(--px-muted)]"><FormattedMessage id={`plan.focus.${skill}`} /></p>
                        <div className="flex flex-wrap gap-1.5">
                          {CATALOG.filter((t) => t.skill === skill).map((t) => {
                            const a = acts[t.key];
                            const name = intl.formatMessage({ id: `plan.act.${t.key}` });
                            return (
                              <button
                                key={t.key}
                                type="button"
                                data-on={a !== 'off'}
                                aria-label={intl.formatMessage({ id: `plan.acts.aria.${a}` }, { name })}
                                onClick={() => setDraft(withAct(course, t.key, nextAct(a)))}
                                className={`px-pick px-notch inline-flex items-center gap-1.5 min-h-10 px-3 text-[14px] font-bold ${a === 'off' ? 'text-[var(--px-muted)]' : ''}`}
                              >
                                {a === 'more' && <PixelIcon name="star" size={1.5} className="text-[var(--px-gold)]" />}
                                {name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-[13px] leading-snug text-[var(--px-jade)]">
                    {week ? <FormattedMessage id="plan.focus.week" values={{ sessions: week }} /> : <FormattedMessage id="plan.focus.wordsOnly" />}
                  </p>
                </Fold>
                <Fold
                  {...fold('say')}
                  title={<FormattedMessage id="plan.say.title" />}
                  now={sayN ? <FormattedMessage id="plan.words" values={{ n: sayN }} /> : <FormattedMessage id="plan.focus.off" />}
                  hint={sayN ? <FormattedMessage id="plan.say.hint" values={{ n: sayN, pass: SAY_PASS }} /> : <FormattedMessage id="plan.say.offHint" />}
                >
                  <div className="flex flex-wrap gap-1.5">
                    {SAY_SHARES.map((s) => (
                      <PixelChip key={s} on={share === s} onClick={() => setDraft({ ...course, say: s })}>
                        <span className="inline-block py-1">
                          {s === 0
                            ? <FormattedMessage id="plan.focus.off" />
                            : s === 1 ? <FormattedMessage id="plan.say.all" /> : intl.formatNumber(s, { style: 'percent' })}
                        </span>
                      </PixelChip>
                    ))}
                  </div>
                </Fold>
                <Fold {...fold('remind')} title={<FormattedMessage id="world.planRemind" />}>
                  <Reminders />
                </Fold>
              </div>}
            </div>

            <div className="shrink-0 px-4 pt-3 pb-4 border-t border-white/10">
              {outlook && (
                <p className={`mb-2.5 text-[13px] leading-snug ${outlook.spare >= 0 ? 'text-[var(--px-jade)]' : 'text-[var(--px-bad)]'}`}>
                  <FormattedMessage
                    id={outlook.spare >= 0 ? 'plan.s.ready' : 'plan.s.late'}
                    values={{ finish: intl.formatDate(`${outlook.finish}T00:00:00`, { day: 'numeric', month: 'short' }), n: outlook.spare }}
                  />
                </p>
              )}
              <PixelButton tone="gold" block onClick={save}><FormattedMessage id={saved ? 'world.planSave' : 'course.plan.start'} /></PixelButton>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** When to be reminded: on or off, which days, which times — each tap saved at once. */
function Reminders() {
  const intl = useIntl();
  const { user, loading, signInWithGoogle } = useAuth();
  const push = usePushNotifications(user?.id);
  const on = push.status === 'granted' && push.enabled;
  // Not until it's known, so it doesn't offer to turn on what's already on.
  if (loading || push.status === 'loading') return null;
  const blocked = { unsupported: 'world.planRemindNo', 'ios-needs-install': 'profile.iosInstall', denied: 'profile.blocked' }[push.status as string];

  return (
    <>
      <p className="mb-2 text-[13px] leading-snug text-[var(--px-muted)]">
        {!user
          ? <FormattedMessage id="plan.remind.signIn" />
          : blocked
            ? <FormattedMessage id={blocked} />
            : on
              ? <>{nextReminderLabel(intl, new Date(), push.times, push.days)} · <FormattedMessage id="world.planRemindSaved" /></>
              : <FormattedMessage id="plan.s.reminderOff" />}
      </p>
      {!user ? (
        <PixelButton tone="sky" size="sm" block onClick={() => void signInWithGoogle()}><FormattedMessage id="flashcard.reminder.signIn" /></PixelButton>
      ) : blocked ? null : !on ? (
        <PixelButton tone="jade" size="sm" block disabled={push.busy} onClick={() => void (push.status === 'granted' ? push.toggle() : push.enable())}>
          <FormattedMessage id="plan.remind.turnOn" />
        </PixelButton>
      ) : (
        <div className="space-y-2">
          <p className="text-[13px] font-bold text-[var(--px-muted)]"><FormattedMessage id="plan.remind.days" /></p>
          <DayRow isOn={(d) => push.days.includes(d)} onToggle={(d) => void push.toggleDay(d)} />
          <p className="pt-1 text-[13px] font-bold text-[var(--px-muted)]">
            <FormattedMessage id="plan.remind.at" /> <FormattedMessage id="plan.remind.max" values={{ n: MAX_REMINDER_TIMES }} />
          </p>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
            {reminderSlots(push.times).map((m) => {
              const picked = push.times.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  data-on={picked}
                  aria-pressed={picked}
                  aria-label={formatTime(m)}
                  disabled={picked ? push.times.length === 1 : push.atCapacity}
                  onClick={() => void (picked ? push.removeTime(m) : push.addTime(m))}
                  className={`px-pick px-notch h-10 text-[13px] font-bold tabular-nums ${!picked && push.atCapacity ? 'opacity-40' : ''}`}
                >
                  {shortTime(intl, m)}
                </button>
              );
            })}
          </div>
          <PixelButton tone="paper" size="sm" block disabled={push.busy} onClick={() => void push.toggle()}><FormattedMessage id="plan.remind.off" /></PixelButton>
        </div>
      )}
    </>
  );
}

/** The week as seven toggles, Monday first. */
function DayRow({ isOn, onToggle }: { isOn: (d: number) => boolean; onToggle: (d: number) => void }) {
  const intl = useIntl();
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {WEEK.map((d) => (
        <button
          key={d}
          type="button"
          data-on={isOn(d)}
          aria-pressed={isOn(d)}
          aria-label={weekdayName(intl.locale, d, 'long')}
          onClick={() => onToggle(d)}
          className="px-pick px-notch h-10 text-[13px] font-bold"
        >
          {weekdayName(intl.locale, d, 'narrow')}
        </button>
      ))}
    </div>
  );
}

function Section({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <section>
      <h3 className="px-title text-[var(--px-accent)]">{title}</h3>
      <div className="mt-2">{children}</div>
    </section>
  );
}

/** A setting with a good default: one line saying what it's set to, opened to change it. */
function Fold({ title, now, hint, open, onToggle, children }: {
  title: ReactNode; now?: ReactNode; hint?: ReactNode; open: boolean; onToggle: () => void; children: ReactNode;
}) {
  return (
    <div className="px-inset px-notch">
      <button type="button" aria-expanded={open} onClick={onToggle} className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left">
        <span className="flex-1 min-w-0">
          <span className="block text-[14px] font-bold">{title}</span>
          {now != null && !open && <span className="block truncate text-[13px] text-[var(--px-muted)]">{now}</span>}
        </span>
        <PixelIcon name={open ? 'minus' : 'plus'} size={1.5} className="shrink-0 text-[var(--px-gold)]" />
      </button>
      {open && (
        <div className="px-3 pb-3">
          {hint && <p className="mb-2 text-[13px] leading-snug text-[var(--px-muted)]">{hint}</p>}
          {children}
        </div>
      )}
    </div>
  );
}

function Stepper({ label, value, onChange, min, max, step }: {
  label: string; value: number; onChange: (n: number) => void; min: number; max: number; step: number;
}) {
  const intl = useIntl();
  return (
    <div className="flex items-center gap-2">
      <span className="flex-1 text-[14px] font-bold">{label}</span>
      <PixelButton
        tone="paper"
        className="!w-10 !h-10 !p-0"
        disabled={value <= min}
        aria-label={intl.formatMessage({ id: 'plan.amount.less' }, { what: label })}
        onClick={() => onChange(Math.max(min, value - step))}
      >
        <PixelIcon name="minus" size={2} />
      </PixelButton>
      <span className="px-num w-8 text-center text-[17px]">{value}</span>
      <PixelButton
        tone="paper"
        className="!w-10 !h-10 !p-0"
        disabled={value >= max}
        aria-label={intl.formatMessage({ id: 'plan.amount.more' }, { what: label })}
        onClick={() => onChange(Math.min(max, value + step))}
      >
        <PixelIcon name="plus" size={2} />
      </PixelButton>
    </div>
  );
}

/** The "tap the words you know" test, in the plan's own window; its result becomes the starting level. */
function LevelTest({ onBack, onDone }: { onBack: () => void; onDone: (level: Cefr) => void }) {
  const { phase, phaseIdx, phaseCount, words, known, allKnown, lastPhase, advances, toggle, submit, knowAll } =
    useLevelTest((r) => onDone(cefrOfCollection(r.collectionId) ?? 'A1'));
  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-4">
      <p className="text-[14px]"><FormattedMessage id="levelTest.tapKnown" /></p>
      <p className="mt-0.5 mb-3 text-[13px] text-[var(--px-muted)]">
        <FormattedMessage id="levelTest.round" values={{ current: phaseIdx + 1, total: phaseCount }} /> · <FormattedMessage id={phase.nameId} />
      </p>
      <div className="flex flex-wrap gap-2 mb-4">
        {words.map(({ word }) => (
          <PixelChip key={word} on={known.has(word)} onClick={() => toggle(word)}>
            <span className="inline-block py-1 text-[16px]">{word}</span>
          </PixelChip>
        ))}
      </div>
      <div className="space-y-2">
        {!allKnown && (
          <PixelButton tone="jade" size="sm" block onClick={knowAll}><FormattedMessage id={lastPhase ? 'levelTest.knowAll' : 'levelTest.knowAllNext'} /></PixelButton>
        )}
        <PixelButton tone="gold" block onClick={submit}><FormattedMessage id={advances ? 'levelTest.nextRound' : 'levelTest.seeLevel'} /></PixelButton>
        <PixelButton tone="paper" size="sm" block onClick={onBack}><FormattedMessage id="common.back" /></PixelButton>
      </div>
    </div>
  );
}
