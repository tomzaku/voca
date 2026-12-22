import type { CSSProperties, ReactNode } from 'react';
import { getAnimal, type AnimalId } from '../../lib/companion';
import './pet.css';

/**
 * What a pet's body is doing. The rig only names it (`data-act`); the movement
 * itself is all in pet.css, keyed on act and species. `trick1`–`trick5` are the
 * five skills in lib/companion.ts, and mean something different for each pet.
 */
export type PetAct =
  | 'still' | 'idle' | 'look' | 'walk' | 'run' | 'fly' | 'climb' | 'crouch' | 'leap'
  | 'happy' | 'love' | 'beg' | 'no' | 'eat' | 'sleep' | 'quirk1' | 'quirk2'
  | 'trick1' | 'trick2' | 'trick3' | 'trick4' | 'trick5';

interface Props {
  animalId: AnimalId;
  /** Growth stage 0–4: the body grows, and a Master wears a crown. */
  stage?: number;
  act?: PetAct;
  size?: number;
  className?: string;
}

type Colors = { primary: string; secondary: string; belly: string };

const INK = '#2b2540';

/** The point a part turns around, in the drawing's own units. */
const pivot = (x: number, y: number): CSSProperties => ({ transformOrigin: `${x}px ${y}px` });

/** A full-body pet facing right, feet on y=108 of a 120×120 box. */
export function PetRig({ animalId, stage = 2, act = 'idle', size = 140, className = '' }: Props) {
  const a = getAnimal(animalId);
  const scale = 0.72 + stage * 0.07;
  const Body = BODIES[animalId];
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      overflow="visible"
      className={`pet-rig ${className}`}
      data-pet={animalId}
      data-act={act}
      aria-hidden
    >
      <g transform={`translate(60 108) scale(${scale}) translate(-60 -108)`}>
        <Behind animalId={animalId} act={act} c={a.colors} />
        <g className="pet-all" style={pivot(60, 108)}>
          <Body c={a.colors} act={act} crown={stage >= 4} />
        </g>
        <InFront animalId={animalId} act={act} />
      </g>
    </svg>
  );
}

// ─── Shared parts ───────────────────────────────────────────────────

/** All three eye shapes are drawn; pet.css shows the one the act calls for. */
function Eyes({ x1, x2, y, r = 4 }: { x1: number; x2: number; y: number; r?: number }) {
  const arc = (x: number, bend: number) => `M${x - r} ${y} Q${x} ${y + bend} ${x + r} ${y}`;
  const line = { fill: 'none', stroke: INK, strokeWidth: 2.4, strokeLinecap: 'round' as const };
  return (
    <>
      <g className="pet-eyes-open" style={pivot((x1 + x2) / 2, y)}>
        {[x1, x2].map((x) => (
          <g key={x}>
            <circle cx={x} cy={y} r={r} fill={INK} />
            <circle cx={x + r * 0.35} cy={y - r * 0.4} r={r * 0.36} fill="#fff" />
          </g>
        ))}
      </g>
      <g className="pet-eyes-happy" {...line}><path d={arc(x1, -r * 1.7)} /><path d={arc(x2, -r * 1.7)} /></g>
      <g className="pet-eyes-shut" {...line}><path d={arc(x1, r * 1.3)} /><path d={arc(x2, r * 1.3)} /></g>
    </>
  );
}

function Mouth({ x, y }: { x: number; y: number }) {
  return (
    <>
      <path className="pet-mouth" d={`M${x - 4} ${y} Q${x - 2} ${y + 3} ${x} ${y} Q${x + 2} ${y + 3} ${x + 4} ${y}`} fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      <g className="pet-mouth-open" style={pivot(x, y)}>
        <path d={`M${x - 4.5} ${y} Q${x} ${y + 11} ${x + 4.5} ${y} Z`} fill="#8c2f45" />
        <ellipse cx={x} cy={y + 4} rx="2.4" ry="1.6" fill="#ff8fa3" />
      </g>
    </>
  );
}

