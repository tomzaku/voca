// The world's UI kit — a game HUD. Every screen inside a building is built
// from these, never from the app's cards and buttons, so the world reads as
// one game. Shared logic (quiz rules, progress) lives in src/lib and
// src/hooks; this folder is only how it looks.
//
// Layout follows strategy-game HUDs: an activity docks to the edges of the
// world (HudTop, HudBanner, HudActionBar, HudSide) and leaves the city
// visible in the middle; HudCenter is for the few screens that need room
// (a match board, a results card). Everything sits below the skill bar the
// world draws across the top while a skill is open.

import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';
import { useIntl } from 'react-intl';
import { PixelIcon, type PixelIconName } from './PixelIcon';
import { useChromeSlot } from './ActivityChrome';
import './pixel.css';

export { PixelIcon, type PixelIconName };

export type PixelTone = 'gold' | 'red' | 'jade' | 'sky' | 'paper' | 'good' | 'bad';

// ── HUD layout ──

/** Top centre: the run's vitals (lives, score, time) — floating over the
 *  room like the world's HUD, outlined rather than boxed. */
export function HudTop({ children }: { children: ReactNode }) {
  // Back and the tabs, if it holds them, sit on the same line — the banner
  // below is placed for a one-line bar.
  const chrome = useChromeSlot(true);
  return (
    // Holding the tabs it needs the room — at 560px they pushed the vitals
    // out entirely — and the vitals keep a floor while the tabs scroll.
    <div className={`px px-out absolute top-[3.75rem] left-1/2 -translate-x-1/2 ${chrome ? 'w-[min(900px,calc(100%-1rem))]' : 'w-[min(560px,calc(100%-1rem))]'} pointer-events-auto px-in-down`}>
      <div className="px-4 py-2">
        {chrome ? <div className="flex items-center gap-3">{chrome}<div className="flex-1 min-w-[150px]">{children}</div></div> : children}
      </div>
    </div>
  );
}

/** Under the top bar: what's being asked — large, in the middle of the
 *  room, on a soft shade rather than in a box, the way a modern RPG puts
 *  the thing that matters centre stage. */
export function HudBanner({ label, aside, children }: { label?: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="px px-out absolute top-[7.25rem] left-1/2 -translate-x-1/2 w-[min(680px,calc(100%-1rem))] pointer-events-auto px-in-down text-center">
      <span aria-hidden className="absolute -inset-x-10 -inset-y-6 -z-10 rounded-[50%] bg-[radial-gradient(closest-side,rgba(8,11,22,0.62),rgba(8,11,22,0.3)_60%,transparent)] pointer-events-none" />
      {(label || aside) && (
        <p className="flex items-center justify-center gap-2.5 mb-2 text-[12px] font-bold uppercase tracking-[0.2em]">
          {label && <span className="text-[var(--px-accent)]">{label}</span>}
          {label && aside && <span className="text-white/40">·</span>}
          {aside && <span className="text-[var(--px-muted)] tracking-[0.08em]">{aside}</span>}
        </p>
      )}
      <div className="text-[21px] sm:text-[25px] font-bold leading-snug [&_button]:[text-shadow:none] flex flex-col items-center">{children}</div>
    </div>
  );
}

/** Bottom centre: the answers, as calm cards in a 2×2 grid (or a pair). */
export function HudActionBar({ children, pair = false }: { children: ReactNode; pair?: boolean }) {
  return (
    <div className={`px absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 ${pair ? 'w-[min(520px,calc(100%-1rem))]' : 'w-[min(760px,calc(100%-1rem))]'} pointer-events-auto px-in-up`}>
      <div className="grid gap-2.5 grid-cols-2">{children}</div>
    </div>
  );
}

/** A wide panel on the right (a role-play's takes), on large screens — the
 *  centre and dock shift left to keep clear of it. */
export const HUD_WIDE_SIDE = 'min(560px,44vw)';

