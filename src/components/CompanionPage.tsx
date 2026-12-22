import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { FormattedMessage, useIntl } from 'react-intl';
import { useCompanion, useWordsKnown } from '../hooks/useCompanion';
import { useGameScore } from '../hooks/useGameScore';
import { usePetCare, choresDone, friendship, FEED_GOAL, PET_GOAL } from '../hooks/usePetCare';
import { PetRig } from './pet/PetRig';
import { PetStage, type PetStageHandle } from './pet/PetStage';
import {
  ANIMALS,
  getAnimal,
  SKILL_THRESHOLDS,
  STAGES,
  growth,
  type AnimalId,
} from '../lib/companion';

export function CompanionPage() {
  const { animalId, name, choose, rename } = useCompanion();
  const known = useWordsKnown();
  const [picking, setPicking] = useState(false);

  if (!animalId || picking) {
    return (
      <Picker
        current={animalId}
        onPick={(id) => { choose(id); setPicking(false); }}
        onCancel={animalId ? () => setPicking(false) : undefined}
      />
    );
  }

  return (
    <Companion
      animalId={animalId}
      name={name}
      known={known}
      onRename={rename}
      onChange={() => setPicking(true)}
    />
  );
}

// ─── Picker ─────────────────────────────────────────────────────────

function Picker({ current, onPick, onCancel }: {
  current: AnimalId | null;
  onPick: (id: AnimalId) => void;
  onCancel?: () => void;
}) {
  const [hovered, setHovered] = useState<AnimalId | null>(null);
  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-2xl font-display font-bold text-text-primary mb-1"><FormattedMessage id="companion.chooseTitle" /></h1>
      <p className="text-sm text-text-muted mb-6">
        <FormattedMessage id="companion.chooseIntro" />
      </p>

      <div className="grid grid-cols-2 gap-3">
        {ANIMALS.map((a) => {
          const active = current === a.id;
          return (
            <button
              key={a.id}
              onClick={() => onPick(a.id)}
              onPointerEnter={() => setHovered(a.id)}
              onPointerLeave={() => setHovered(null)}
              className={`flex flex-col items-center text-center rounded-2xl border-[3px] p-4 transition-all tile-lip hover:-translate-y-0.5 ${
                active ? 'border-accent-cyan bg-accent-cyan/10' : 'border-border bg-bg-card hover:border-border-light'
              }`}
            >
              <div
                className="rounded-full mb-2"
                style={{ background: `radial-gradient(circle at 50% 40%, ${a.colors.belly}, transparent 70%)` }}
              >
                <PetRig animalId={a.id} act={hovered === a.id ? 'happy' : 'idle'} size={104} />
              </div>
              <span className="font-display font-extrabold text-text-primary">{a.name}</span>
              <span className="text-xs text-text-muted mb-2">{a.tagline}</span>
              <span className="text-[11px] font-bold text-accent-cyan">{a.perkTitle}</span>
              <span className="text-[11px] text-text-muted leading-tight mt-0.5">{a.perkDesc}</span>
            </button>
          );
        })}
      </div>

      {onCancel && (
        <button onClick={onCancel} className="mt-5 w-full text-xs font-bold text-text-muted hover:text-text-primary">
          <FormattedMessage id="companion.cancel" />
        </button>
      )}
    </div>
  );
}

// ─── Mood ───────────────────────────────────────────────────────────

type Mood = 'hungry' | 'treats' | 'lonely' | 'bored' | 'joyful' | 'sleepy';

/** What the buddy wants most right now — drives its speech and the hint under it. */
function moodOf(c: { treats: number; fed: number; pets: number; played: boolean }, hour: number): Mood {
  if (choresDone(c)) return hour >= 22 || hour < 6 ? 'sleepy' : 'joyful';
  if (c.fed < FEED_GOAL && c.treats > c.fed) return 'treats';
  if (c.fed < FEED_GOAL) return 'hungry';
  if (c.pets < PET_GOAL) return 'lonely';
  return 'bored';
}

const MOOD_FACE: Record<Mood, string> = {
  hungry: '🍽️', treats: '🤤', lonely: '🥺', bored: '🎲', joyful: '💖', sleepy: '💤',
};

const SNACK: Record<AnimalId, string> = { fox: '🍗', owl: '🫐', cat: '🐟', turtle: '🥬' };

const LINES = 3; // lines per mood in the catalog: companion.say.<mood>.<0..2>

// ─── Companion view ─────────────────────────────────────────────────

