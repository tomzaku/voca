import type { ReactNode } from 'react';
import type { AnimalId } from '../../lib/companion';
import { PERCH } from './perch';

/** Each pet's home: a forest floor, a moonlit branch-line, a living room, a pond. */
const SCENES: Record<AnimalId, ReactNode> = {
  fox: (
    <>
      <defs><linearGradient id="pet-sky-fox" x2="0" y2="1"><stop stopColor="#ffd9a0" /><stop offset="1" stopColor="#fff1d6" /></linearGradient></defs>
      <rect width="400" height="270" fill="url(#pet-sky-fox)" />
      <circle cx="306" cy="74" r="30" fill="#fff6cf" />
      <path d="M0 176 Q70 120 150 164 T310 148 T400 168 V270 H0 Z" fill="#f3b26b" />
      <g fill="#d9823b"><path d="M42 206 L70 88 L98 206 Z" /><path d="M300 208 L334 74 L368 208 Z" /></g>
      <g fill="#c06a2c"><path d="M88 210 L110 122 L132 210 Z" /><path d="M262 210 L282 128 L302 210 Z" /></g>
      <path d="M0 212 Q100 198 200 208 T400 204 V270 H0 Z" fill="#8fb55a" />
      <path d="M0 236 Q120 226 240 234 T400 230 V270 H0 Z" fill="#7aa348" />
      <g><path d="M70 224 h7 v12 h-7 Z" fill="#fff4e0" /><path d="M62 226 q11 -17 23 0 Z" fill="#e2503f" /><path d="M336 220 h6 v10 h-6 Z" fill="#fff4e0" /><path d="M330 222 q9 -14 18 0 Z" fill="#e2503f" /></g>
    </>
  ),
  owl: (
    <>
      <defs><linearGradient id="pet-sky-owl" x2="0" y2="1"><stop stopColor="#1e1b4b" /><stop offset="1" stopColor="#5b4bb0" /></linearGradient></defs>
      <rect width="400" height="270" fill="url(#pet-sky-owl)" />
      <circle cx="96" cy="78" r="30" fill="#fef3c7" /><circle cx="86" cy="70" r="5" fill="#fbe3a0" /><circle cx="104" cy="88" r="7" fill="#fbe3a0" />
      <path d="M0 186 Q90 136 180 178 T400 160 V270 H0 Z" fill="#3b3486" />
      <g fill="#2a2563"><path d="M26 214 L52 118 L78 214 Z" /><path d="M322 214 L350 104 L378 214 Z" /><path d="M280 214 L300 142 L320 214 Z" /></g>
      <path d="M0 212 Q110 200 220 210 T400 206 V270 H0 Z" fill="#2f5d50" />
      <path d="M0 238 Q130 228 250 236 T400 232 V270 H0 Z" fill="#274e44" />
    </>
  ),
  cat: (
    <>
      <rect width="400" height="270" fill="#fbe3d6" />
      <g fill="#f7d3c1">{[20, 100, 180, 260, 340].map((x) => <rect key={x} x={x} width="30" height="210" />)}</g>
      <rect x="66" y="44" width="116" height="102" rx="10" fill="#fff" /><rect x="74" y="52" width="100" height="86" rx="5" fill="#a5dcf7" />
      <circle cx="148" cy="76" r="12" fill="#fff3b0" /><path d="M74 122 Q98 104 124 120 T174 114 V138 H74 Z" fill="#8fd19a" />
      <path d="M124 52 V138 M74 95 H174" stroke="#fff" strokeWidth="5" />
      <rect y="206" width="400" height="8" fill="#fff" /><rect y="214" width="400" height="56" fill="#d9a679" />
      <path d="M0 232 H400 M0 250 H400" stroke="#c89263" strokeWidth="2" />
      <ellipse cx="190" cy="248" rx="126" ry="15" fill="#8ec5d6" /><ellipse cx="190" cy="248" rx="104" ry="10" fill="none" stroke="#fff" strokeWidth="2.5" opacity="0.7" />
    </>
  ),
  turtle: (
    <>
      <defs><linearGradient id="pet-sky-turtle" x2="0" y2="1"><stop stopColor="#a5e3f9" /><stop offset="1" stopColor="#e4f9f0" /></linearGradient></defs>
      <rect width="400" height="270" fill="url(#pet-sky-turtle)" />
      <circle cx="318" cy="62" r="24" fill="#fff3b0" />
      <g fill="#fff" opacity="0.9"><path d="M54 78 a14 14 0 0 1 27 -6 a11 11 0 0 1 17 12 H54 a4 4 0 0 1 0 -6 Z" /></g>
      <path d="M0 152 Q90 128 190 148 T400 140 V200 H0 Z" fill="#8fd6a8" />
      <path d="M0 164 H400 V222 H0 Z" fill="#5ec4dc" />
      <g stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.65"><path d="M40 182 h26" /><path d="M150 176 h18" /><path d="M250 190 h30" /><path d="M340 178 h16" /></g>
      <g><ellipse cx="112" cy="196" rx="22" ry="6" fill="#4fae71" /><circle cx="118" cy="190" r="6" fill="#ff9fc0" /><ellipse cx="290" cy="204" rx="17" ry="5" fill="#4fae71" /></g>
      <path d="M0 216 Q100 204 200 214 T400 208 V270 H0 Z" fill="#f2dba4" />
      <path d="M0 240 Q120 230 240 238 T400 234 V270 H0 Z" fill="#e8ca86" />
      <g stroke="#3f9a60" strokeWidth="5" strokeLinecap="round" fill="none"><path d="M22 224 Q20 190 30 166" /><path d="M32 226 Q34 200 46 184" /><path d="M378 222 Q382 194 372 172" /></g>
    </>
  ),
};