/** Bottom centre, free layout — for inputs and letter tiles rather than slots. */
export function HudDock({ children, besideWide = false }: { children: ReactNode; besideWide?: boolean }) {
  return (
    <div className={`px absolute bottom-2 left-1/2 -translate-x-1/2 w-[min(760px,calc(100%-1rem))] pointer-events-auto px-in-up ${
      besideWide ? 'lg:left-[calc((100%-min(560px,44vw)-0.5rem)/2)] lg:w-[min(760px,calc(100%-min(560px,44vw)-1.5rem))]' : ''
    }`}>
      <div className="px-notch px-frame p-3.5 space-y-3">{children}</div>
    </div>
  );
}

/** One answer in the action bar: its hotkey in a small key, the answer,
 *  and a tick or a cross once it's marked. */
export function HudSlot({ hotkey, state = 'idle', onClick, children }: {
  hotkey: string;
  state?: 'idle' | 'good' | 'bad' | 'dim';
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={state !== 'idle'}
      data-state={state}
      className={`px-slot relative min-h-[60px] px-4 py-3 text-left flex items-center gap-3.5 ${state === 'bad' ? 'px-shake' : ''}`}
    >
      <span className={`shrink-0 w-[26px] h-[26px] rounded-[7px] grid place-items-center text-[13px] font-extrabold [text-shadow:none] ${
        state === 'good' ? 'bg-[var(--px-good)] text-[#08201c]' : state === 'bad' ? 'bg-[var(--px-bad)] text-[#2a0906]' : 'bg-white/10 text-[#cfd5e4] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)]'
      }`}>{hotkey}</span>
      <span className="flex-1 min-w-0 text-[17px] sm:text-[18px] font-semibold leading-tight break-words">{children}</span>
      {state === 'good' && <PixelIcon name="check" size={2} className="shrink-0 text-[var(--px-good)]" />}
      {state === 'bad' && <PixelIcon name="close" size={2} className="shrink-0 text-[var(--px-bad)]" />}
    </button>
  );
}

/** Docked to the right like a shop panel — for setup and long forms. */
export function HudSide({ title, footer, children }: { title: ReactNode; footer?: ReactNode; children: ReactNode }) {
  const chrome = useChromeSlot();
  return (
    <div className="px absolute top-[3.75rem] right-2 bottom-2 w-[min(380px,calc(100%-1rem))] pointer-events-auto px-in-side">
      <div className="px-notch px-frame h-full flex flex-col">
        {chrome && <div className="px-4 pt-3.5 shrink-0">{chrome}</div>}
        <div className="px-title !text-[17px] px-4 pt-3.5 pb-2.5 text-[var(--px-gold)] shrink-0">{title}</div>
        <div className="flex-1 overflow-y-auto px-4 pb-3 space-y-4">{children}</div>
        {footer && <div className="shrink-0 px-4 pb-4 pt-2">{footer}</div>}
      </div>
    </div>
  );
}

/** Centred, for a match board or a results card. `besideSide` keeps it
 *  clear of a HudSide panel on the right, `aboveDock` of a HudDock below. */
export function HudCenter({ children, wide = false, besideSide = false, besideWide = false, aboveDock = false, onClose, closeLabel }: {
  children: ReactNode;
  wide?: boolean;
  besideSide?: boolean;
  /** Keep clear of a HUD_WIDE_SIDE panel on large screens. */
  besideWide?: boolean;
  /** Keep clear of a HudDock at the bottom. */
  aboveDock?: boolean;
  /** Puts the round close button in the popup's corner (HudClose). */
  onClose?: () => void;
  closeLabel?: string;
}) {
  const chrome = useChromeSlot();
  const width = wide ? 'max-w-[640px]' : 'max-w-[400px]';
  return (
    <div className={`px absolute inset-0 flex items-center justify-center p-2 pt-[7.25rem] pointer-events-none ${besideSide ? 'md:pr-[396px]' : ''} ${besideWide ? 'lg:pr-[calc(min(560px,44vw)+1rem)]' : ''} ${aboveDock ? 'pb-[9.5rem]' : ''}`}>
      <div className={`relative px-notch px-frame w-full ${width} max-h-full overflow-y-auto p-5 pointer-events-auto px-in-up`}>
        {onClose && <HudClose onClick={onClose} label={closeLabel} />}
        {chrome}
        {children}
      </div>
    </div>
  );
}

