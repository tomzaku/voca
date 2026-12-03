import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { familyForms, maskAnswer } from '../../lib/answerMask';
import type { VocabularyWord } from '../../types';
import { LEVEL_LABEL_ID } from '../flashcard/constants';
import { WidgetChoices } from './WidgetChoices';
import { WidgetTypeGuess } from './WidgetTypeGuess';
import { glass } from './widgetStyles';

/**
 * The flash card's front: the meaning as a clue with the word hidden, and a
 * guess (four choices, or typed). `onMiss` is a wrong choice: the round is
 * over, and the next step is to see the answer.
 */
export function WidgetClue({ data, missed, onCorrect, onMiss, onReveal }: {
  data: VocabularyWord;
  missed: boolean;
  onCorrect: () => void;
  onMiss: () => void;
  onReveal: () => void;
}) {
  const intl = useIntl();
  const [typing, setTyping] = useState(false);
  const answer = data.headword ?? data.word;
  const family = familyForms(data.wordFamily);
  const example = data.examples[0];

  return (
    <div className="h-full flex flex-col gap-2.5 animate-fade-in">
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className={glass.heading}>{intl.formatMessage({ id: 'flashcard.guessTheWord' })}</span>
        {data.partOfSpeech && <span className={glass.chip}>{data.partOfSpeech}</span>}
        <span className={glass.chip}>
          {LEVEL_LABEL_ID[data.level] ? intl.formatMessage({ id: LEVEL_LABEL_ID[data.level] }) : data.level}
        </span>
        {!missed && (
          <button
            type="button"
            onClick={() => setTyping(!typing)}
            title={intl.formatMessage({ id: typing ? 'widget.chooseInstead' : 'widget.typeInstead' })}
            aria-label={intl.formatMessage({ id: typing ? 'widget.chooseInstead' : 'widget.typeInstead' })}
            className={`ml-auto ${glass.tool}`}
          >
            <Icon icon={typing ? 'lucide:list' : 'lucide:keyboard'} width={15} />
          </button>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5">
        <p className="text-sm font-medium leading-snug">
          {maskAnswer(data.shortDefinition ?? data.definition, answer, family)}
        </p>
        {example && (
          <p className="text-[13px] text-white/65 italic leading-snug border-l-2 border-white/25 pl-2">
            {maskAnswer(example, answer, family)}
          </p>
        )}
      </div>

      {typing
        ? <WidgetTypeGuess answers={[answer, data.word]} onRight={onCorrect} />
        : <WidgetChoices answer={answer} onRight={onCorrect} onWrong={onMiss} />}

      <button type="button" onClick={onReveal} className={`flex items-center justify-center gap-1.5 py-1.5 ${glass.pill}`}>
        <Icon icon={missed ? 'lucide:arrow-right' : 'lucide:eye'} width={14} />
        {intl.formatMessage({ id: missed ? 'widget.seeAnswer' : 'flashcard.revealAnswer' })}
      </button>
    </div>
  );
}
