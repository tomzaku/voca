import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { guessMatches } from '../../lib/learnRules';
import { glass } from './widgetStyles';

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
        className={`flex items-center gap-2 px-2.5 py-1.5 ${glass.field} ${wrong ? '!border-accent-red/70' : ''}`}
      >
        <input
          autoFocus
          value={guess}
          onChange={(e) => { setGuess(e.target.value); setWrong(false); }}
          placeholder={intl.formatMessage({ id: 'widget.typeTheWord' })}
          aria-label={intl.formatMessage({ id: 'widget.typeTheWord' })}
          className="flex-1 min-w-0 bg-transparent outline-none text-[13px] text-white placeholder:text-white/55"
        />
        <button type="submit" aria-label={intl.formatMessage({ id: 'widget.check' })} className={glass.tool}>
          <Icon icon="lucide:corner-down-left" width={15} />
        </button>
      </form>
      {wrong && <p className="text-xs text-white/65">{intl.formatMessage({ id: 'widget.notQuite' })}</p>}
    </div>
  );
}