/** Drifting leaves, twinkling stars, dust in the light, bubbles. */
const AMBIENT: Record<AnimalId, { spots: [number, number][]; dot: ReactNode }> = {
  fox: { spots: [[12, 4], [34, -6], [55, 2], [74, -4], [88, 8]], dot: <path d="M0 6 Q6 -2 14 2 Q10 12 0 6 Z" fill="#e2703a" /> },
  owl: { spots: [[8, 10], [40, 14], [52, 34], [66, 9], [78, 26], [92, 14]], dot: <path d="M7 0 L9 5 L14 7 L9 9 L7 14 L5 9 L0 7 L5 5 Z" fill="#fff6c8" /> },
  cat: { spots: [[24, 46], [34, 62], [44, 40], [30, 70]], dot: <circle cx="7" cy="7" r="2.4" fill="#fff" /> },
  turtle: { spots: [[20, 74], [44, 70], [62, 76], [82, 72]], dot: <circle cx="7" cy="7" r="5" fill="#fff" fillOpacity="0.35" stroke="#fff" strokeWidth="1.5" /> },
};

export function PetScene({ animalId }: { animalId: AnimalId }) {
  const { spots, dot } = AMBIENT[animalId];
  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden>
      <svg viewBox="0 0 400 270" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 w-full h-full">{SCENES[animalId]}</svg>
      {spots.map(([x, y], i) => (
        <svg
          key={i} width="14" height="14" viewBox="0 0 14 14" className="pet-ambient absolute"
          style={{ left: `${x}%`, top: `${y}%`, ['--t' as string]: animalId === 'owl' ? `${2 + (i % 3)}s` : `${8 + (i % 3) * 2}s`, ['--d' as string]: `${-i * 2.3}s` }}
        >
          {dot}
        </svg>
      ))}
      {animalId === 'cat' && (
        <svg width="112" height={PERCH.y + 22} viewBox={`0 0 112 ${PERCH.y + 22}`} className="absolute bottom-3 -translate-x-1/2" style={{ left: `${PERCH.x}%` }}>
          <rect x="47" y="8" width="18" height={PERCH.y + 6} fill="#e3c08d" />
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M47 ${18 + i * 8} l18 -4`} stroke="#c79a5e" strokeWidth="2.5" />)}
          <rect x="6" y="2" width="100" height="12" rx="6" fill="#b86b77" />
          <rect x="20" y={PERCH.y + 11} width="72" height="11" rx="5" fill="#b86b77" />
        </svg>
      )}
    </div>
  );
}
