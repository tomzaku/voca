import { useEffect, useState, type ReactNode } from 'react';
import { KEEPER_CELL, KEEPERS_URL, VILLAGER_FRAME, VILLAGER_LOOKS, type VillagerLook } from '../../game/textures';
import { propLayers, type KeeperDress } from '../../game/keeperLooks';
import { LookSprite } from './LookSprite';
import { playSelect } from '../../lib/sfx';

// A keeper talking to you, the way a modern RPG's dialogue does: a slim box
// along the bottom with their portrait and a gold name tag over its edge, the
// line typing itself out, and your answers as a small choice list above it —
// the one they suggest first, lit. ↑↓ (or 1, 2) choose, Enter answers; a
// click or Enter while it's still typing shows the whole line instead.

/** Each look is one row of the villager atlas, frames 1px apart
 *  (scripts/compose-villagers.mjs). */
const ATLAS_STRIDE = VILLAGER_FRAME + 1;
const ATLAS_WIDTH = 357;
const PORTRAIT_SCALE = 3;

export function Portrait({ look, dress, sprite = -1 }: { look: VillagerLook; dress?: KeeperDress; sprite?: number }) {
  const row = VILLAGER_LOOKS.indexOf(look);
  const size = VILLAGER_FRAME * PORTRAIT_SCALE;
  if (sprite >= 0) {
    const s = PORTRAIT_SCALE;
    return (
      <span className="shrink-0 w-[4.5rem] h-[4.5rem] rounded-full flex items-end justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_35%,#3a4670,#161b2e)] shadow-[0_0_0_2px_rgba(255,236,200,0.6)]">
        <span
          aria-hidden
          className="px-sprite block"
          style={{
            width: KEEPER_CELL.w * s,
            height: KEEPER_CELL.h * s,
            backgroundImage: `url(${KEEPERS_URL})`,
            backgroundPosition: `0 ${-sprite * KEEPER_CELL.h * s}px`,
            backgroundSize: `${KEEPER_CELL.w * 2 * s}px auto`,
          }}
        />
      </span>
    );
  }
  if (dress) {
    return (
      <span className="shrink-0 w-[4.5rem] h-[4.5rem] rounded-full flex items-end justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_35%,#3a4670,#161b2e)] shadow-[0_0_0_2px_rgba(255,236,200,0.6)]">
        <LookSprite look={dress.look} extra={propLayers(dress)} scale={PORTRAIT_SCALE} />
      </span>
    );
  }
  return (
    <span className="shrink-0 w-[4.5rem] h-[4.5rem] rounded-full flex items-end justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_35%,#3a4670,#161b2e)] shadow-[0_0_0_2px_rgba(255,236,200,0.6)]">
      <span
        aria-hidden
        className="px-sprite block"
        style={{
          width: size,
          height: size,
          backgroundImage: `url(${import.meta.env.BASE_URL}game/characters/villagers.png)`,
          backgroundPosition: `0 ${-row * ATLAS_STRIDE * PORTRAIT_SCALE}px`,
          backgroundSize: `${ATLAS_WIDTH * PORTRAIT_SCALE}px auto`,
        }}
      />
    </span>
  );
}

/** Characters revealed per tick (~16ms): quick enough not to wait on. */
const TYPE_STEP = 2;

/** A line typing itself out: how much of it shows, and a way to show it all. */
export function useTypedLine(line: string) {
  const [shown, setShown] = useState(0);
  const [lastLine, setLastLine] = useState(line);
  if (line !== lastLine) { setLastLine(line); setShown(0); }
  const typing = shown < line.length;

  useEffect(() => {
    if (!typing) return;
    const id = setInterval(() => setShown((n) => Math.min(line.length, n + TYPE_STEP)), 16);
    return () => clearInterval(id);
  }, [typing, line]);

  return { shown, typing, finish: () => setShown(line.length) };
}

/** The message box itself: the keeper's portrait, their name tag over its
 *  edge, and the line as far as it's been typed. A click shows the rest. */
export function KeeperBox({ look, dress, sprite, name, line, shown, onFinish }: {
  look: VillagerLook;
  dress?: KeeperDress;
  sprite?: number;
  name: ReactNode;
  line: string;
  shown: number;
  onFinish: () => void;
}) {
  const typing = shown < line.length;
  return (
    <div className="relative w-full px-notch px-frame pl-4 pr-10 pt-6 pb-4 sm:pl-5" onClick={() => typing && onFinish()}>
      <span className="px-nametag absolute left-5 -top-3.5">{name}</span>
      <div className="flex gap-4 items-center">
        <Portrait look={look} dress={dress} sprite={sprite} />
        <p className="flex-1 min-h-[3.5rem] text-[18px] leading-relaxed text-[#f6f1e6]">
          {line.slice(0, shown)}
          {typing && <span className="px-blink text-[var(--px-gold)]">▌</span>}
        </p>
      </div>
      {!typing && <span aria-hidden className="absolute right-4 bottom-3 text-[var(--px-gold)] px-bob text-[12px]">▼</span>}
    </div>
  );
}

export function KeeperDialog({ look, dress, sprite, name, line, primary, onPrimary, secondary, onSecondary, beside, above }: {
  look: VillagerLook;
  /** The keeper as dressed, for their portrait. */
  dress?: KeeperDress;
  /** Their row on the keeper sheet, when they're drawn by hand (keeperSpriteRow). */
  sprite?: number;
  name: ReactNode;
  line: string;
  primary: ReactNode;
  onPrimary: () => void;
  secondary: ReactNode;
  onSecondary: () => void;
  /** What they hold up (a photo): left of your answers, stacked over them on
   *  a phone. Laid out here so nothing can sit under the answers. */
  beside?: ReactNode;
  /** Over your answers, in their column (tabs). */
  above?: ReactNode;
}) {
  const { shown, typing, finish } = useTypedLine(line);

  const [sel, setSel] = useState(0);
  const answers = [
    { label: primary, run: onPrimary },
    { label: secondary, run: onSecondary },
  ];
  const answer = (i: number) => { playSelect(); answers[i].run(); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); setSel((i) => 1 - i); return; }
      if (e.key === '1' || e.key === '2') { e.preventDefault(); if (typing) finish(); else answer(Number(e.key) - 1); return; }
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (typing) finish(); else answer(sel);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="px absolute bottom-2 left-1/2 -translate-x-1/2 w-[min(760px,calc(100%-1rem))] pointer-events-auto px-in-up flex flex-col items-end gap-3">
      <div className="w-full flex max-sm:flex-col items-end max-sm:items-center justify-end gap-3">
      {beside}
      <div className="flex flex-col items-end gap-2 w-[min(320px,100%)] shrink-0">
      {above}
      {/* Your answers: a small list above the box, on its right. */}
      <div className={`px-notch px-frame p-2 w-full transition-opacity ${typing ? 'opacity-60' : ''}`} role="menu">
        {answers.map((a, i) => (
          <button
            key={i}
            role="menuitem"
            data-on={i === sel}
            onMouseEnter={() => setSel(i)}
            onFocus={() => setSel(i)}
            onClick={() => (typing ? finish() : answer(i))}
            className="px-choice w-full text-left px-3 py-2.5 text-[15px] font-semibold"
          >
            <span className="px-gem" />
            <span className="flex-1">{a.label}</span>
            <kbd className="hidden pointer-fine:inline px-menu-key text-[11px]">{i + 1}</kbd>
          </button>
        ))}
      </div>
      </div>
      </div>
      <KeeperBox look={look} dress={dress} sprite={sprite} name={name} line={line} shown={shown} onFinish={finish} />
    </div>
  );
}