/** The round × in the top-right corner of a popup or a keeper's box — the
 *  one way of closing what's in front of you, wherever it is. Its parent
 *  must be positioned. */
export function HudClose({ onClick, label, inline = false }: {
  onClick: () => void;
  label?: string;
  /** In a row of its own (a title bar) rather than pinned to the corner. */
  inline?: boolean;
}) {
  const intl = useIntl();
  const name = label ?? intl.formatMessage({ id: 'world.close' });
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      title={name}
      aria-label={name}
      className={`${inline ? 'relative shrink-0' : 'absolute top-2 right-2'} z-10 w-8 h-8 rounded-full grid place-items-center text-[var(--px-muted)] bg-white/5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.18)] hover:text-[var(--px-gold)] hover:bg-white/10`}
    >
      <PixelIcon name="close" size={2} />
    </button>
  );
}

// ── Pieces ──

/** `size="sm"` is for rows of secondary actions in a card (a call, a peer). */
export function PixelButton({ tone = 'gold', block = false, size = 'md', className = '', children, ...rest }: {
  tone?: PixelTone;
  block?: boolean;
  size?: 'sm' | 'md';
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const pad = size === 'sm' ? '!text-[13px] px-3.5 pt-2 pb-2.5' : '!text-[16px] px-5 pt-3 pb-3.5';
  return (
    <button
      {...rest}
      data-tone={tone}
      className={`px-btn px-notch px-title ${pad} inline-flex items-center justify-center gap-2 ${block ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  );
}

/** A section label with an optional note or control on the right. */
export function PixelHeading({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 mb-2">
      <h3 className="px-title text-[var(--px-accent)]">{children}</h3>
      {aside && <span className="text-[14px] text-[var(--px-muted)]">{aside}</span>}
    </div>
  );
}

/** A tick-box card: a label and a one-line hint. */
export function PixelOption({ on, onClick, label, hint }: { on: boolean; onClick: () => void; label: string; hint?: string }) {
  return (
    <button onClick={onClick} data-on={on} aria-pressed={on} className="px-pick px-notch text-left px-3 py-2.5">
      <span className="flex items-center gap-2">
        <span className={`w-5 h-5 shrink-0 rounded-[6px] flex items-center justify-center ${on ? 'bg-[var(--px-select)] text-[#2a1d06]' : 'bg-black/30 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25)]'}`}>
          {on && <PixelIcon name="check" size={2} />}
        </span>
        <span className="px-title">{label}</span>
      </span>
      {hint && <span className="block text-[13px] font-medium text-[var(--px-muted)] mt-1 leading-snug">{hint}</span>}
    </button>
  );
}

/** A small toggle tag, e.g. one word in a word picker. */
export function PixelChip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} data-on={on} aria-pressed={on} className="px-pick px-notch px-2.5 py-1 text-[14px] font-bold leading-tight">
      {children}
    </button>
  );
}

/** A Dota-style bar — life, time, progress — with its value written on it. */
export function PixelBar({ pct, color, label, className = '' }: { pct: number; color: string; label?: ReactNode; className?: string }) {
  const w = Math.max(0, Math.min(100, pct));
  return (
    <div className={`px-bar ${className}`} style={{ '--fill': color } as CSSProperties}>
      <i style={{ width: `calc(${w}% - 4px)` }} />
      {label != null && <span>{label}</span>}
    </div>
  );
}

export function PixelHearts({ lives, max }: { lives: number; max: number }) {
  return (
    <span className="flex items-center gap-1" aria-label={`${lives}/${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <PixelIcon
          key={i}
          name={i < lives ? 'heart' : 'heartEmpty'}
          size={3}
          className={i < lives ? 'text-[var(--px-bad)]' : 'text-[var(--px-muted)] opacity-50'}
        />
      ))}
    </span>
  );
}

