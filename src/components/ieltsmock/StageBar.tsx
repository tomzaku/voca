import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';

// What every part of the mock test has at its foot: the clock, how much is
// answered, and handing it in.

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function StageBar({ left, answered, total, children }: { left?: number; answered?: number; total?: number; children: React.ReactNode }) {
  const intl = useIntl();
  return (
    <div className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[5] mt-4 mx-auto max-w-2xl p-2 rounded-2xl border border-border bg-bg-card/95 backdrop-blur shadow-lg flex flex-wrap items-center gap-2">
      {left !== undefined && (
        <span title={intl.formatMessage({ id: 'ielts.timeLeft' })} className={`flex items-center gap-1.5 px-2 text-sm font-bold tabular-nums ${left < 300 ? 'text-accent-orange' : 'text-text-secondary'}`}>
          <Icon icon="lucide:clock" width={15} /> {clock(left)}
        </span>
      )}
      {total !== undefined && <span className="text-sm font-bold tabular-nums text-text-muted">{answered}/{total}</span>}
      <span className="flex-1" />
      {children}
    </div>
  );
}

export const BAR_BUTTON = 'h-10 px-5 rounded-full text-sm font-bold bg-accent-cyan text-bg-primary hover:opacity-90 disabled:opacity-40 cursor-pointer disabled:cursor-default flex items-center gap-2';

/** Hands in — asking first when some of it is blank, as there's no going back. */
export function HandIn({ blank, onHandIn }: { blank: number; onHandIn: () => void }) {
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (!asking) return;
    const t = setTimeout(() => setAsking(false), 4000);
    return () => clearTimeout(t);
  }, [asking]);
  return (
    <button onClick={() => (blank && !asking ? setAsking(true) : onHandIn())} className={`${BAR_BUTTON} ${asking && blank ? 'bg-accent-orange' : ''}`}>
      <FormattedMessage id={asking && blank ? 'ielts.handInAnyway' : 'ielts.handIn'} values={{ count: blank }} />
    </button>
  );
}
