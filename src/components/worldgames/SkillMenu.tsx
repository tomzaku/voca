import { useEffect, useState, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import type { ActivityKind, WorldActivity, WorldSkill } from '../../game/features';
import { playSelect } from '../../lib/sfx';
import { HudCenter, PixelButton, PixelIcon, type PixelIconName } from './pixel';
import { OnlineStatus } from './OnlineStatus';

// What a skill's keeper offers, laid out like a game's menu: every activity in
// one list, grouped the way a game would — Learn (battle the creeps), Practice
// (face the boss), Tools — with a cursor down it and the highlighted one
// described beside it (what it is, where it's played, where you stand in it),
// so you know what a choice is before you make it. One list, not tabs: a tab
// you never think to open hides everything behind it. Tools are here too, not
// up in the skill bar: Back from any activity comes to this menu.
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

export function SkillMenu({ skill, onPick, badges = {} }: {
  skill: WorldSkill;
  onPick: (a: WorldActivity) => void;
  /** Where you stand in an activity ("265 due"), shown on its row and in the panel. */
  badges?: Record<string, ReactNode>;
}) {
  const intl = useIntl();
  const kinds = KINDS.filter(({ kind }) => skill.activities.some((a) => a.kind === kind));
  // Reading order = number keys = ↑↓ order: Learn first, then Practice, then Tools.
  const ordered = kinds.flatMap(({ kind }) => skill.activities.filter((a) => a.kind === kind));
  const [sel, setSel] = useState(0);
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
    <HudCenter wide>
      <div className="flex items-center gap-3 pb-3 mb-3 border-b-2 border-[#4a3a2b]">
        <span className="px-inset px-notch w-12 h-12 flex items-center justify-center text-[24px] shrink-0">{skill.emoji}</span>
        <div className="min-w-0">
          <p className="px-title !text-[20px] text-[var(--px-gold)]"><FormattedMessage id={skill.nameId} /></p>
          <p className="text-[14px] text-[var(--px-muted)]"><FormattedMessage id="world.menuChoose" /></p>
        </div>
      </div>
      {/* Your own menu (the portrait): whether you're online, too. */}
      {skill.id === 'you' && <OnlineStatus />}

      <div className="grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
        <div className="min-w-0 flex flex-col gap-2.5 sm:pl-5">
          {kinds.map(({ kind, icon }) => (
            <section key={kind}>
              <p className="flex items-baseline gap-2 mb-1">
                <span className="px-title !text-[13px] flex items-center gap-1.5" style={{ color: color(kind) }}>
                  <PixelIcon name={icon} size={2} /> <FormattedMessage id={`world.kind${KIND_KEY[kind]}`} />
                </span>
                <span className="min-w-0 text-[12px] text-[var(--px-muted)] truncate"><FormattedMessage id={`world.kind${KIND_KEY[kind]}Blurb`} /></span>
              </p>
              <div className="flex flex-col gap-1.5">
                {ordered.filter((a) => a.kind === kind).map((a) => {
                  const n = ordered.indexOf(a);
                  const on = a === current;
                  // The cursor sits outside the row: a row's notched corners clip whatever overhangs it.
                  return (
                    <div key={a.id} className="relative">
                      {on && <span aria-hidden className="px-menu-cursor hidden sm:block absolute -left-5 text-[var(--px-gold)] text-[14px]">▶</span>}
                      <button
                        onClick={() => pick(a)}
                        onMouseEnter={() => select(a)}
                        onFocus={() => select(a)}
                        data-on={on}
                        className="px-pick px-notch px-menu-row relative w-full text-left px-2.5 py-1.5 flex items-center gap-2.5"
                        style={{ animationDelay: `${n * 40}ms` }}
                      >
                        <span className="px-title !text-[11px] text-[var(--px-gold)] bg-[#0d0a08] px-1.5 py-0.5 shrink-0">{n + 1}</span>
                        <span className="text-[18px] leading-none shrink-0">{a.emoji}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block px-title !text-[15px]">{intl.formatMessage({ id: a.nameId })}</span>
                          {/* No hover on a phone, so its row says what the panel would. */}
                          <span className="sm:hidden block text-[13px] text-[var(--px-muted)] leading-snug">{intl.formatMessage({ id: a.blurbId })}</span>
                          <span className="sm:hidden block text-[12px] text-[var(--px-gold)]">{a.place}</span>
                        </span>
                        {badges[a.id] && (
                          <span className="shrink-0 px-notch bg-[#0d0a08] px-2 py-0.5 px-title !text-[11px] text-[var(--px-sky)]">{badges[a.id]}</span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <div className="hidden sm:block">
          <div key={current.id} className="sm:sticky sm:top-0 px-inset px-notch p-4 flex flex-col gap-2 px-in-side" aria-live="polite">
            <div className="flex items-center gap-3">
              <span className="px-hop w-14 h-14 shrink-0 flex items-center justify-center text-[30px] bg-[#0d0a08] shadow-[inset_0_0_0_2px_var(--px-ink),inset_0_0_0_3px_var(--px-trim)]">{current.emoji}</span>
              <div className="min-w-0">
                <p className="px-title !text-[11px]" style={{ color: color(current.kind) }}><FormattedMessage id={`world.kind${KIND_KEY[current.kind]}`} /></p>
                <p className="px-title !text-[20px]">{intl.formatMessage({ id: current.nameId })}</p>
              </div>
            </div>
            <p className="text-[15px] leading-snug">{intl.formatMessage({ id: current.blurbId })}</p>
            <p className="text-[13px] font-bold text-[var(--px-gold)]">◆ {current.place}</p>
            {badges[current.id] && (
              <span className="self-start px-notch bg-[#0d0a08] px-2 py-0.5 px-title !text-[12px] text-[var(--px-sky)]">{badges[current.id]}</span>
            )}
            <PixelButton className="mt-2 self-start px-menu-play" onClick={() => pick(current)}>
              ▶ <FormattedMessage id="world.play" />
            </PixelButton>
          </div>
        </div>
      </div>

      <p className="hidden sm:flex justify-center gap-4 mt-3 px-title !text-[11px] text-[var(--px-muted)]">
        <span><kbd className="px-menu-key">↑↓</kbd> <FormattedMessage id="world.menuKeysMove" /></span>
        <span><kbd className="px-menu-key">↵</kbd> <FormattedMessage id="world.play" /></span>
      </p>
    </HudCenter>
  );
}
