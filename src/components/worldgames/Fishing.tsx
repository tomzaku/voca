import { useEffect, useRef, useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { useCollections } from '../../hooks/useCollections';
import { BITE_MS, FISH, biteFor, waitFor, wordFor, type Fish } from '../../lib/fishing';
import { playCorrect, playSelect, playWin, playWrong } from '../../lib/sfx';
import { FishIcon } from './FishIcon';
import { FishWord } from './FishWord';
import { Kbd, PixelButton } from './pixel';

// Fishing off the ironwood boardwalk: tap to cast, wait for the bobber to
// dip, tap while it's down. Each fish brings up a word from the collection
// you're studying. Your catches go in a creel kept on this device. Space
// (or Enter, ↑, W), a click or a tap does it all; Esc leaves.
// The rules are lib/fishing.

type Phase =
  | { kind: 'ready' }
  | { kind: 'waiting'; biteAt: number }
  | { kind: 'bite'; until: number }
  | { kind: 'caught'; fish: Fish; size: number; word: string | null }
  | { kind: 'lost' };

const TAP_KEYS = new Set(['Space', 'Enter', 'NumpadEnter', 'ArrowUp', 'KeyW']);

const CREEL = 'voca-creel';
type Creel = Record<string, { count: number; best: number }>;
const loadCreel = (): Creel => { try { return JSON.parse(localStorage.getItem(CREEL) ?? '{}') as Creel; } catch { return {}; } };

export function Fishing({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<Phase>({ kind: 'ready' });
  const [creel, setCreel] = useState<Creel>(loadCreel);
  const [now, setNow] = useState(() => Date.now());
  // The latest phase, for the frame loop and the key handler — kept in step
  // as it's set, so a frame never acts on a phase that's already moved on.
  const phaseRef = useRef(phase);
  const go = (p: Phase) => { phaseRef.current = p; setPhase(p); };

  // The clock: the bobber's bob, the bite's timing.
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const n = Date.now();
      setNow(n);
      const p = phaseRef.current;
      if (p.kind === 'waiting' && n >= p.biteAt) { playSelect(); go({ kind: 'bite', until: n + BITE_MS }); }
      else if (p.kind === 'bite' && n >= p.until) { playWrong(); go({ kind: 'lost' }); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  /** Cast, or land a fish that's biting. Tapping before the bite does nothing. */
  const tap = () => {
    const p = phaseRef.current, n = Date.now();
    if (p.kind === 'ready' || p.kind === 'caught' || p.kind === 'lost') { playSelect(); go({ kind: 'waiting', biteAt: n + waitFor() }); }
    else if (p.kind === 'bite') {
      playCorrect(); playWin();
      const { fish, size } = biteFor();
      const word = wordFor(useCollections.getState().activeWords().map((w) => w.word));
      setCreel((c) => {
        const prev = c[fish.id] ?? { count: 0, best: 0 };
        const next = { ...c, [fish.id]: { count: prev.count + 1, best: Math.max(prev.best, size) } };
        try { localStorage.setItem(CREEL, JSON.stringify(next)); } catch { /* ignore */ }
        return next;
      });
      go({ kind: 'caught', fish, size, word });
    }
  };
  const tapRef = useRef(tap);
  const onCloseRef = useRef(onClose);
  useEffect(() => { tapRef.current = tap; onCloseRef.current = onClose; });

  // Space, Enter, ↑ or W tap; Esc leaves. The keys stop here so the world
  // behind doesn't also act on them (Space there opens a keeper).
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); onCloseRef.current(); return; }
      if (!TAP_KEYS.has(e.code)) return;
      e.preventDefault(); e.stopPropagation();
      if (!e.repeat) tapRef.current();
    };
    window.addEventListener('keydown', down, true);
    return () => window.removeEventListener('keydown', down, true);
  }, []);

  const dip = phase.kind === 'bite' ? 6 + Math.sin(now / 50) * 3 : phase.kind === 'waiting' ? Math.sin(now / 400) * 1.5 : 0;
  const caughtList = FISH.filter((f) => creel[f.id]);
  const prompt: Record<Phase['kind'], string> = {
    ready: 'world.fishReady', waiting: 'world.fishWaiting', bite: 'world.fishBite', caught: 'world.fishCaught', lost: 'world.fishLost',
  };

  return (
    <div className="px absolute inset-0 z-40 flex items-end sm:items-center justify-center p-3 bg-black/25" onKeyDown={(e) => e.stopPropagation()}>
      <div className="px-notch px-frame w-full max-w-[560px] p-4 px-in-up max-h-full overflow-y-auto">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <p className="px-title !text-[18px] text-[var(--px-gold)]">🎣 <FormattedMessage id="world.fishTitle" /></p>
            <p className="text-[13px] text-[var(--px-muted)]"><FormattedMessage id="places.dragonBoat" /></p>
          </div>
          <button onClick={onClose} className="px-title !text-[12px] text-[var(--px-muted)] hover:text-[var(--px-text)] mt-1">
            <FormattedMessage id="world.focusLeave" /> <span className="hidden sm:inline"><Kbd>Esc</Kbd></span>
          </button>
        </div>

        {/* The water: tap here (or Space). */}
        <div
          className="relative h-36 px-notch overflow-hidden select-none touch-none cursor-pointer"
          style={{ background: 'linear-gradient(#5ea8d8, #2f6f9e)' }}
          onPointerDown={(e) => { e.preventDefault(); tap(); }}
        >
          {[16, 40, 66, 92, 116].map((y, i) => (
            <span key={i} className="absolute h-[2px] w-10 bg-white/40" style={{ top: y, left: `${(i * 23 + now / 60) % 110 - 10}%` }} />
          ))}
          {(phase.kind === 'waiting' || phase.kind === 'bite') && (
            <span className="absolute w-3 h-4 left-1/2" style={{ top: 56 + dip }}>
              <span className="block w-3 h-2 bg-[#e8483a]" /><span className="block w-3 h-2 bg-white" />
            </span>
          )}
          {phase.kind === 'caught' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
              <FishIcon fish={phase.fish} size={72} />
              <p className="px-title !text-[16px] mt-1">{phase.fish.name} · {phase.fish.en}</p>
              <p className="px-num !text-[13px]">{phase.size} cm</p>
            </div>
          )}
        </div>

        <p className="mt-2 mb-3 text-[14px] min-h-[1.5em]" style={{ color: phase.kind === 'bite' ? 'var(--px-gold)' : undefined }}>
          <FormattedMessage id={prompt[phase.kind]} />
          <span className="hidden sm:inline-flex gap-1 ml-2 align-middle opacity-70"><Kbd>Space</Kbd></span>
        </p>

        {phase.kind === 'caught' && phase.word && <div className="mb-3"><FishWord word={phase.word} /></div>}

        {/* The creel. */}
        <div className="px-inset px-notch p-2">
          <p className="px-title !text-[12px] text-[var(--px-muted)] mb-1"><FormattedMessage id="world.fishCreel" /></p>
          {caughtList.length === 0
            ? <p className="text-[13px] text-[var(--px-muted)]"><FormattedMessage id="world.fishEmpty" /></p>
            : (
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                {caughtList.map((f) => (
                  <span key={f.id} className="flex items-center gap-1 text-[13px]">
                    <FishIcon fish={f} size={22} /> {f.name} <span className="text-[var(--px-gold)]">({f.en})</span> ×{creel[f.id].count} · {creel[f.id].best} cm
                  </span>
                ))}
              </div>
            )}
        </div>
        <div className="mt-3 sm:hidden">
          <PixelButton tone="paper" block onClick={onClose}><FormattedMessage id="world.focusLeave" /></PixelButton>
        </div>
      </div>
    </div>
  );
}
