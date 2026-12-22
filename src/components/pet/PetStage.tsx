import { useCallback, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type MouseEvent, type Ref } from 'react';
import type { AnimalId } from '../../lib/companion';
import { PetRig, type PetAct } from './PetRig';
import { PERCH } from './perch';
import { PetScene } from './PetScene';

/** What the page can ask of the pet. Each one interrupts whatever it's doing. */
export interface PetStageHandle {
  pet: () => void;
  feed: (snack: string) => void;
  /** The snack bag is empty: a shake of the head. */
  refuse: () => void;
  toss: () => void;
  trick: (index: number) => void;
  cheer: () => void;
}

interface Props {
  ref?: Ref<PetStageHandle>;
  animalId: AnimalId;
  stage: number;
  /** Colours what it does when left alone: begs, or curls up asleep. */
  temper: 'hungry' | 'sleepy' | 'content';
  petLabel: string;
  onPet: () => void;
}

/** One beat of behaviour. `x` is percent across the stage, `y` px off the ground. */
interface Step { act: PetAct; ms: number; x?: number; y?: number; ease?: string; flip?: boolean; then?: () => void }

interface Actor { act: PetAct; seq: number; x: number; y: number; ms: number; ease: string; flip: boolean }

const SIZE = 136;
const EDGE = 18;
const clamp = (x: number) => Math.min(100 - EDGE, Math.max(EDGE, x));
const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Milliseconds to cross one percent of the stage. */
const PACE: Record<AnimalId, { walk: number; run: number }> = {
  fox: { walk: 40, run: 13 },
  cat: { walk: 46, run: 14 },
  owl: { walk: 58, run: 24 },
  turtle: { walk: 110, run: 62 },
};

/**
 * The pet's home. Left alone it lives its own small life — wanders, looks
 * about, does the two habits its species has — and a tap on the ground calls
 * it over. PetRig draws the body; this decides where it goes and what it does.
 */
