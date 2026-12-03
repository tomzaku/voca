import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { guessMatches } from '../../lib/learnRules';

/** Type the word. A wrong try just says so; you can keep trying or reveal it. */
export function WidgetTypeGuess({ answers, onRight }: { answers: string[]; onRight: () => void }) {
  const intl = useIntl();
  const [guess, setGuess] = useState('');
  const [wrong, setWrong] = useState(false);

  const check = () => {
    if (!guess.trim()) return;
    if (answers.some((a) => guessMatches(guess.replace(/\s+/g, ' '), a))) onRight();
    else setWrong(true);
  };

  return (
    <div className="space-y-1">
      <form
        onSubmit={(e) => { e.preventDefault(); check(); }}
        className={`flex items-center gap-2 px-3 py-2 rounded-2xl border-2 bg-bg-tertiary/50 ${
          wrong ? 'border-accent-red/60' : 'border-border focus-within:border-accent-cyan/60'
        }`}
      >
        <input
          autoFocus
          value={guess}
          onChange={(e) => { setGuess(e.target.value); setWrong(false); }}
          placeholder={intl.formatMessage({ id: 'widget.typeTheWord' })}
          aria-label={intl.formatMessage({ id: 'widget.typeTheWord' })}
          className="flex-1 min-w-0 bg-transparent outline-none text-sm font-semibold text-text-primary placeholder:text-text-muted"
        />
        <button type="submit" aria-label={intl.formatMessage({ id: 'widget.check' })} className="text-accent-cyan cursor-pointer">
          <Icon icon="lucide:corner-down-left" width={16} />
        </button>
      </form>
      {wrong && <p className="text-xs text-accent-red">{intl.formatMessage({ id: 'widget.notQuite' })}</p>}
    </div>
  );
}
