import { FormattedMessage } from 'react-intl';
import type { PlayerTotal } from './useLineScores';

function Player({ who, total, count, win, color }: { who: React.ReactNode; total: PlayerTotal; count: number; win: boolean; color: string }) {
  return (
    <div className={`rounded-2xl px-4 py-3 text-center ${win ? 'bg-accent-yellow/15 ring-1 ring-accent-yellow/50' : 'bg-bg-primary'}`}>
      <p className={`text-[13px] font-extrabold ${color}`}>{win && '🏆 '}{who}</p>
      <p className="text-[30px] font-extrabold leading-tight tabular-nums">{total.heard ? `${total.pct}%` : '—'}</p>
      <p className="text-[12px] text-text-muted">
        {total.heard
          ? <FormattedMessage id="world.talkLinesClear" values={{ n: total.lines, count }} />
          : <FormattedMessage id="world.talkNoCaptions" />}
      </p>
    </div>
  );
}

/** The end of a dialogue: how much of each of your lines came through, side by side. */
export function CallScoreboard({ name, me, them, myCount, theirCount }: {
  name: string;
  me: PlayerTotal;
  them: PlayerTotal;
  myCount: number;
  theirCount: number;
}) {
  const both = me.heard && them.heard;
  return (
    <div className="mt-3 animate-fade-in">
      <p className="mb-2 text-[13px] font-extrabold text-text-secondary"><FormattedMessage id="world.talkScoreTitle" /></p>
      <div className="grid grid-cols-2 gap-2">
        <Player who={<FormattedMessage id="world.duelYou" />} total={me} count={myCount} win={both && me.pct > them.pct} color="text-accent-cyan" />
        <Player who={name} total={them} count={theirCount} win={both && them.pct > me.pct} color="text-accent-purple" />
      </div>
    </div>
  );
}