export function PetStage({ ref, animalId, stage, temper, petLabel, onPet }: Props) {
  const [actor, setActor] = useState<Actor>({ act: 'idle', seq: 0, x: 45, y: 0, ms: 0, ease: 'linear', flip: false });
  const [snack, setSnack] = useState<{ icon: string; x: number; id: number } | null>(null);
  const [ball, setBall] = useState<{ x: number; id: number; back: boolean } | null>(null);
  const [floats, setFloats] = useState<{ id: number; icon: string; x: number }[]>([]);

  // Where it's headed and since when, so a call halfway through a walk sets
  // off from where the pet is seen to be, not from where it was going.
  const move = useRef({ from: 45, to: 45, start: 0, ms: 0 });
  const token = useRef(0);
  const nextId = useRef(0);
  const temperRef = useRef(temper);
  useEffect(() => { temperRef.current = temper; }, [temper]);

  const here = () => {
    const m = move.current;
    const done = m.ms ? Math.min(1, (performance.now() - m.start) / m.ms) : 1;
    return m.from + (m.to - m.from) * done;
  };

  /** Play steps in order; false if something else interrupted them. */
  const run = useCallback(async (steps: Step[]): Promise<boolean> => {
    const mine = ++token.current;
    for (const s of steps) {
      const from = here();
      const to = s.x ?? from;
      move.current = { from, to, start: performance.now(), ms: s.ms };
      setActor((a) => ({
        act: s.act, seq: a.seq + 1, x: to, y: s.y ?? 0, ms: s.ms, ease: s.ease ?? 'linear',
        flip: s.flip ?? (Math.abs(to - from) < 1 ? a.flip : to < from),
      }));
      await new Promise((r) => setTimeout(r, s.ms));
      if (token.current !== mine) return false;
      s.then?.();
    }
    return true;
  }, []);

  const go = useCallback((x: number, gait: 'walk' | 'run', from = here()): Step => (
    { act: gait, x, ms: Math.max(120, Math.abs(x - from) * PACE[animalId][gait]) }
  ), [animalId]);

  /** Left alone: a pause, then something to do, for as long as nobody calls. */
  const live = useCallback(async () => {
    for (;;) {
      const mood = temperRef.current;
      if (mood === 'sleepy') {
        if (!await run([{ act: 'sleep', ms: 9000 }])) return;
        continue;
      }
      if (!await run([{ act: 'idle', ms: rand(1600, 3600) }])) return;
      // Wandering off unasked is exactly the motion this setting is about.
      if (reducedMotion() || document.hidden) continue;
      const roll = Math.random();
      let next: Step;
      if (mood === 'hungry' && roll < 0.35) next = { act: 'beg', ms: 1800 };
      else if (roll < 0.55) next = go(rand(EDGE, 100 - EDGE), 'walk');
      else if (roll < 0.68) next = { act: 'look', ms: 2200 };
      else next = { act: pick<PetAct>(['quirk1', 'quirk2']), ms: 2200 };
      if (!await run([next])) return;
    }
  }, [run, go]);

  /** Do as asked, then go back to its own business. */
  const command = useCallback(async (steps: Step[]) => {
    if (await run(steps)) void live();
  }, [run, live]);

  useEffect(() => {
    void live();
    const running = token;
    return () => { running.current++; };
  }, [live, temper]);

  const float = (icon: string, count: number, x = here()) => {
    const items = Array.from({ length: count }, () => ({ id: ++nextId.current, icon, x: x + rand(-9, 9) }));
    const ids = new Set(items.map((i) => i.id));
    setFloats((f) => [...f, ...items]);
    setTimeout(() => setFloats((f) => f.filter((i) => !ids.has(i.id))), 1200);
  };

  /** A new order drops whatever the last one left lying about. */
  const clear = () => { setSnack(null); setBall(null); };

  const pet = () => {
    clear();
    float('💕', 3);
    void command([{ act: pick<PetAct>(['happy', 'love']), ms: 1350 }]);
  };

  useImperativeHandle(ref, () => ({
    pet,
    refuse: () => void command([{ act: 'no', ms: 850 }]),
    cheer: () => { float('⭐', 3); void command([{ act: 'happy', ms: 1350 }]); },
    feed: (icon) => {
      clear();
      const at = here();
      const x = clamp(at + (at > 50 ? -1 : 1) * rand(16, 30));
      // Stop short, so the snack is under its nose and not under its feet.
      const mouth = x - Math.sign(x - at) * 9;
      setSnack({ icon, x, id: ++nextId.current });
      void command([
        { act: 'look', ms: 450, flip: x < at },
        go(mouth, 'run'),
        { act: 'eat', ms: 1500, flip: x < at, then: () => { setSnack(null); float('✨', 3); } },
        { act: 'happy', ms: 900 },
      ]);
    },
    toss: () => {
      clear();
      const at = here();
      const x = clamp(at > 50 ? rand(EDGE, 38) : rand(62, 100 - EDGE));
      const beside = x - Math.sign(x - at) * 9;
      const id = ++nextId.current;
      const grab: Step[] = animalId === 'turtle' || animalId === 'owl'
        ? [go(beside, 'run')]
        : [go(at + (beside - at) * 0.6, 'run'), { act: 'leap', x: beside, ms: 600 }];
      setBall({ x, id, back: false });
      void command([
        { act: 'crouch', ms: 700, flip: x < at },
        ...grab,
        { act: 'happy', ms: 250, then: () => { setBall({ x, id, back: true }); float('⭐', 2); } },
        { act: 'happy', ms: 1100, then: () => setBall(null) },
      ]);
    },
    trick: (i) => { clear(); void command(trickSteps(animalId, i, here())); },
  }));

  const onGround = (e: MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    clear();
    const x = clamp(((e.clientX - box.left) / box.width) * 100);
    void command([go(x, Math.abs(x - here()) > 35 ? 'run' : 'walk'), { act: 'look', ms: 1600 }]);
  };

  const dark = (animalId === 'owl' && actor.act === 'trick2') || (animalId === 'cat' && actor.act === 'trick4')
    || (animalId === 'turtle' && actor.act === 'trick5');
  const place = { '--size': `${SIZE}px`, '--x': actor.x, '--y': actor.y, '--dur': `${actor.ms}ms`, '--ease': actor.ease, width: SIZE, height: SIZE } as CSSProperties;

  return (
    // The buttons under the stage do everything a tap here does, so the ground
    // itself doesn't need to be reachable by keyboard.
    <div className="pet-stage relative h-[270px] overflow-hidden cursor-pointer select-none" data-pet={animalId} onClick={onGround}>
      <PetScene animalId={animalId} />
      <div className="absolute inset-0 pointer-events-none bg-[#0b1030] transition-opacity duration-500" style={{ opacity: dark ? 0.62 : 0 }} />

      {animalId === 'fox' && actor.act === 'trick4' && [-70, 70].map((shift) => (
        <div key={shift} className="pet-actor pointer-events-none" style={place}>
          <div className="pet-clone" style={{ '--shift': `${shift}px` } as CSSProperties}><PetRig animalId="fox" stage={stage} act="trick4" size={SIZE} /></div>
        </div>
      ))}

      <div className="pet-actor" style={place}>
        <div className="pet-shadow absolute left-1/2 bottom-[8px] w-[78px] h-3 -ml-[39px] rounded-[50%] bg-black/20" style={{ transform: `translateY(${actor.y}px) scale(${actor.y > 0 ? 0.6 : 1})`, opacity: actor.y > 0 ? 0.5 : 1 }} />
        <button
          type="button"
          aria-label={petLabel}
          onClick={(e) => { e.stopPropagation(); pet(); onPet(); }}
          className="relative block rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
        >
          <div style={{ transform: actor.flip ? 'scaleX(-1)' : undefined }}>
            {/* Keyed per step so the same act twice running plays twice. */}
            <PetRig key={actor.seq} animalId={animalId} stage={stage} act={actor.act} size={SIZE} />
          </div>
        </button>
        {actor.act === 'sleep' && [0, 1, 2].map((i) => (
          <span key={i} className="pet-zzz absolute top-6 right-5 text-lg font-extrabold text-white drop-shadow pointer-events-none" style={{ animationDelay: `${i * 0.85}s` }}>z</span>
        ))}
      </div>

      {snack && <span key={snack.id} className="absolute bottom-4 -ml-3.5 text-[26px] leading-none pointer-events-none" style={{ left: `${snack.x}%` }}><span className="pet-snack block">{snack.icon}</span></span>}
      {ball && (
        <span className="absolute bottom-4 -ml-3.5 pointer-events-none" style={{ left: `${ball.x}%` }}>
          <svg key={`${ball.id}${ball.back}`} width="28" height="28" viewBox="0 0 28 28" className={`block ${ball.back ? 'pet-ball-back' : 'pet-ball'}`}>
            <circle cx="14" cy="14" r="13" fill="#c6e03a" /><path d="M5 4.5 Q12 14 5 23.5 M23 4.5 Q16 14 23 23.5" fill="none" stroke="#fff" strokeWidth="2.4" />
          </svg>
        </span>
      )}
      {floats.map((f) => (
        <span key={f.id} className="pet-float absolute bottom-[104px] -ml-3 text-2xl pointer-events-none" style={{ left: `${f.x}%` }}>{f.icon}</span>
      ))}
    </div>
  );
}

