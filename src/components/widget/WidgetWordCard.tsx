import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useIsPro } from '../../hooks/useProStatus';
import { useWordDoodle } from '../../hooks/useWordDoodle';
import { getMotherLanguage } from '../../lib/languages';
import { speakText } from '../../lib/tts';
import { wordUrl } from '../../lib/wordSearch';
import type { VocabularyWord } from '../../types';
import { LEVEL_LABEL_ID } from '../flashcard/constants';
import { openInVoca } from './widgetBridge';
import { WidgetSayIt } from './WidgetSayIt';
import { glass } from './widgetStyles';

const ipaOf = (data: VocabularyWord) => data.phonetics?.['en-US'] ?? Object.values(data.phonetics ?? {})[0];

/**
 * The revealed flash card, as Voca's own card lays it out: the word big with
 * its doodle, sound and tags, then its meaning, in your language, and in use.
 * Only ever shown once the word is out: the drawing would give it away.
 * `children` go above the word (how the guess went).
 */
export function WidgetWordCard({ data, tags, children }: {
  data: VocabularyWord;
  /** Extra tags after part of speech and level (where you stand with the word). */
  tags?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const intl = useIntl();
  const headword = data.headword ?? data.word;
  const ipa = ipaOf(data);
  const example = data.examples[0];
  const exampleTranslation = data.exampleTranslations?.[0];
  const speakLabel = intl.formatMessage({ id: 'word.readAloud' });
  const { isPro } = useIsPro();
  const doodle = useWordDoodle(data, isPro);

  return (
    <div className="rounded-[14px] border border-white/20 bg-white/[0.06] p-3.5 space-y-3 animate-bounce-in">
      {children}
      <div className="flex items-start gap-3">
        {doodle && (
          <img
            src={doodle}
            alt={intl.formatMessage({ id: 'word.doodleAlt' }, { word: data.word })}
            className="shrink-0 w-16 h-16 object-contain doodle-ink animate-fade-in"
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-3xl font-semibold leading-tight break-words">{headword}</p>
          {ipa && <p className="text-[13px] text-white/65">/{ipa}/</p>}
        </div>
        <button
          type="button"
          onClick={() => void speakText(headword, { phonetics: data.phonetics })}
          title={speakLabel}
          aria-label={speakLabel}
          className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center bg-white/15 hover:bg-white/25 cursor-pointer transition-colors"
        >
          <Icon icon="lucide:volume-2" width={17} />
        </button>
      </div>
      <div className="flex items-center flex-wrap gap-1.5">
        {data.partOfSpeech && <span className={glass.chip}>{data.partOfSpeech}</span>}
        <span className={glass.chip}>
          {LEVEL_LABEL_ID[data.level] ? intl.formatMessage({ id: LEVEL_LABEL_ID[data.level] }) : data.level}
        </span>
        {tags}
      </div>
      <WidgetSayIt key={data.word} data={data} word={headword} />

      <div className="pt-3 border-t border-white/15 space-y-2">
        <p className={glass.heading}>{intl.formatMessage({ id: 'flashcard.definition' })}</p>
        <p className="text-sm leading-snug">{data.shortDefinition ?? data.definition}</p>
        {data.translation && (
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-[10px] bg-white/10">
            <Icon icon="lucide:languages" width={16} className="shrink-0 text-white/65" />
            <div className="min-w-0">
              <span className="block text-[10px] uppercase tracking-[0.14em] text-white/55">{getMotherLanguage()}</span>
              <span className="text-sm font-semibold">{data.translation}</span>
            </div>
          </div>
        )}
        {example && (
          <div className="flex items-start gap-2 border-l-2 border-white/25 pl-2">
            <p className="flex-1 min-w-0 text-[13px] text-white/65 italic leading-snug">
              {example}
              {exampleTranslation && <span className="block not-italic text-xs mt-0.5">{exampleTranslation}</span>}
            </p>
            <button
              type="button"
              onClick={() => void speakText(example)}
              title={speakLabel}
              aria-label={speakLabel}
              className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/25 cursor-pointer transition-colors"
            >
              <Icon icon="lucide:volume-2" width={14} />
            </button>
          </div>
        )}
        <button type="button" onClick={() => openInVoca(wordUrl(data.word))} className={glass.link}>
          {intl.formatMessage({ id: 'widget.openWord' })}
        </button>
      </div>
    </div>
  );
}