function Companion({ animalId, name, known, onRename, onChange }: {
  animalId: AnimalId;
  name: string;
  known: number;
  onRename: (n: string) => void;
  onChange: () => void;
}) {
  const intl = useIntl();
  const a = getAnimal(animalId);
  const { points, best, winId } = useGameScore();
  const care = usePetCare();
  const { stageIdx, stage, next, toNext, pct: progress } = growth(known);
  const mood = moodOf(care, new Date().getHours());
  const spare = Math.max(0, care.treats - care.fed);
  const bond = friendship(care.bondDays.length);
  const done = choresDone(care);
  const displayName = name || a.name;

  const pet = useRef<PetStageHandle>(null);

  // The speech bubble: a line for the mood, a fresh one after each interaction,
  // and a one-off reply ("Yum!") that wins for a moment.
  const [lineIdx, setLineIdx] = useState(() => Math.floor(Math.random() * LINES));
  const [reply, setReply] = useState<string | null>(null);
  useEffect(() => {
    if (!reply) return;
    const t = setTimeout(() => setReply(null), 1800);
    return () => clearTimeout(t);
  }, [reply]);
  const say = reply ?? intl.formatMessage({ id: `companion.say.${mood}.${lineIdx}` }, { name: displayName });

  // A game won while this page is open is worth a cheer.
  const seenWin = useRef(winId);
  useEffect(() => {
    if (winId === seenWin.current) return;
    seenWin.current = winId;
    pet.current?.cheer();
  }, [winId]);

  /** The care side of a pet; the stage has already played its part. */
  const onPetted = () => {
    care.pet();
    setLineIdx((i) => (i + 1) % LINES);
    if (care.pets + 1 === PET_GOAL) setReply(intl.formatMessage({ id: 'companion.reply.petDone' }, { name: displayName }));
  };

  const onFeed = () => {
    if (!care.feed()) {
      pet.current?.refuse();
      setReply(intl.formatMessage({ id: 'companion.reply.noTreats' }));
      return;
    }
    pet.current?.feed(SNACK[animalId]);
    setLineIdx((i) => (i + 1) % LINES);
    setReply(intl.formatMessage({ id: care.fed + 1 >= FEED_GOAL ? 'companion.reply.full' : 'companion.reply.yum' }));
  };

  const onTrick = (i: number) => {
    pet.current?.trick(i);
    setReply(`${a.skills[i].icon} ${a.skills[i].name}!`);
  };

  const fullness = Math.min(100, Math.round((care.fed / FEED_GOAL) * 100));
  const happiness = Math.min(100, Math.round((Math.min(care.pets, PET_GOAL) / PET_GOAL) * 50 + (care.played ? 50 : 0)));

  // One column on phones; on a wide screen the buddy's home sits beside its
  // day, so what it needs is in view without scrolling.
  return (
    <div className="max-w-lg lg:max-w-6xl mx-auto px-4 lg:px-6 py-6">
      <div className="lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-6 lg:items-start">
      {/* Home: the buddy, its speech, and what it wants */}
      <div className="rounded-3xl border border-border overflow-hidden bg-bg-card">
        <div className="relative">
          <PetStage
            ref={pet}
            animalId={animalId}
            stage={stageIdx}
            temper={mood === 'sleepy' ? 'sleepy' : mood === 'hungry' || mood === 'treats' ? 'hungry' : 'content'}
            petLabel={intl.formatMessage({ id: 'companion.petAria' }, { name: displayName })}
            onPet={onPetted}
          />
          <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2 pointer-events-none">
            <div className="max-w-[15rem] rounded-2xl rounded-bl-sm bg-bg-card/95 border border-border px-3 py-1.5 text-sm text-text-primary shadow-sm">{say}</div>
            <div className="shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-full bg-bg-card/90 border border-border text-xs font-bold text-text-secondary">
              <span>{MOOD_FACE[mood]}</span>
              <FormattedMessage id={`companion.mood.${mood}`} />
            </div>
          </div>
        </div>

        {/* Trick bar: the five skills, one tap each, locked until earned */}
        <div className="grid grid-cols-5 gap-1.5 px-4 pt-3">
          {a.skills.map((skill, i) => {
            const unlocked = known >= SKILL_THRESHOLDS[i];
            return (
              <button
                key={skill.name}
                type="button"
                disabled={!unlocked}
                onClick={() => onTrick(i)}
                className={`min-w-0 rounded-xl border-2 px-1 py-1.5 text-center transition-all ${unlocked ? 'border-accent-cyan/40 bg-accent-cyan/5 hover:-translate-y-0.5 active:translate-y-0' : 'border-border bg-bg-tertiary cursor-default'}`}
              >
                <span className={`block text-xl leading-tight ${unlocked ? '' : 'grayscale opacity-40'}`}>{skill.icon}</span>
                <span className={`block truncate text-[10px] font-bold ${unlocked ? 'text-text-primary' : 'text-text-muted'}`}>
                  {unlocked ? skill.name : <FormattedMessage id="companion.skillNeed" values={{ count: SKILL_THRESHOLDS[i] }} />}
                </span>
              </button>
            );
          })}
        </div>

        <div className="px-4 pt-3 pb-4">
        <div className="flex flex-col items-center text-center">
          <input
            value={name}
            onChange={(e) => onRename(e.target.value)}
            placeholder={intl.formatMessage({ id: 'companion.namePlaceholder' }, { animal: a.name.toLocaleLowerCase(intl.locale) })}
            className="text-center text-xl font-display font-bold text-text-primary bg-transparent border-b-2 border-transparent hover:border-border focus:border-accent-cyan focus:outline-none px-2 py-0.5 max-w-[16rem]"
          />
          <div className="mt-1 flex items-center gap-2 text-sm">
            <span className="text-text-muted">{a.name}</span>
            <span className="px-2 py-0.5 rounded-full bg-accent-cyan/15 text-accent-cyan text-xs font-bold">{stage.name}</span>
            <span className="px-2 py-0.5 rounded-full bg-pink-500/15 text-pink-500 text-xs font-bold">
              <FormattedMessage id={`companion.friend.${bond.level}`} />
            </span>
          </div>
        </div>

        {/* Needs */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          <Meter icon="🍖" label={intl.formatMessage({ id: 'companion.needFull' })} pct={fullness} color="#ff9f43" />
          <Meter icon="💖" label={intl.formatMessage({ id: 'companion.needHappy' })} pct={happiness} color="#ff6ec7" />
          <Meter icon="🌱" label={intl.formatMessage({ id: 'companion.needGrowth' })} pct={progress} color={a.colors.primary} />
        </div>

        {/* Actions */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          <ActionButton icon="🤚" label={intl.formatMessage({ id: 'companion.actPet' })} onClick={() => { pet.current?.pet(); onPetted(); }} />
          <ActionButton
            icon={SNACK[animalId]}
            label={intl.formatMessage({ id: 'companion.actFeed' })}
            badge={spare > 0 ? spare : undefined}
            onClick={onFeed}
            dim={spare === 0}
          />
          <ActionButton icon="🎾" label={intl.formatMessage({ id: 'companion.actBall' })} onClick={() => pet.current?.toss()} />
          <ActionLink icon="🎲" label={intl.formatMessage({ id: 'companion.actPlay' })} to="/" />
        </div>
        <p className="mt-2.5 text-[11px] text-text-muted text-center">
          <FormattedMessage id={`companion.hint.${mood}`} values={{ name: displayName, treats: spare }} />
        </p>
        </div>
      </div>

      <div>
      {/* Today's care */}
      <Section first title={intl.formatMessage({ id: 'companion.todayTitle' }, { name: displayName })}>
        <div className={`rounded-2xl border p-3 space-y-1.5 ${done ? 'border-pink-400/50 bg-pink-500/5' : 'border-border bg-bg-card'}`}>
          <Chore
            done={care.treats >= FEED_GOAL}
            icon="✅"
            label={intl.formatMessage({ id: 'companion.choreEarn' }, { goal: FEED_GOAL })}
            count={`${Math.min(care.treats, FEED_GOAL)}/${FEED_GOAL}`}
            to="/"
          />
          <Chore
            done={care.fed >= FEED_GOAL}
            icon={SNACK[animalId]}
            label={intl.formatMessage({ id: 'companion.choreFeed' }, { goal: FEED_GOAL, name: displayName })}
            count={`${Math.min(care.fed, FEED_GOAL)}/${FEED_GOAL}`}
          />
          <Chore
            done={care.pets >= PET_GOAL}
            icon="🤚"
            label={intl.formatMessage({ id: 'companion.chorePet' }, { goal: PET_GOAL, name: displayName })}
            count={`${Math.min(care.pets, PET_GOAL)}/${PET_GOAL}`}
          />
          <Chore
            done={care.played}
            icon="🎲"
            label={intl.formatMessage({ id: 'companion.chorePlay' })}
            to="/"
          />
          <p className={`pt-1.5 text-xs text-center font-bold ${done ? 'text-pink-500' : 'text-text-muted'}`}>
            {done
              ? <FormattedMessage id="companion.todayDone" values={{ name: displayName }} />
              : <FormattedMessage id="companion.todayReward" />}
          </p>
        </div>
      </Section>

      {/* Friendship */}
      <Section title={intl.formatMessage({ id: 'companion.friendTitle' })}>
        <div className="rounded-2xl border border-border bg-bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-1 text-xl" aria-hidden>
              {[1, 2, 3, 4, 5].map((i) => (
                <span key={i} className={i <= bond.level ? '' : 'grayscale opacity-30'}>💖</span>
              ))}
            </div>
            <span className="text-sm font-bold text-text-primary"><FormattedMessage id={`companion.friend.${bond.level}`} /></span>
          </div>
          <p className="text-xs text-text-muted mt-2">
            {bond.toNext > 0
              ? <FormattedMessage id="companion.friendNext" values={{ days: care.bondDays.length, count: bond.toNext, level: intl.formatMessage({ id: `companion.friend.${bond.level + 1}` }) }} />
              : <FormattedMessage id="companion.friendMax" values={{ days: care.bondDays.length, name: displayName }} />}
          </p>
        </div>
      </Section>
      </div>
      </div>

      {/* Growth path */}
      <Section title={intl.formatMessage({ id: 'companion.growTitle' })}>
        <div className="rounded-2xl border border-border bg-bg-card p-3">
          <div className="flex justify-between items-end">
            {STAGES.map((s, i) => {
              const reached = i <= stageIdx;
              return (
                <div key={s.min} className="flex flex-col items-center w-1/5">
                  <div className={reached ? '' : 'grayscale opacity-35'}>
                    <PetRig animalId={animalId} stage={i} act="still" size={48} />
                  </div>
                  <span className={`text-[11px] font-bold mt-1 ${i === stageIdx ? 'text-accent-cyan' : reached ? 'text-text-primary' : 'text-text-muted'}`}>{s.name}</span>
                  <span className="text-[10px] text-text-muted">{s.min}</span>
                </div>
              );
            })}
          </div>
          <div className="h-2.5 rounded-full bg-bg-tertiary overflow-hidden border border-border mt-3">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${a.colors.secondary}, ${a.colors.primary})` }}
            />
          </div>
          <p className="text-xs text-text-muted mt-1.5 text-center">
            {next
              ? <FormattedMessage id="companion.wordsToNext" values={{ count: toNext, stage: next.name }} />
              : <FormattedMessage id="companion.fullyGrown" />}
          </p>
        </div>
      </Section>

      <div className="lg:grid lg:grid-cols-2 lg:gap-6 lg:items-start">
      <div>
      {/* How it works */}
      <Section title={intl.formatMessage({ id: 'companion.howTitle' }, { name: displayName })}>
        <div className="grid grid-cols-2 gap-2">
          <Tip icon="📚" title={intl.formatMessage({ id: 'companion.how1Title' })} body={intl.formatMessage({ id: 'companion.how1Body' })} to="/" />
          <Tip icon={SNACK[animalId]} title={intl.formatMessage({ id: 'companion.how2Title' })} body={intl.formatMessage({ id: 'companion.how2Body' })} />
          <Tip icon={a.emoji} title={a.perkTitle} body={intl.formatMessage({ id: 'companion.how3Body' }, { perk: a.perkDesc })} />
          <Tip icon="👕" title={intl.formatMessage({ id: 'companion.how4Title' })} body={intl.formatMessage({ id: 'companion.how4Body' })} to="/world" />
        </div>
      </Section>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2.5 mt-6">
        <Stat label={intl.formatMessage({ id: 'companion.statWordsLearned' })} value={known} />
        <Stat label={intl.formatMessage({ id: 'companion.statPoints' })} value={points} />
        <Stat label={intl.formatMessage({ id: 'companion.statBestStreak' })} value={best} />
      </div>

      </div>

      {/* Skill tree — tap an unlocked trick to see it */}
      <Section title={intl.formatMessage({ id: 'companion.skills' })}>
        <p className="text-xs text-text-muted -mt-1 mb-2"><FormattedMessage id="companion.skillsHint" /></p>
        <div className="space-y-2">
          {a.skills.map((skill, i) => {
            const need = SKILL_THRESHOLDS[i];
            const unlocked = known >= need;
            return (
              <button
                key={skill.name}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  onTrick(i);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`w-full text-left flex items-start gap-3 p-3 rounded-xl border transition-all ${
                  unlocked ? 'border-accent-cyan/30 bg-accent-cyan/5 hover:bg-accent-cyan/10' : 'border-border bg-bg-tertiary opacity-70 cursor-default'
                }`}
              >
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-xl bg-bg-card">
                  <span className={unlocked ? '' : 'grayscale opacity-60'}>{skill.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold ${unlocked ? 'text-text-primary' : 'text-text-muted'}`}>{skill.name}</span>
                    {unlocked ? (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="text-accent-cyan">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-text-muted">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
                        </svg>
                        <FormattedMessage id="companion.skillNeed" values={{ count: need }} />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-text-muted leading-snug mt-0.5">{skill.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </Section>
      </div>

      <button onClick={onChange} className="mt-8 w-full text-xs font-bold text-text-muted hover:text-text-primary">
        <FormattedMessage id="companion.change" />
      </button>
    </div>
  );
}

// ─── Pieces ─────────────────────────────────────────────────────────

/** `first` heads a desktop column, so it sits flush with the card beside it. */
function Section({ title, children, first }: { title: string; children: ReactNode; first?: boolean }) {
  return (
    <section className={`mt-6 ${first ? 'lg:mt-0' : ''}`}>
      <h2 className="text-sm font-display font-bold text-text-secondary uppercase tracking-wider mb-2.5">{title}</h2>
      {children}
    </section>
  );
}

function Meter({ icon, label, pct, color }: { icon: string; label: string; pct: number; color: string }) {
  return (
    <div className="rounded-xl bg-bg-card/80 border border-border px-2 py-1.5">
      <div className="flex items-center justify-between text-[11px] font-bold text-text-secondary">
        <span>{icon} {label}</span>
        <span className="text-text-muted">{pct}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-bg-tertiary overflow-hidden mt-1">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

const ACTION_CLS = 'relative flex flex-col items-center gap-0.5 rounded-2xl border-[3px] border-border bg-bg-card py-2 tile-lip transition-all hover:-translate-y-0.5 hover:border-border-light active:translate-y-0';

function ActionButton({ icon, label, onClick, badge, dim }: { icon: string; label: string; onClick: () => void; badge?: number; dim?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={`${ACTION_CLS} ${dim ? 'opacity-60' : ''}`}>
      <span className="text-2xl">{icon}</span>
      <span className="text-xs font-bold text-text-primary">{label}</span>
      {badge !== undefined && (
        <span className="absolute -top-2 -right-2 min-w-[1.4rem] h-[1.4rem] px-1 rounded-full bg-accent-cyan text-white text-[11px] font-extrabold flex items-center justify-center">
          {badge}
        </span>
      )}
    </button>
  );
}

function ActionLink({ icon, label, to }: { icon: string; label: string; to: string }) {
  return (
    <Link to={to} className={ACTION_CLS}>
      <span className="text-2xl">{icon}</span>
      <span className="text-xs font-bold text-text-primary">{label}</span>
    </Link>
  );
}

function Chore({ done, icon, label, count, to }: { done: boolean; icon: string; label: string; count?: string; to?: string }) {
  const body = (
    <>
      <span className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-xs font-bold border-2 ${done ? 'bg-accent-cyan border-accent-cyan text-white' : 'border-border text-transparent'}`}>✓</span>
      <span className="text-base">{icon}</span>
      <span className={`flex-1 text-sm ${done ? 'text-text-muted line-through' : 'text-text-primary'}`}>{label}</span>
      {count && <span className="text-xs font-bold text-text-muted">{count}</span>}
      {to && !done && <span className="text-xs font-bold text-accent-cyan">→</span>}
    </>
  );
  const cls = 'flex items-center gap-2.5 rounded-lg px-1.5 py-1';
  return to && !done
    ? <Link to={to} className={`${cls} hover:bg-bg-tertiary`}>{body}</Link>
    : <div className={cls}>{body}</div>;
}

function Tip({ icon, title, body, to }: { icon: string; title: string; body: string; to?: string }) {
  const inner = (
    <>
      <span className="text-2xl">{icon}</span>
      <p className="text-sm font-bold text-text-primary mt-1">{title}</p>
      <p className="text-xs text-text-muted leading-snug mt-0.5">{body}</p>
    </>
  );
  const cls = 'block rounded-xl border border-border bg-bg-card p-3';
  return to
    ? <Link to={to} className={`${cls} hover:border-border-light`}>{inner}</Link>
    : <div className={cls}>{inner}</div>;
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-bg-card p-3 text-center">
      <div className="text-xl font-display font-extrabold text-text-primary">{value}</div>
      <div className="text-[11px] text-text-muted mt-0.5">{label}</div>
    </div>
  );
}
