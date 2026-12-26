import { useState } from 'react';
import { useIntl } from 'react-intl';
import type { Point } from '../lib/ieltsBand';

// How a band has moved, attempt by attempt, against the one being aimed for
// (the dashed line). Small enough to sit in a card, so no axis: the point under
// the pointer says its own band and date. Two points at least.

const W = 240, H = 44, PAD = 7;

export function BandTrend({ points, target, label }: { points: Point[]; target: number | null; label: string }) {
  const intl = useIntl();
  const [at, setAt] = useState<number | null>(null);
  const bands = [...points.map((p) => p.band), ...(target === null ? [] : [target])];
  // At least two bands tall, so half a band doesn't look like a leap.
  const middle = (Math.min(...bands) + Math.max(...bands)) / 2;
  const half = Math.max(1, (Math.max(...bands) - Math.min(...bands)) / 2);
  const y = (band: number) => PAD + ((middle + half - band) / (half * 2)) * (H - PAD * 2);
  const x = (i: number) => PAD + (i / (points.length - 1)) * (W - PAD * 2);
  const shown = at ?? points.length - 1;
  const p = points[shown];
  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`} className="block w-full h-auto touch-pan-y" role="img"
        aria-label={intl.formatMessage({ id: 'ielts.trend' }, { skill: label, bands: points.map((q) => q.band.toFixed(1)).join(', ') })}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const to = ((e.clientX - box.left) / box.width) * W;
          setAt(points.reduce((best, _, i) => (Math.abs(x(i) - to) < Math.abs(x(best) - to) ? i : best), 0));
        }}
        onPointerLeave={() => setAt(null)}
      >
        {target !== null && <line x1={0} x2={W} y1={y(target)} y2={y(target)} stroke="var(--color-text-muted)" strokeWidth={1} strokeDasharray="4 4" opacity={0.7} />}
        <polyline points={points.map((q, i) => `${x(i)},${y(q.band)}`).join(' ')} fill="none" stroke="var(--color-accent-cyan)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={x(shown)} cy={y(p.band)} r={4.5} fill="var(--color-accent-cyan)" stroke="var(--color-bg-card)" strokeWidth={2} />
      </svg>
      {at !== null && (
        <span className="absolute -top-6 px-2 py-0.5 rounded-md border border-border bg-bg-card text-[11px] font-bold text-text-primary tabular-nums whitespace-nowrap shadow-sm pointer-events-none -translate-x-1/2" style={{ left: `${Math.min(80, Math.max(20, (x(shown) / W) * 100))}%` }}>
          {p.band.toFixed(1)} · {intl.formatDate(p.at, { day: 'numeric', month: 'short' })}
        </span>
      )}
    </div>
  );
}
