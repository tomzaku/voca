import { useEffect, useState, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import type { ActivityKind, WorldActivity, WorldSkill } from '../../game/features';
import { playSelect } from '../../lib/sfx';
import { HudCenter, PixelButton, PixelIcon, type PixelIconName } from './pixel';
import { OnlineStatus } from './OnlineStatus';

// What a skill's keeper offers, laid out like a game's menu: a tab for each
// kind — Learn (battle the creeps), Practice (face the boss), Tools — a cursor
// down that tab's activities, and the highlighted one described beside it
// (what it is, where it's played, where you stand in it), so you know what a
// choice is before you make it. Tools are here too, not up in the skill bar:
// Back from any activity comes to this menu.
//
// Keys: every option keeps its number key, in reading order across the tabs;
// ↑↓ move, ←→ change tab, Enter plays. A click or tap plays at once — on a
// phone there's no hover to read the panel by, so each row carries its own
// line instead.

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
  // Reading order = number keys: Learn first, then Practice, then Tools.
  const ordered = kinds.flatMap(({ kind }) => skill.activities.filter((a) => a.kind === kind));
  const [sel, setSel] = useState(0);
  const current = ordered[Math.min(sel, ordered.length - 1)];
  const tab = kinds.find((k) => k.kind === current?.kind) ?? kinds[0];
  const list = ordered.filter((a) => a.kind === tab?.kind);

  const pick = (a: WorldActivity) => { playSelect(); onPick(a); };
  const select = (a: WorldActivity) => setSel(ordered.indexOf(a));
  const toTab = (kind: ActivityKind) => setSel(ordered.findIndex((a) => a.kind === kind));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const byNumber = ordered[Number(e.key) - 1];
      if (byNumber) { e.preventDefault(); pick(byNumber); return; }
      if (!current || !tab) return;
      if (e.key === 'Enter') { e.preventDefault(); pick(current); return; }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        const i = list.indexOf(current) + (e.key === 'ArrowDown' ? 1 : -1);
        select(list[(i + list.length) % list.length]);
      }
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && kinds.length > 1) {
        e.preventDefault();
        const i = kinds.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : -1);
        toTab(kinds[(i + kinds.length) % kinds.length].kind);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!current || !tab) return null;
  const color = (k: ActivityKind) => KINDS.find((x) => x.kind === k)!.color;

  return (
    <HudCenter wide>
      <div className="flex flex-wrap items-center gap-3 pb-3 mb-3 border-b-2 border-[#4a3a2b]">
        <span className="px-inset px-notch w-12 h-12 flex items-center justify-center text-[24px] shrink-0">{skill.emoji}</span>
        <div className="min-w-0">
          <p className="px-title !text-[20px] text-[var(--px-gold)]"><FormattedMessage id={skill.nameId} /></p>
          <p className="text-[14px] text-[var(--px-muted)]"><FormattedMessage id="world.menuChoose" /></p>
        </div>
        {kinds.length > 1 && (
          <div role="tablist" className="flex gap-1 w-full sm:w-auto sm:ml-auto">
            {kinds.map(({ kind, icon }) => (
              <button
                key={kind}
                role="tab"
                aria-selected={kind === tab.kind}
                onClick={() => toTab(kind)}
                className={`px-menu-tab px-notch px-title !text-[13px] flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 pt-1.5 pb-2 ${kind === tab.kind ? 'is-on' : ''}`}
                style={{ '--c': color(kind) } as React.CSSProperties}
              >
                <PixelIcon name={icon} size={2} /> <FormattedMessage id={`world.kind${KIND_KEY[kind]}`} />
              </button>
            ))}
          </div>
        )}
      </div>
      {/* Your own menu (the portrait): whether you're online, too. */}
      {skill.id === 'you' && <OnlineStatus />}
      <p className="text-[13px] text-[var(--px-muted)] mb-2"><FormattedMessage id={`world.kind${KIND_KEY[tab.kind]}Blurb`} /></p>

      <div className="grid sm:grid-cols-2 gap-3">
        <div role="tabpanel" className="grid gap-1.5 content-start sm:pl-5">
          {list.map((a, i) => {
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
                className="px-pick px-notch px-menu-row relative w-full text-left px-2.5 py-2 flex items-center gap-2.5"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <span className="px-title !text-[11px] text-[var(--px-gold)] bg-[#0d0a08] px-1.5 py-0.5 shrink-0">{ordered.indexOf(a) + 1}</span>
                <span className="text-[19px] leading-none shrink-0">{a.emoji}</span>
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

        <div key={current.id} className="hidden sm:flex px-inset px-notch p-4 flex-col gap-2 px-in-side" aria-live="polite">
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
          <PixelButton className="mt-auto self-start px-menu-play" onClick={() => pick(current)}>
            ▶ <FormattedMessage id="world.play" />
          </PixelButton>
        </div>
      </div>

      <p className="hidden sm:flex justify-center gap-4 mt-3 px-title !text-[11px] text-[var(--px-muted)]">
        <span><kbd className="px-menu-key">↑↓</kbd> <FormattedMessage id="world.menuKeysMove" /></span>
        {kinds.length > 1 && <span><kbd className="px-menu-key">←→</kbd> <FormattedMessage id="world.menuKeysTabs" /></span>}
        <span><kbd className="px-menu-key">↵</kbd> <FormattedMessage id="world.play" /></span>
      </p>
    </HudCenter>
  );
}