function Cheeks({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  return (
    <g fill="#ff7a93" opacity="0.38">
      <ellipse cx={x1} cy={y} rx="4" ry="2.6" /><ellipse cx={x2} cy={y} rx="4" ry="2.6" />
    </g>
  );
}

function Crown({ y }: { y: number }) {
  return (
    <path transform={`translate(2 ${y})`} d="M-11 0 L-13 -11 L-6 -5 L0 -13 L6 -5 L13 -11 L11 0 Z" fill="#ffd23f" stroke="#e8a90a" strokeWidth="1.5" strokeLinejoin="round" />
  );
}

/** A leg hangs from its hip, so walking is just the leg swinging around it. */
function Leg({ x, fill, paw, far, front }: { x: number; fill: string; paw: string; far?: boolean; front?: boolean }) {
  return (
    <g className={`pet-leg ${front ? 'pet-front' : 'pet-back'} ${far ? 'pet-far' : 'pet-near'}`} style={pivot(x, 86)}>
      <rect x={x - 5} y="82" width="10" height="26" rx="5" fill={fill} />
      <ellipse cx={x + 1.5} cy="105" rx="6.5" ry="3.6" fill={paw} />
    </g>
  );
}

/** Placement on the outer group, animation on the inner: a CSS transform
 *  replaces the `transform` attribute of the element it is set on. */
function Head({ x, y, neck, children }: { x: number; y: number; neck: [number, number]; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="pet-head" style={pivot(...neck)}>{children}</g>
    </g>
  );
}

// ─── Bodies ─────────────────────────────────────────────────────────

type BodyProps = { c: Colors; act: PetAct; crown: boolean };

const FOX_TAIL = 'M36 84 C16 90 0 72 8 48 C14 58 32 60 42 76 Z';
const FOX_TIP = 'M8 48 C3 62 6 72 12 77 C14 70 18 64 22 63 C16 59 11 54 8 48 Z';

function Fox({ c, act, crown }: BodyProps) {
  return (
    <>
      <g className="pet-tail" style={pivot(38, 80)}>
        <path d={FOX_TAIL} fill={c.secondary} />
        <path d={FOX_TIP} fill={c.belly} />
      </g>
      <Leg x={46} fill={c.secondary} paw={INK} far />
      <Leg x={78} fill={c.secondary} paw={INK} far front />
      <g className="pet-body" style={pivot(44, 90)}>
        <ellipse cx="59" cy="82" rx="29" ry="15.5" fill={c.primary} />
        <path d="M70 72 Q90 78 80 95 Q66 98 60 92 Q70 86 70 72 Z" fill={c.belly} />
      </g>
      <Leg x={38} fill={c.primary} paw={INK} />
      <Leg x={70} fill={c.primary} paw={INK} front />
      <Head x={80} y={54} neck={[-6, 18]}>
        <g className="pet-ear" style={pivot(-15, -14)}>
          <path d="M-25 -8 L-22 -38 L-4 -20 Z" fill={c.secondary} /><path d="M-20 -14 L-19 -29 L-9 -19 Z" fill={c.belly} />
        </g>
        <g className="pet-ear pet-ear-2" style={pivot(15, -14)}>
          <path d="M25 -8 L22 -38 L4 -20 Z" fill={c.secondary} /><path d="M20 -14 L19 -29 L9 -19 Z" fill={c.belly} />
        </g>
        <ellipse cx="0" cy="0" rx="27" ry="23" fill={c.primary} />
        <path d="M5 -4 Q-14 2 -8 15 Q4 24 5 23 Q6 24 18 15 Q24 2 5 -4 Z" fill={c.belly} />
        <Eyes x1={-7} x2={17} y={-1} />
        <Cheeks x1={-13} x2={22} y={8} />
        <path d="M5 11 l-3.6 -4 h7.2 z" fill={INK} />
        <Mouth x={5} y={13} />
        {crown && <Crown y={-20} />}
        {act === 'trick4' && <path d="M-20 -7 Q5 -14 27 -7 Q28 5 17 6 Q9 6 5 0 Q1 6 -8 6 Q-20 5 -20 -7 Z M-7 -4 a4 4 0 1 0 .1 0 Z M17 -4 a4 4 0 1 0 .1 0 Z" fill="#7c3aed" fillRule="evenodd" />}
      </Head>
    </>
  );
}

function Cat({ c, act, crown }: BodyProps) {
  return (
    <>
      <g className="pet-tail" style={pivot(36, 80)}>
        <path d="M38 80 C18 82 12 66 18 52 C21 44 28 46 26 52" fill="none" stroke={c.secondary} strokeWidth="8" strokeLinecap="round" />
      </g>
      <Leg x={46} fill={c.secondary} paw={c.secondary} far />
      <Leg x={78} fill={c.secondary} paw={c.secondary} far front />
      <g className="pet-body" style={pivot(44, 90)}>
        <ellipse cx="59" cy="82" rx="28" ry="15" fill={c.primary} />
        <g stroke={c.secondary} strokeWidth="3.4" strokeLinecap="round"><path d="M44 69 v8" /><path d="M53 67 v9" /><path d="M62 67 v7" /></g>
        <ellipse cx="74" cy="87" rx="11" ry="9" fill={c.belly} />
      </g>
      <Leg x={38} fill={c.primary} paw={c.belly} />
      <Leg x={70} fill={c.primary} paw={c.belly} front />
      <Head x={80} y={55} neck={[-6, 18]}>
        <g className="pet-ear" style={pivot(-15, -14)}>
          <path d="M-25 -6 L-22 -33 L-3 -19 Z" fill={c.primary} /><path d="M-20 -12 L-19 -26 L-9 -18 Z" fill="#ffb3c4" />
        </g>
        <g className="pet-ear pet-ear-2" style={pivot(15, -14)}>
          <path d="M25 -6 L22 -33 L3 -19 Z" fill={c.primary} /><path d="M20 -12 L19 -26 L9 -18 Z" fill="#ffb3c4" />
        </g>
        <ellipse cx="0" cy="0" rx="27" ry="22" fill={c.primary} />
        <g stroke={c.secondary} strokeWidth="3" strokeLinecap="round"><path d="M-3 -19 v6" /><path d="M4 -20 v8" /><path d="M11 -19 v6" /></g>
        <ellipse cx="5" cy="9" rx="13" ry="9" fill={c.belly} />
        <Eyes x1={-7} x2={17} y={-1} r={4.4} />
        <Cheeks x1={-14} x2={23} y={7} />
        <path d="M5 8 l-2.8 -3.2 h5.6 z" fill="#ff6e93" />
        <Mouth x={5} y={9} />
        <g className="pet-whiskers" stroke={c.secondary} strokeWidth="1.4" strokeLinecap="round" style={pivot(5, 8)}>
          <path d="M-9 6 L-26 3" /><path d="M-9 10 L-26 12" /><path d="M19 6 L36 3" /><path d="M19 10 L36 12" />
        </g>
        {crown && <Crown y={-18} />}
        {act === 'trick5' && <ellipse className="pet-halo" cx="2" cy="-34" rx="14" ry="4" fill="none" stroke="#ffd23f" strokeWidth="3" />}
      </Head>
    </>
  );
}

function Owl({ c, act, crown }: BodyProps) {
  const wing = (x: number, cls: string, dir: 1 | -1) => (
    <g className={`pet-wing ${cls}`} style={pivot(x, 62)}>
      <path d={`M${x} 56 q${-18 * dir} 10 ${-10 * dir} 40 q${10 * dir} -4 ${15 * dir} -20 Z`} fill={c.secondary} />
      <path d={`M${x - 8 * dir} 72 q${-4 * dir} 8 ${-2 * dir} 16`} fill="none" stroke={c.primary} strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
  const foot = (x: number, cls: string) => (
    <g className={`pet-leg pet-back ${cls}`} style={pivot(x, 98)}>
      <path d={`M${x} 98 v7 M${x - 5} 107 L${x} 104 L${x + 5} 107`} fill="none" stroke="#ff9f43" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  return (
    <>
      <path className="pet-tail" style={pivot(42, 92)} d="M44 86 L26 104 L46 100 Z" fill={c.secondary} />
      {foot(52, 'pet-far')}
      {foot(70, 'pet-near')}
      {wing(84, 'pet-wing-2', -1)}
      <g className="pet-body" style={pivot(60, 102)}>
        <ellipse cx="60" cy="76" rx="26" ry="27" fill={c.primary} />
        <ellipse cx="64" cy="82" rx="17" ry="19" fill={c.belly} />
        <g fill="none" stroke={c.primary} strokeWidth="2" strokeLinecap="round" opacity="0.7">
          <path d="M55 78 q3 4 6 0" /><path d="M67 78 q3 4 6 0" /><path d="M61 87 q3 4 6 0" />
        </g>
      </g>
      {wing(37, 'pet-wing-1', 1)}
      <Head x={62} y={46} neck={[0, 14]}>
        <g className="pet-ear" style={pivot(-15, -12)}><path d="M-23 -6 L-22 -30 L-4 -17 Z" fill={c.secondary} /></g>
        <g className="pet-ear pet-ear-2" style={pivot(15, -12)}><path d="M23 -6 L22 -30 L4 -17 Z" fill={c.secondary} /></g>
        <ellipse cx="0" cy="0" rx="26" ry="21" fill={c.primary} />
        <g className="pet-face" style={pivot(0, 0)}>
          {[-9, 13].map((x) => <circle key={x} cx={x} cy="-1" r="11" fill="#fff" stroke={c.secondary} strokeWidth="2" />)}
          <Eyes x1={-9} x2={13} y={-1} r={5.4} />
          <g className="pet-mouth"><path d="M2 5 l-4.5 4 l4.5 6 l4.5 -6 z" fill="#ff9f43" /></g>
          <g className="pet-mouth-open" style={pivot(2, 7)}><path d="M2 3 l-5 5 h10 z" fill="#ff9f43" /><path d="M-3 9 h10 l-5 7 z" fill="#e07b1a" /></g>
          {act === 'trick4' && (
            <g fill="none" stroke="#8a5a12" strokeWidth="2.6"><circle cx="-9" cy="-1" r="9" /><circle cx="13" cy="-1" r="9" /><path d="M0 -1 h4" /></g>
          )}
        </g>
        {crown && act !== 'trick5' && <Crown y={-18} />}
        {act === 'trick5' && (
          <g>
            <path d="M-20 -13 Q-4 -22 0 -52 Q10 -26 24 -13 Q2 -20 -20 -13 Z" fill="#4c1d95" />
            <circle cx="0" cy="-30" r="2.4" fill="#ffd23f" /><circle cx="8" cy="-21" r="1.8" fill="#ffd23f" />
          </g>
        )}
      </Head>
    </>
  );
}

function Turtle({ c, act, crown }: BodyProps) {
  const leg = (x: number, cls: string) => (
    <g className={`pet-leg ${cls}`} style={pivot(x, 92)}>
      <rect x={x - 7} y="86" width="14" height="22" rx="7" fill={c.secondary} />
    </g>
  );
  return (
    <>
      <path className="pet-tail" style={pivot(28, 94)} d="M32 88 L12 98 L32 100 Z" fill={c.secondary} />
      {leg(44, 'pet-back pet-far')}
      {leg(76, 'pet-front pet-far')}
      {/* Drawn before the shell so it can slide in underneath. */}
      <Head x={92} y={70} neck={[-12, 14]}>
        <path d="M-26 28 Q-12 28 -12 8 L4 14 Q2 30 -20 34 Z" fill={c.secondary} />
        <ellipse cx="2" cy="0" rx="19" ry="17.5" fill={c.secondary} />
        <Eyes x1={-1} x2={14} y={-2} r={3.8} />
        <Cheeks x1={-5} x2={18} y={5} />
        <Mouth x={7} y={5} />
        {act === 'trick3' && <g className="pet-band"><path d="M-17 -8 Q2 -15 20 -8 L19 -3 Q2 -10 -17 -3 Z" fill="#ef4444" /><path d="M-16 -6 l-13 -3 l4 6 l-5 5 l14 -5 Z" fill="#dc2626" /></g>}
        {act === 'trick4' && <path d="M-6 9 Q-4 30 8 36 Q20 28 19 8 Q8 16 -6 9 Z" fill="#f1f5f9" />}
        {crown && act !== 'trick3' && <Crown y={-15} />}
      </Head>
      {leg(34, 'pet-back pet-near')}
      {leg(68, 'pet-front pet-near')}
      <g className="pet-body" style={pivot(54, 96)}>
        <path d="M20 94 C20 48 88 48 88 94 Q54 102 20 94 Z" fill={c.primary} stroke={c.secondary} strokeWidth="3" strokeLinejoin="round" />
        <path d="M54 62 l11 7 l-3 13 h-16 l-3 -13 Z" fill={c.belly} opacity="0.65" />
        <g stroke={c.secondary} strokeWidth="2.4" strokeLinecap="round"><path d="M43 69 L31 71" /><path d="M65 69 L77 71" /><path d="M46 82 L40 94" /><path d="M62 82 L68 94" /></g>
        {act === 'trick4' && <g fill="#5f8f3e"><path d="M28 74 Q36 56 54 58 Q46 66 40 68 Q36 78 28 74 Z" /><circle cx="70" cy="66" r="5" /><path d="M50 58 q-3 -9 3 -13 q5 6 1 13 Z" /></g>}
      </g>
    </>
  );
}

const BODIES: Record<AnimalId, (p: BodyProps) => ReactNode> = { fox: Fox, owl: Owl, cat: Cat, turtle: Turtle };

// ─── Trick effects ──────────────────────────────────────────────────

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const delay = (i: number, step: number): CSSProperties => ({ animationDelay: `${i * step}s` });

function Behind({ animalId, act, c }: { animalId: AnimalId; act: PetAct; c: Colors }) {
  if (animalId === 'fox' && act === 'trick5') {
    return (
      <g>
        <circle className="pet-glow" cx="50" cy="66" r="58" fill="#ffd23f" style={pivot(50, 66)} />
        {range(9).map((i) => (
          <g key={i} transform={`rotate(${-62 + i * 19} 40 80)`}>
            <g className="pet-fan" style={{ ...pivot(40, 80), ...delay(i, 0.07) }}>
              <path d={FOX_TAIL} fill={i % 2 ? c.primary : c.secondary} /><path d={FOX_TIP} fill="#fff7d6" />
            </g>
          </g>
        ))}
      </g>
    );
  }
  if (animalId === 'owl' && act === 'trick5') {
    return <circle className="pet-glow" cx="60" cy="62" r="54" fill="#c4b5fd" style={pivot(60, 62)} />;
  }
  return null;
}

function InFront({ animalId, act }: { animalId: AnimalId; act: PetAct }) {
  const key = `${animalId}:${act}`;
  const rings = (x: number, y: number, color: string) => range(3).map((i) => (
    <circle key={i} className="pet-ring" cx={x} cy={y} r="16" fill="none" stroke={color} strokeWidth="3" style={{ ...pivot(x, y), ...delay(i, 0.35) }} />
  ));
  switch (key) {
    case 'fox:trick2':
      return (
        <g fill="#8a5a33">
          <ellipse className="pet-mound" cx="98" cy="108" rx="16" ry="6" style={pivot(98, 110)} />
          {range(8).map((i) => <circle key={i} className={`pet-dirt pet-dirt-${i % 4}`} cx="86" cy="104" r={2 + (i % 3)} style={delay(i, 0.11)} />)}
        </g>
      );
    case 'owl:trick1': return <g>{rings(64, 54, '#fbbf24')}</g>;
    case 'cat:trick2': return <g>{rings(85, 62, '#f472b6')}</g>;
    case 'owl:trick4':
      return (
        <g className="pet-book">
          <path d="M64 92 Q50 84 34 90 V108 Q50 102 64 110 Q78 102 94 108 V90 Q78 84 64 92 Z" fill="#fff" stroke="#b45309" strokeWidth="3" strokeLinejoin="round" />
          <path d="M64 92 V110" stroke="#b45309" strokeWidth="2" />
          <path className="pet-page" d="M64 92 Q78 84 92 90 V106 Q78 101 64 109 Z" fill="#fef3c7" style={pivot(64, 100)} />
        </g>
      );
    case 'owl:trick5':
    case 'turtle:trick5':
      return (
        <g>
          {animalId === 'turtle' && (
            <g className="pet-globe" style={pivot(54, 40)}>
              <circle cx="54" cy="36" r="20" fill="#38bdf8" />
              <path d="M40 24 q10 -8 16 0 q-2 8 -8 8 q-6 8 -11 1 Z M58 38 q12 -4 14 4 q-4 10 -12 10 q-4 -6 -2 -14 Z" fill="#4ade80" />
              <circle cx="47" cy="28" r="5" fill="#fff" opacity="0.35" />
            </g>
          )}
          {range(6).map((i) => (
            <g key={i} className="pet-orbit" style={{ ...pivot(60, 58), animationDelay: `${-i * 0.5}s` }}>
              <path d="M60 2 l2.4 5 l5.4 .6 l-4 3.8 l1 5.4 l-4.8 -2.7 l-4.8 2.7 l1 -5.4 l-4 -3.8 l5.4 -.6 Z" fill="#ffd23f" />
            </g>
          ))}
        </g>
      );
    case 'turtle:trick2':
      return (
        <g className="pet-shield" style={pivot(60, 76)}>
          <circle cx="60" cy="74" r="54" fill="#38bdf8" fillOpacity="0.2" stroke="#7dd3fc" strokeWidth="3" />
          <path d="M26 50 Q36 32 54 28" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
        </g>
      );
    case 'cat:trick5':
      return (
        <g className="pet-ghost" style={pivot(60, 60)}>
          <path d="M44 74 V46 Q44 28 60 28 Q76 28 76 46 V74 l-5 -5 l-5 5 l-6 -5 l-6 5 l-5 -5 Z" fill="#fff" />
          <path d="M46 36 L45 22 L56 29 Z M74 36 L75 22 L64 29 Z" fill="#fff" />
          <circle cx="54" cy="46" r="2.8" fill={INK} /><circle cx="66" cy="46" r="2.8" fill={INK} />
        </g>
      );
    default: return null;
  }
}
