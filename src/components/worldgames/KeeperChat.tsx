import type { ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { SKILLS } from '../../game/features';
import { KEEPER_DRESS, keeperSpriteRow } from '../../game/keeperLooks';
import { keeperLookFor } from '../../game/textures';
import { DEFAULT_LOOK } from '../../game/wardrobe';
import { useCompanion } from '../../hooks/useCompanion';
import { Portrait, useTypedLine } from './KeeperDialog';
import { KEEPERS } from './keepers';
import { LookSprite } from './LookSprite';
import { HudClose } from './pixel';
import { useChromeClose, useChromeSlot } from './pixel/ActivityChrome';

// A question as a chat with the skill's keeper: what they say (the question,
// and what they hand you with it) is their bubble on the left under their
// name; your reply is yours on the right, tinted jade — so it's never in
// doubt who a box belongs to. Portraits stand beside the bubbles where
// there's room; on a phone the name tags and the sides carry it. You leave
// by the close button on the keeper's box. Docked to
// the bottom of the room, scrolling as one column if the screen is short.

export function KeeperChat({ skill, name, caption, line, shows, reply, onClose, closeLabel }: {
  /** Whose question it is (SKILLS in src/game/features.ts). */
  skill: string;
  /** Who's speaking, when the keeper is playing a part (a waiter, the
   *  examiner): their name tag reads this instead of the keeper's own. */
  name?: ReactNode;
  /** A small heading in their bubble: what's being asked, how far along. */
  caption?: ReactNode;
  /** What they say, typing itself out. */
  line?: string;
  /** What they hand you with it: a clip to play, a picture, the clue. */
  shows?: ReactNode;
  /** Your side: the answers, the field to type in, the mic. */
  reply: ReactNode;
  /** What the close button on their box does. Every chat has one — it's how
   *  you leave, in place of a Back at the top of the screen — and by default
   *  it leaves the activity; a screen inside another (a script, opened from
   *  the list of them) closes back to that instead. */
  onClose?: () => void;
  closeLabel?: string;
}) {
  const keeper = KEEPERS[skill];
  const intl = useIntl();
  const leave = useChromeClose();
  const close = onClose ?? leave;
  const closeTitle = closeLabel ?? intl.formatMessage({ id: 'world.close' });
  const typed = useTypedLine(line ?? '');
  const dress = useCompanion((s) => s.dress) ?? DEFAULT_LOOK;
  // Tops out under the room's name (.px-room-title, pinned at 15% of the
  // room and about 4rem tall), so a tall chat scrolls rather than run
  // beneath it. KeeperPanel uses the same cap.
  return (
    <div className="px absolute bottom-2 left-1/2 -translate-x-1/2 w-[min(760px,calc(100%-1rem))] max-h-[calc(85%-6rem)] overflow-y-auto pointer-events-auto px-in-up flex flex-col gap-3 pt-2">
      <div className="flex items-start gap-3 pr-6 sm:pr-16">
        <span className="max-sm:hidden mt-5">
          <Portrait look={keeperLookFor(SKILLS.findIndex((s) => s.id === skill))} dress={KEEPER_DRESS[skill]} sprite={keeperSpriteRow(skill)} />
        </span>
        <div className="min-w-0 flex-1 flex flex-col items-start">
          {(name || keeper) && <span className="px-nametag relative z-10 ml-3 -mb-2.5">{name ?? <FormattedMessage id={keeper.nameId} />}</span>}
          <div className="relative w-full px-notch px-frame px-4 pt-5 pb-3.5" onClick={() => typed.typing && typed.finish()}>
            {close && <HudClose onClick={close} label={closeTitle} />}
            {caption && <p className={`mb-1.5 ${close ? 'pr-9' : ''} text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--px-muted)]`}>{caption}</p>}
            {/* The untyped rest holds its place, so the bubble doesn't grow as it types. */}
            {line && (
              <p className={`text-[17px] sm:text-[18px] leading-relaxed text-[#f6f1e6] ${close && !caption ? 'pr-9' : ''}`}>
                {line.slice(0, typed.shown)}<span className="opacity-0">{line.slice(typed.shown)}</span>
              </p>
            )}
            {shows && <div className={line ? 'mt-3 pt-3 border-t border-dashed border-white/15' : ''}>{shows}</div>}
          </div>
        </div>
      </div>
      <div className="flex items-start justify-end gap-3 pl-6 sm:pl-16">
        <div className="min-w-0 flex-1 flex flex-col items-end">
          <span className="px-nametag relative z-10 mr-3 -mb-2.5 !bg-[var(--px-jade)] !text-[#062a25]"><FormattedMessage id="world.askYou" /></span>
          <div className="w-full px-notch px-frame px-2.5 pt-5 pb-2.5 !bg-[linear-gradient(180deg,rgba(22,58,60,0.92),rgba(10,30,34,0.9))]">{reply}</div>
        </div>
        <span className="max-sm:hidden mt-5 shrink-0 w-[4.5rem] h-[4.5rem] rounded-full flex items-end justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_35%,#3a4670,#161b2e)] shadow-[0_0_0_2px_var(--px-jade)]">
          <LookSprite look={dress} scale={3} />
        </span>
      </div>
    </div>
  );
}

/** A caption's two halves — what's asked, and where you are in it. */
export function ChatCaption({ label, aside }: { label?: ReactNode; aside?: ReactNode }) {
  return (
    <>
      {label && <span className="text-[var(--px-accent)]">{label}</span>}
      {label && aside && <span className="mx-2 text-white/40">·</span>}
      {aside && <span className="tracking-[0.08em]">{aside}</span>}
    </>
  );
}

/** Your answers to pick from, the same cards in every keeper's chat (HudSlot
 *  children): side by side where there's room, stacked on a phone — or
 *  always two across (`compact`) when each is a word or two. */
export function ChatAnswers({ children, compact = false }: { children: ReactNode; compact?: boolean }) {
  return <div className={`grid gap-2 ${compact ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>{children}</div>;
}

/** Your side when it's more than cards — a field, a mic, buttons — spaced
 *  the same everywhere. */
export function ChatReply({ children }: { children: ReactNode }) {
  return <div className="space-y-3 px-1 pb-1">{children}</div>;
}

/** A keeper's screen that isn't a question and answer — a list to manage,
 *  settings, a chart to browse — in the same dress as their chat: their name
 *  tag, the same ink-glass box, and the close button in its corner in place
 *  of a Back. Docked to the bottom of the room like the chat (the default),
 *  or down the right-hand side (`side`) when the room needs to stay in view
 *  beside it — a wardrobe beside the character it dresses. `footer` stays
 *  put under the scrolling body: the one action the screen ends on. */
export function KeeperPanel({ skill, name, title, aside, side = false, footer, onClose, closeLabel, children }: {
  skill: string;
  /** Who's speaking, when it isn't the keeper themself. */
  name?: ReactNode;
  /** The panel's heading, in the caption style of a chat. */
  title?: ReactNode;
  /** Beside the title: a count, where you are. */
  aside?: ReactNode;
  side?: boolean;
  footer?: ReactNode;
  /** What the close button does; by default it leaves the activity. */
  onClose?: () => void;
  closeLabel?: string;
  children: ReactNode;
}) {
  const keeper = KEEPERS[skill];
  const intl = useIntl();
  const leave = useChromeClose();
  const close = onClose ?? leave;
  const closeTitle = closeLabel ?? intl.formatMessage({ id: 'world.close' });
  // The activity's tabs, if it has any (Back is left out: this box closes).
  const chrome = useChromeSlot();
  const box = (
    <div className={`flex flex-col items-start min-h-0 ${side ? 'h-full' : ''}`}>
      {(name || keeper) && <span className="px-nametag relative z-10 ml-3 -mb-2.5 shrink-0">{name ?? <FormattedMessage id={keeper.nameId} />}</span>}
      <div className={`relative w-full min-h-0 flex flex-col px-notch px-frame pt-5 ${side ? 'flex-1' : ''}`}>
        {close && <HudClose onClick={close} label={closeTitle} />}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-3.5">
          {chrome}
          {(title || aside) && (
            <p className={`mb-3 ${close ? 'pr-9' : ''} text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--px-muted)]`}>
              <ChatCaption label={title} aside={aside} />
            </p>
          )}
          {children}
        </div>
        {footer && <div className="shrink-0 px-4 pb-4 pt-1">{footer}</div>}
      </div>
    </div>
  );
  if (side) {
    return (
      <div className="px absolute top-[3.75rem] right-2 bottom-2 w-[min(380px,calc(100%-1rem))] pointer-events-auto px-in-side pt-2">
        {box}
      </div>
    );
  }
  // Each level is min-h-0 so a long body scrolls inside the box rather
  // than pushing the box past the top of the room.
  return (
    <div className="px absolute bottom-2 left-1/2 -translate-x-1/2 w-[min(760px,calc(100%-1rem))] max-h-[calc(85%-6rem)] pointer-events-auto px-in-up flex flex-col pt-2">
      <div className="flex gap-3 w-full min-h-0 sm:pr-16">
        <span className="max-sm:hidden mt-5 shrink-0 self-start">
          <Portrait look={keeperLookFor(SKILLS.findIndex((s) => s.id === skill))} dress={KEEPER_DRESS[skill]} sprite={keeperSpriteRow(skill)} />
        </span>
        <div className="min-w-0 flex-1 min-h-0 flex flex-col">{box}</div>
      </div>
    </div>
  );
}
