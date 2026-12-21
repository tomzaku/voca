import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import type { ActivityKind, WorldActivity, WorldSkill } from '../../game/features';
import { playSelect } from '../../lib/sfx';
import { HudCenter, PixelButton, PixelIcon, type PixelIconName } from './pixel';
import { loadMenuMemory, starsFor, type ActivityRecord } from './menuMemory';
import { OnlineStatus } from './OnlineStatus';

// What a skill's keeper offers, laid out like a game's menu: every activity in
// one list, grouped the way a game would — Learn (battle the creeps), Practice
// (face the boss), Tools — with a cursor down it and the highlighted one
// described beside it (what it is, where it's played, where you stand in it),
// so you know what a choice is before you make it. One list, not tabs: a tab
// you never think to open hides everything behind it. Tools are here too, not
// up in the skill bar: Back from any activity comes to this menu.
//
// It's drawn in the HUD's ink panel: the skill's mark in a gold ring over its
// name, each line a bare row with its number key, the chosen one marked by a
// lit gold gem — the same choice list a keeper's dialogue uses.
//
// Each line says where you stand: the keeper's note ("265 due"), your stars
// from the best round on this device, or New if you've never opened it. The
// cursor starts on the activity you've just come back from, or else on the
// keeper's suggestion, which is marked.
//
// Keys: every option has its number key, in reading order; ↑↓ move, Enter
// plays. A click or tap plays at once — on a phone there's no hover to read the
// panel by, so each row carries its own line instead.

const KINDS: { kind: ActivityKind; icon: PixelIconName; color: string }[] = [
  { kind: 'learn', icon: 'sword', color: 'var(--px-jade)' },
  { kind: 'practice', icon: 'skull', color: 'var(--px-bad)' },
  { kind: 'tool', icon: 'search', color: 'var(--px-sky)' },
];
const KIND_KEY: Record<ActivityKind, string> = { learn: 'Learn', practice: 'Practice', tool: 'Tool' };
/** The skill's mark, in the gold ring over its name. */
export const SKILL_ICON: Record<string, PixelIconName> = { vocabulary: 'book', speaking: 'mic', listening: 'speaker', writing: 'pencil', grammar: 'scroll', you: 'paw' };

/** An activity's pixel icon, or its emoji until it has one. */
export function Mark({ a, size }: { a: WorldActivity; size: number }) {
  return a.icon
    ? <PixelIcon name={a.icon as PixelIconName} size={size} />
    : <span className="leading-none" style={{ fontSize: size * 8 }}>{a.emoji}</span>;
}

