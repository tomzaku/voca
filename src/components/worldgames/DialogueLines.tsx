import { useEffect, useRef } from 'react';
import { FormattedMessage } from 'react-intl';
import type { Dialogue } from '../../data/englishDialogues';
import type { LineScore } from './useLineScores';

/** A line's words: heard ones green; once the line is over, missed ones red. */
function Words({ text, score, done }: { text: string; score: LineScore | null; done: boolean }) {
  if (!score) return <>{text}</>;
  // As written, capitals and all, when the graded words pair up with it.
  const raw = text.split(/\s+/);
  const paired = raw.length === score.words.length;
  return score.words.map((w, i) => (
    <span key={i} className={w.ok ? 'text-accent-green' : done ? 'text-accent-red' : ''}>{paired ? raw[i] : w.word}{' '}</span>
  ));
}

/** The dialogue: the line being read in a box, the rest around it, each scored as it was read. */
export function DialogueLines({ dialogue, at, mine, name, scoreAt }: {
  dialogue: Dialogue;
  at: number;
  mine: 'a' | 'b';
  name: string;
  scoreAt: (at: number) => LineScore | null;
}) {
  const listRef = useRef<HTMLOListElement>(null);
  // Keep the line being read in view.
  useEffect(() => { listRef.current?.querySelector('[data-now="true"]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [at, dialogue.id]);

  return (
    <ol ref={listRef} className="space-y-1 overflow-y-auto min-h-0 flex-1 max-h-[38vh] -mx-1 px-1">
      {dialogue.lines.map((l, i) => {
        const now = i === at, done = i < at, me = l.speaker === mine;
        const score = scoreAt(i);
        return (
          <li key={i} data-now={now} className={now ? 'rounded-2xl bg-bg-primary px-4 py-3 text-[16px] leading-snug' : `px-4 py-1 text-[14px] leading-snug ${done ? 'text-text-secondary' : 'text-text-muted'}`}>
            <span className={`font-extrabold mr-1.5 ${me ? 'text-accent-cyan' : 'text-accent-purple'}`}>
              {me ? <FormattedMessage id="world.duelYou" /> : name}:
            </span>
            <Words text={l.text} score={score} done={done} />
            {done && (
              <span className={`ml-1 text-[11px] font-extrabold ${score && score.pct >= 70 ? 'text-accent-green' : 'text-text-muted'}`}>
                {score ? `${score.pct}%` : '—'}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
