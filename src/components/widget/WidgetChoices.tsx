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
    <div className="grid grid-cols-2 gap-1.5">
      {options.map((option, i) => {
        const isAnswer = !!picked && guessMatches(option, answer);
        const isWrong = picked === option && !isAnswer;
        return (
          <button
            key={option}
            type="button"
            onClick={() => pick(option)}
            disabled={!!picked}
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[10px] border text-[13px] font-medium text-left transition-colors ${
              isWrong
                ? 'border-accent-red/70 bg-accent-red/20 animate-shake'
                : isAnswer
                  ? 'border-accent-green/70 bg-accent-green/20'
                  : picked
                    ? 'border-white/10 bg-white/[0.04] text-white/50'
                    : 'border-white/20 bg-white/[0.06] hover:bg-white/[0.14] cursor-pointer'
            }`}
          >
            <span className="text-[11px] font-semibold text-white/55">{String.fromCharCode(65 + i)}</span>
            <span className="min-w-0 break-words">{option}</span>
          </button>
        );
      })}
    </div>
  );
}
