import { useEffect, useState, type ReactNode } from 'react';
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
// It's drawn as a court edict on old paper (HudCenter scroll): the skill's
// name as the edict's title under its red seal, each line of the menu in ink
// with its number in a small seal, the chosen line marked in vermilion.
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
/** The skill's mark in its title seal. */
export const SKILL_ICON: Record<string, PixelIconName> = { vocabulary: 'book', speaking: 'mic', listening: 'speaker', writing: 'pencil', grammar: 'scroll', you: 'paw' };

/** An activity's pixel icon, or its emoji until it has one. */
export function Mark({ a, size }: { a: WorldActivity; size: number }) {
  return a.icon
    ? <PixelIcon name={a.icon as PixelIconName} size={size} />
    : <span className="leading-none" style={{ fontSize: size * 8 }}>{a.emoji}</span>;
}

export function SkillMenu({ skill, onPick, badges = {}, suggested, start }: {
  skill: WorldSkill;
  onPick: (a: WorldActivity) => void;
  /** Where you stand in an activity ("265 due"), shown on its row and in the panel. */
  badges?: Record<string, ReactNode>;
  /** The activity the keeper would pick next. */
  suggested?: string;
  /** Where the cursor starts: the activity you've just left. */
  start?: string;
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
    <HudCenter wide scroll>
      <div className="flex flex-col items-center text-center pt-2">
        <span className="px-seal w-12 h-12 mb-2">
          {SKILL_ICON[skill.id] ? <PixelIcon name={SKILL_ICON[skill.id]} size={3} /> : <span className="text-[22px]">{skill.emoji}</span>}
        </span>
        <p className="px-edict !text-[26px] leading-tight text-[var(--seal)]"><FormattedMessage id={skill.nameId} /></p>
        <p className="px-edict !font-normal italic text-[14px] text-[var(--px-muted)]"><FormattedMessage id="world.menuChoose" /></p>
        <div className="px-edict-rule" aria-hidden />
      </div>
      {/* Your own menu (the portrait): whether you're online, too. */}
      {skill.id === 'you' && <OnlineStatus />}

      <div className="grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4">
        <div className="min-w-0 flex flex-col gap-3 sm:pl-5">
          {kinds.map(({ kind, icon }) => (
            <section key={kind}>
              <p className="flex items-baseline gap-2 mb-1">
                <span className="px-title !text-[13px] flex items-center gap-1.5" style={{ color: color(kind) }}>
                  <PixelIcon name={icon} size={2} /> <FormattedMessage id={`world.kind${KIND_KEY[kind]}`} />
                </span>
                <span className="min-w-0 px-edict !font-normal italic text-[12px] text-[var(--px-muted)] truncate"><FormattedMessage id={`world.kind${KIND_KEY[kind]}Blurb`} /></span>
              </p>
              <div className="flex flex-col">
                {ordered.filter((a) => a.kind === kind).map((a) => {
                  const n = ordered.indexOf(a);
                  const on = a === current;
                  return (
                    <div key={a.id} className="relative">
                      {on && <span aria-hidden className="px-menu-cursor hidden sm:block absolute -left-5 !mt-[-9px] text-[var(--seal)]"><PixelIcon name="lantern" size={2} /></span>}
                      <button
                        onClick={() => pick(a)}
                        onMouseEnter={() => select(a)}
                        onFocus={() => select(a)}
                        data-on={on}
                        className="px-edict-row px-menu-row relative w-full text-left px-2 py-2 flex items-center gap-2.5"
                        style={{ animationDelay: `${n * 40}ms` }}
                      >
                        <span className="px-seal w-5 h-5 text-[12px] shrink-0">{n + 1}</span>
                        <span className="w-5 flex justify-center shrink-0 text-[var(--px-muted)]"><Mark a={a} size={2} /></span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-edict text-[16px] leading-tight">{intl.formatMessage({ id: a.nameId })}</span>
                            {a.id === suggested && <SuggestedMark />}
                          </span>
                          {/* No hover on a phone, so its row says what the panel would. */}
                          <span className="sm:hidden block text-[13px] text-[var(--px-muted)] leading-snug">{intl.formatMessage({ id: a.blurbId })}</span>
                          <span className="sm:hidden block px-edict !font-normal italic text-[12px] text-[var(--seal)]">{a.place}</span>
                        </span>
                        <Standing badge={badges[a.id]} record={memory[a.id]} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <div className="hidden sm:block">
          <div key={current.id} className="sm:sticky sm:top-0 px-edict-slip relative p-4 flex flex-col gap-2 px-in-side" aria-live="polite">
            <span aria-hidden className="px-stamp px-seal absolute top-3 right-3 w-11 h-11"><Mark a={current} size={3} /></span>
            <div className="min-w-0 pr-12">
              <p className="px-title !text-[11px]" style={{ color: color(current.kind) }}><FormattedMessage id={`world.kind${KIND_KEY[current.kind]}`} /></p>
              <p className="px-edict text-[21px] leading-tight">{intl.formatMessage({ id: current.nameId })}</p>
              {current.id === suggested && <span className="inline-block mt-1"><SuggestedMark /></span>}
            </div>
            <p className="text-[15px] leading-snug">{intl.formatMessage({ id: current.blurbId })}</p>
            <p className="px-edict !font-normal italic text-[14px] text-[var(--seal)] flex items-center gap-1.5"><PixelIcon name="gate" size={2} /> {current.place}</p>
            {badges[current.id] && (
              <span className="self-start px-edict-badge px-2 py-1 text-[13px] leading-none">{badges[current.id]}</span>
            )}
            <PlayRecord record={memory[current.id]} />
            <PixelButton tone="red" className="mt-2 self-start px-menu-play" onClick={() => pick(current)}>
              <PixelIcon name="play" size={2} /> <FormattedMessage id="world.play" />
            </PixelButton>
          </div>
        </div>
      </div>

      <p className="hidden sm:flex justify-center gap-4 mt-4 px-title !text-[11px] text-[var(--px-muted)]">
        <span><kbd className="px-menu-key">↑↓</kbd> <FormattedMessage id="world.menuKeysMove" /></span>
        <span><kbd className="px-menu-key">↵</kbd> <FormattedMessage id="world.play" /></span>
      </p>
    </HudCenter>
  );
}

/** The keeper's pick, as a small red stamp. */
function SuggestedMark() {
  return (
    <span className="px-seal px-1.5 py-[3px] text-[11px] leading-none tracking-wide uppercase">
      <FormattedMessage id="world.menuSuggested" />
    </span>
  );
}

/** Three stars, inked in for each one earned. */
function Stars({ count }: { count: number }) {
  const intl = useIntl();
  return (
    <span className="flex gap-px" role="img" aria-label={intl.formatMessage({ id: 'world.menuStars' }, { count })}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < count ? 'text-[var(--seal)]' : 'text-[var(--px-muted)] opacity-30'}><PixelIcon name="star" size={2} /></span>
      ))}
    </span>
  );
}

/** A line's right side: the keeper's note, your stars, or New. */
function Standing({ badge, record }: { badge?: ReactNode; record?: ActivityRecord }) {
  const stars = starsFor(record?.best);
  return (
    <span className="shrink-0 flex flex-col items-end gap-1">
      {badge && <span className="px-edict-badge px-1.5 py-0.5 text-[12px] leading-none">{badge}</span>}
      {stars > 0 && <Stars count={stars} />}
      {!badge && !record && (
        <span className="px-edict-badge px-1.5 py-0.5 text-[11px] leading-none uppercase"><FormattedMessage id="world.menuNew" /></span>
      )}
    </span>
  );
}

/** In the panel: best round, how often, how long ago. */
function PlayRecord({ record }: { record?: ActivityRecord }) {
  const intl = useIntl();
  if (!record) return <p className="px-edict !font-normal italic text-[13px] text-[var(--px-muted)]"><FormattedMessage id="world.menuNotTried" /></p>;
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
