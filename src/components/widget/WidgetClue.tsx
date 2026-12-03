import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { familyForms, maskAnswer } from '../../lib/answerMask';
import type { VocabularyWord } from '../../types';
import { LEVEL_COLOR, LEVEL_LABEL_ID } from '../flashcard/constants';
import { WidgetChoices } from './WidgetChoices';
import { WidgetTypeGuess } from './WidgetTypeGuess';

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
      <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
        <span className="text-base leading-none">💡</span>
        <span className="font-extrabold uppercase tracking-wide text-accent-cyan">
          {intl.formatMessage({ id: 'flashcard.guessTheWord' })}
        </span>
        {data.partOfSpeech && (
          <span className="font-medium text-accent-purple bg-accent-purple/10 px-2 py-0.5 rounded">{data.partOfSpeech}</span>
        )}
        <span className={`font-medium px-2 py-0.5 rounded ${LEVEL_COLOR[data.level] ?? ''}`}>
          {LEVEL_LABEL_ID[data.level] ? intl.formatMessage({ id: LEVEL_LABEL_ID[data.level] }) : data.level}
        </span>
        {!missed && (
          <button
            type="button"
            onClick={() => setTyping(!typing)}
            className="ml-auto flex items-center gap-1 text-text-muted hover:text-accent-cyan cursor-pointer"
          >
            <Icon icon={typing ? 'lucide:list' : 'lucide:keyboard'} width={12} />
            {intl.formatMessage({ id: typing ? 'widget.chooseInstead' : 'widget.typeInstead' })}
          </button>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5">
        <p className="text-[15px] font-semibold text-text-primary leading-snug">
          {maskAnswer(data.shortDefinition ?? data.definition, answer, family)}
        </p>
        {example && (
          <p className="text-[13px] text-text-muted italic leading-snug border-l-2 border-accent-purple/50 pl-2">
            {maskAnswer(example, answer, family)}
          </p>
        )}
      </div>

      {typing
        ? <WidgetTypeGuess answers={[answer, data.word]} onRight={onCorrect} />
        : <WidgetChoices answer={answer} onRight={onCorrect} onWrong={onMiss} />}

      <button
        type="button"
        onClick={onReveal}
        className={`btn-3d flex items-center justify-center gap-2 py-1.5 mb-1 text-sm cursor-pointer ${
          missed ? 'text-white bg-accent-cyan' : 'bg-bg-card text-text-secondary hover:text-accent-orange'
        }`}
      >
        <Icon icon={missed ? 'lucide:arrow-right' : 'solar:eye-bold'} width={16} />
        {intl.formatMessage({ id: missed ? 'widget.seeAnswer' : 'flashcard.revealAnswer' })}
      </button>
    </div>
  );
}
