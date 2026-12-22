import type { ReactNode } from 'react';

/** The world's bottom card, in the call screen's look: a frosted panel in the theme's colours. */
export function GlassCard({ width = 440, children }: { width?: number; children: ReactNode }) {
  return (
    <div
      style={{ width: `min(94%, ${width}px)` }}
      className="world-card px-in-up absolute bottom-[calc(3.75rem+var(--sab))] sm:bottom-[calc(0.5rem+var(--sab))] left-1/2 -translate-x-1/2 z-20 max-h-[calc(100%-8rem-var(--sat)-var(--sab))] flex flex-col rounded-3xl border border-border bg-bg-secondary/90 backdrop-blur-xl shadow-2xl text-text-primary"
    >
      <div className="p-5 overflow-y-auto min-h-0">{children}</div>
    </div>
  );
}
