import { useMemo, useState } from 'react';
import { choiceOptions, guessMatches } from '../../lib/learnRules';
import { getActiveWordList } from '../../lib/wordService';

/**
 * Four words, one of them right. One pick only, as on Voca's own card: a
 * wrong pick shows the answer and ends the round.
 */
export function WidgetChoices({ answer, onRight, onWrong }: {
  answer: string;
  onRight: () => void;
  onWrong: () => void;
}) {
  const options = useMemo(() => choiceOptions(answer, getActiveWordList().map((w) => w.word)), [answer]);
  const [picked, setPicked] = useState<string | null>(null);

  const pick = (option: string) => {
    if (picked) return;
    setPicked(option);
    if (guessMatches(option, answer)) onRight();
    else onWrong();
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      {options.map((option, i) => {
        const isAnswer = !!picked && guessMatches(option, answer);
        const isWrong = picked === option && !isAnswer;
        return (
          <button
            key={option}
            type="button"
            onClick={() => pick(option)}
            disabled={!!picked}
            style={{ animationDelay: `${i * 60}ms` }}
            className={`flex items-center gap-2 px-2.5 py-2 rounded-2xl border-2 text-sm font-extrabold text-left animate-tile-in transition-all ${
              isWrong
                ? 'border-accent-red bg-accent-red/15 text-accent-red animate-shake'
                : isAnswer
                  ? 'border-accent-green bg-accent-green/15 text-accent-green'
                  : picked
                    ? 'border-border bg-bg-tertiary/60 text-text-muted opacity-60'
                    : 'border-border bg-bg-tertiary/60 text-text-primary hover:border-accent-cyan hover:text-accent-cyan hover:-translate-y-0.5 cursor-pointer'
            }`}
          >
            <span className="w-5 h-5 shrink-0 rounded-md flex items-center justify-center text-[10px] font-bold border border-border-light text-text-muted">
              {String.fromCharCode(65 + i)}
            </span>
            <span className="min-w-0 break-words">{option}</span>
          </button>
        );
      })}
    </div>
  );
}