/** The five skills as performances. Most are one long act; some cross the stage. */
function trickSteps(animalId: AnimalId, i: number, at: number): Step[] {
  const act = `trick${i + 1}` as PetAct;
  const bow: Step = { act: 'happy', ms: 900 };
  const toward = clamp(at > 55 ? at - 32 : at + 32);
  const pounce: Step[] = [{ act: 'crouch', ms: 700, flip: toward < at }, { act: 'leap', x: toward, ms: 600 }, bow];
  switch (`${animalId}:${i}`) {
    case 'fox:0':
    case 'cat:0': return pounce;
    case 'fox:2': return [ // Dash: out of one side, back in from the other wall
      { act: 'crouch', ms: 450, flip: false },
      { act: 'run', x: 88, ms: 380 }, { act: 'run', x: 12, ms: 520 }, { act: 'run', x: 88, ms: 520 }, { act: 'run', x: 50, ms: 320 },
      bow,
    ];
    case 'owl:2': return [ // Silent Wing: a lap of the sky
      { act: 'fly', x: at, y: 40, ms: 500, ease: 'ease-out' },
      { act: 'fly', x: 80, y: 96, ms: 1100, ease: 'ease-in-out' }, { act: 'fly', x: 20, y: 70, ms: 1500, ease: 'ease-in-out' },
      { act: 'fly', x: 50, y: 0, ms: 1000, ease: 'ease-in-out' },
      bow,
    ];
    case 'cat:2': return [ // Climb: up its own tree, a look round, and down
      { act: 'run', x: PERCH.x - 4, ms: Math.max(150, Math.abs(PERCH.x - 4 - at) * 14) },
      { act: 'climb', x: PERCH.x - 4, y: PERCH.y, ms: 900, flip: false },
      { act: 'look', x: PERCH.x, y: PERCH.y, ms: 1700 },
      { act: 'leap', x: 52, y: 0, ms: 600, ease: 'ease-in' },
      bow,
    ];
    case 'cat:3': return [ // Prowl: low and slow, there and back
      { act, x: toward, ms: 1700 }, { act, x: at, ms: 1700 }, bow,
    ];
    case 'turtle:2': return [ // Steady: headband on, never faster
      { act, x: toward, ms: 2800 }, bow,
    ];
    default: return [{ act, ms: TRICK_MS[animalId][i] }, bow];
  }
}

/** Length of each one-act trick; must match its keyframes in pet.css. */
const TRICK_MS: Record<AnimalId, number[]> = {
  fox: [0, 1800, 0, 2400, 2600],
  owl: [2100, 2400, 0, 2600, 2800],
  cat: [0, 1900, 0, 0, 2800],
  turtle: [2200, 2200, 0, 2600, 3000],
};