export function SkillMenu({ skill, onPick, badges = {}, suggested, start, onClose }: {
  skill: WorldSkill;
  onPick: (a: WorldActivity) => void;
  /** Where you stand in an activity ("265 due"), shown on its row and in the panel. */
  badges?: Record<string, ReactNode>;
  /** The activity the keeper would pick next. */
  suggested?: string;
  /** Where the cursor starts: the activity you've just left. */
  start?: string;
  /** Leaving the keeper: the close button in the menu's corner. */
  onClose?: () => void;
}) {
  const intl = useIntl();
  const kinds = KINDS.filter(({ kind }) => skill.activities.some((a) => a.kind === kind));
  // Reading order = number keys = ↑↓ order: Learn first, then Practice, then Tools.
  const ordered = kinds.flatMap(({ kind }) => skill.activities.filter((a) => a.kind === kind));
  const [sel, setSel] = useState(() => {
    const at = (id?: string) => (id ? ordered.findIndex((a) => a.id === id) : -1);
    return Math.max(0, at(start) >= 0 ? at(start) : at(suggested));
  });
  const [memory] = useState(loadMenuMemory);
  const current = ordered[Math.min(sel, ordered.length - 1)];

  const pick = (a: WorldActivity) => { playSelect(); onPick(a); };
  const select = (a: WorldActivity) => setSel(ordered.indexOf(a));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const byNumber = ordered[Number(e.key) - 1];
      if (byNumber) { e.preventDefault(); pick(byNumber); return; }
      if (!current) return;
      if (e.key === 'Enter') { e.preventDefault(); pick(current); return; }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        const i = ordered.indexOf(current) + (e.key === 'ArrowDown' ? 1 : -1);
        select(ordered[(i + ordered.length) % ordered.length]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!current) return null;
  const color = (k: ActivityKind) => KINDS.find((x) => x.kind === k)!.color;

  return (
    <HudCenter wide onClose={onClose} closeLabel={intl.formatMessage({ id: 'world.close' })}>
      <div className="flex flex-col items-center text-center pt-1 pb-4">
        <span className="w-12 h-12 mb-2 rounded-full flex items-center justify-center text-[var(--px-gold)] bg-[radial-gradient(circle_at_50%_35%,#3a4670,#161b2e)] shadow-[0_0_0_2px_rgba(244,207,122,0.8),0_4px_12px_rgba(0,0,0,0.4)]">
          {SKILL_ICON[skill.id] ? <PixelIcon name={SKILL_ICON[skill.id]} size={3} /> : <span className="text-[22px]">{skill.emoji}</span>}
        </span>
        <p className="text-[24px] font-extrabold leading-tight"><FormattedMessage id={skill.nameId} /></p>
        <p className="text-[14px] text-[var(--px-muted)]"><FormattedMessage id="world.menuChoose" /></p>
      </div>
      {/* Your own menu (the portrait): whether you're online, too. */}
      {skill.id === 'you' && <OnlineStatus />}

      <div className="grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4">
        <div className="min-w-0 flex flex-col gap-3">
          {kinds.map(({ kind, icon }) => (
            <section key={kind}>
              <p className="flex items-baseline gap-2 mb-1 px-1">
                <span className="text-[12px] font-bold uppercase tracking-[0.14em] flex items-center gap-1.5" style={{ color: color(kind) }}>
                  <PixelIcon name={icon} size={2} /> <FormattedMessage id={`world.kind${KIND_KEY[kind]}`} />
                </span>
                <span className="min-w-0 text-[12px] text-[var(--px-muted)] truncate"><FormattedMessage id={`world.kind${KIND_KEY[kind]}Blurb`} /></span>
              </p>
              <div className="flex flex-col gap-0.5">
                {ordered.filter((a) => a.kind === kind).map((a) => {
                  const n = ordered.indexOf(a);
                  const on = a === current;
                  return (
                    <button
                      key={a.id}
                      onClick={() => pick(a)}
                      onMouseEnter={() => select(a)}
                      onFocus={() => select(a)}
                      data-on={on}
                      className="px-choice px-menu-row w-full text-left px-3 py-2"
                      style={{ animationDelay: `${n * 30}ms` }}
                    >
                      <span className="px-gem" />
                      <span className="w-5 flex justify-center shrink-0 text-[var(--px-muted)]"><Mark a={a} size={2} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[15px] font-semibold leading-tight">{intl.formatMessage({ id: a.nameId })}</span>
                          {a.id === suggested && <SuggestedMark />}
                        </span>
                        {/* No hover on a phone, so its row says what the panel would. */}
                        <span className="sm:hidden block text-[13px] text-[var(--px-muted)] leading-snug">{intl.formatMessage({ id: a.blurbId })}</span>
                        <span className="sm:hidden block text-[12px] text-[var(--px-gold)]">{a.place}</span>
                      </span>
                      <Standing badge={badges[a.id]} record={memory[a.id]} />
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <div className="hidden sm:block">
          <div key={current.id} className="sm:sticky sm:top-0 px-inset px-notch relative p-4 flex flex-col gap-2 px-in-side" aria-live="polite">
            <span aria-hidden className="absolute top-4 right-4 w-11 h-11 rounded-full flex items-center justify-center bg-white/5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.15)]" style={{ color: color(current.kind) }}><Mark a={current} size={3} /></span>
            <div className="min-w-0 pr-12">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: color(current.kind) }}><FormattedMessage id={`world.kind${KIND_KEY[current.kind]}`} /></p>
              <p className="text-[20px] font-bold leading-tight">{intl.formatMessage({ id: current.nameId })}</p>
              {current.id === suggested && <span className="inline-block mt-1"><SuggestedMark /></span>}
            </div>
            <p className="text-[15px] leading-snug text-[#dfe3ef]">{intl.formatMessage({ id: current.blurbId })}</p>
            <p className="text-[13px] text-[var(--px-gold)] flex items-center gap-1.5"><PixelIcon name="gate" size={2} /> {current.place}</p>
            {badges[current.id] && <span className="self-start px-badge" style={{ '--tone': 'var(--px-jade)' } as CSSProperties}>{badges[current.id]}</span>}
            <PlayRecord record={memory[current.id]} />
            <PixelButton className="mt-2 self-start" onClick={() => pick(current)}>
              <PixelIcon name="play" size={2} /> <FormattedMessage id="world.play" />
            </PixelButton>
          </div>
        </div>
      </div>

      <p className="hidden pointer-fine:flex justify-center gap-4 mt-4 text-[12px] text-[var(--px-muted)]">
        <span><kbd className="px-menu-key">1–{ordered.length}</kbd> <kbd className="px-menu-key">↑↓</kbd> <FormattedMessage id="world.menuKeysMove" /></span>
        <span><kbd className="px-menu-key">↵</kbd> <FormattedMessage id="world.play" /></span>
      </p>
    </HudCenter>
  );
}

/** The keeper's pick, as a small gold pill. */
function SuggestedMark() {
  return <span className="px-badge !text-[11px]"><FormattedMessage id="world.menuSuggested" /></span>;
}

/** Three stars, inked in for each one earned. */
function Stars({ count }: { count: number }) {
  const intl = useIntl();
  return (
    <span className="flex gap-px" role="img" aria-label={intl.formatMessage({ id: 'world.menuStars' }, { count })}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < count ? 'text-[var(--px-gold)]' : 'text-[var(--px-muted)] opacity-30'}><PixelIcon name="star" size={2} /></span>
      ))}
    </span>
  );
}

/** A line's right side: the keeper's note, your stars, or New. */
function Standing({ badge, record }: { badge?: ReactNode; record?: ActivityRecord }) {
  const stars = starsFor(record?.best);
  return (
    <span className="shrink-0 flex flex-col items-end gap-1">
      {badge && <span className="px-badge" style={{ '--tone': 'var(--px-jade)' } as CSSProperties}>{badge}</span>}
      {stars > 0 && <Stars count={stars} />}
      {!badge && !record && (
        <span className="px-badge !text-[11px]" style={{ '--tone': 'var(--px-bad)' } as CSSProperties}><FormattedMessage id="world.menuNew" /></span>
      )}
    </span>
  );
}

/** In the panel: best round, how often, how long ago. */
function PlayRecord({ record }: { record?: ActivityRecord }) {
  const intl = useIntl();
  if (!record) return <p className="text-[13px] text-[var(--px-muted)]"><FormattedMessage id="world.menuNotTried" /></p>;
  const days = Math.round((record.lastAt - Date.now()) / 86_400_000);
  const parts = [
    record.best && intl.formatMessage({ id: 'world.menuBest' }, { ...record.best }),
    intl.formatMessage({ id: 'world.menuPlays' }, { count: record.plays }),
    intl.formatRelativeTime(days, 'day', { numeric: 'auto' }),
  ].filter(Boolean);
  return (
    <p className="flex items-center gap-2 text-[13px] text-[var(--px-muted)]">
      {record.best && <Stars count={starsFor(record.best)} />}
      <span>{parts.join(' · ')}</span>
    </p>
  );
}