/** Waiting: three blocks hopping in turn. */
export function PixelLoader({ label }: { label: ReactNode }) {
  return (
    <div className="py-8 flex flex-col items-center gap-4">
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <span key={i} className="w-3 h-3 bg-[var(--px-gold)] px-hop" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
      <p className="px-title text-[var(--px-muted)]">{label}</p>
    </div>
  );
}

export function PixelStat({ icon, label, value, color }: { icon: PixelIconName; label: string; value: string; color: string }) {
  return (
    <div className="px-inset px-notch p-2.5 flex flex-col items-center">
      <PixelIcon name={icon} size={3} className={color} />
      <div className="px-num text-[26px] leading-none mt-1.5">{value}</div>
      <div className="px-title !text-[12px] text-[var(--px-muted)] mt-1">{label}</div>
    </div>
  );
}

/** One letter square: a blank to fill, a letter shown, or a tile to tap. */
export function PixelLetter({ char, state = 'shown', onClick }: {
  char?: string;
  state?: 'blank' | 'shown' | 'given' | 'good' | 'bad' | 'tile' | 'used';
  onClick?: () => void;
}) {
  const look: Record<string, string> = {
    blank: 'bg-[#0d0a08] text-transparent shadow-[inset_0_0_0_2px_var(--px-ink),inset_0_0_0_3px_#4a3a2b]',
    shown: 'bg-[var(--px-paper-2)] text-[var(--px-text)] shadow-[inset_0_0_0_2px_var(--px-ink),inset_0_0_0_3px_var(--px-trim)]',
    given: 'bg-[#1d2a2d] text-[#9fe0e8] shadow-[inset_0_0_0_2px_var(--px-ink),inset_0_0_0_3px_#3f7f88]',
    good: 'bg-[#1f4a25] text-[var(--px-text)] shadow-[inset_0_0_0_2px_var(--px-ink),inset_0_0_0_3px_var(--px-good)]',
    bad: 'bg-[#4d1a16] text-[var(--px-text)] shadow-[inset_0_0_0_2px_var(--px-ink),inset_0_0_0_3px_var(--px-bad)]',
    tile: 'px-slot text-[var(--px-text)]',
    used: 'bg-[#0d0a08] text-transparent opacity-40 shadow-[inset_0_0_0_2px_var(--px-ink)]',
  };
  const cls = `px-notch px-num w-10 h-11 flex items-center justify-center text-[24px] uppercase ${look[state]}`;
  return onClick
    ? <button onClick={onClick} disabled={state === 'used'} className={cls}>{char}</button>
    : <span className={cls}>{state === 'blank' ? '·' : char}</span>;
}

/**
 * One row of a pixel sprite sheet, playing in place — a buddy idling, say.
 * `frame` is the source frame size; `scale` blows it up in whole pixels.
 */
export function PixelSprite({ src, sheetWidth, frame = 32, frames = 4, row = 0, scale = 4, fps = 6 }: {
  src: string;
  sheetWidth: number;
  frame?: number;
  frames?: number;
  row?: number;
  scale?: number;
  fps?: number;
}) {
  const size = frame * scale;
  return (
    <span
      aria-hidden
      className="px-sprite inline-block shrink-0"
      style={{
        width: size,
        height: size,
        backgroundImage: `url(${src})`,
        backgroundSize: `${sheetWidth * scale}px auto`,
        backgroundPositionY: -row * size,
        ['--sprite-end' as string]: `${-frames * size}px`,
        animation: `px-sprite ${frames / fps}s steps(${frames}) infinite`,
      }}
    />
  );
}

/** A key's name on the button it presses — shown only where there's a keyboard to press it on. */
export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="hidden pointer-fine:inline-block ml-1 px-1 min-w-[1.4em] text-center font-mono text-[10px] leading-[1.5] not-italic rounded-[2px] border border-current/40 opacity-75">
      {children}
    </kbd>
  );
}
