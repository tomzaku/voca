import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { speakText } from '../../lib/tts';
import { wordUrl } from '../../lib/wordSearch';
import type { VocabularyWord } from '../../types';
import { openInVoca } from './widgetBridge';
import { glass } from './widgetStyles';

const ipaOf = (data: VocabularyWord) => data.phonetics?.['en-US'] ?? Object.values(data.phonetics ?? {})[0];

/** The word itself, with its sound. */
export function WidgetHeadword({ data }: { data: VocabularyWord }) {
  const intl = useIntl();
  const headword = data.headword ?? data.word;
  const ipa = ipaOf(data);
  const label = intl.formatMessage({ id: 'word.readAloud' });
  return (
    <div className="flex items-center gap-2">
      <div className="min-w-0">
        <p className="text-2xl font-semibold leading-tight break-words">{headword}</p>
        <p className="text-[13px] text-white/65">
          {ipa && <span>/{ipa}/</span>}
          {ipa && data.partOfSpeech && ' · '}
          {data.partOfSpeech && <span className="italic">{data.partOfSpeech}</span>}
        </p>
      </div>
      <button
        type="button"
        onClick={() => void speakText(headword, { phonetics: data.phonetics })}
        title={label}
        aria-label={label}
        className={`ml-auto ${glass.tool}`}
      >
        <Icon icon="lucide:volume-2" width={18} />
      </button>
    </div>
  );
}

/** What it means: in your language, in simple English, and in one example. */
export function WidgetMeaning({ data }: { data: VocabularyWord }) {
  const intl = useIntl();
  const example = data.examples[0];
  const exampleTranslation = data.exampleTranslations?.[0];
  return (
    <div className="space-y-1.5 animate-fade-in">
      {data.translation && <p className="text-base font-semibold leading-snug">{data.translation}</p>}
      <p className="text-[13px] text-white/85 leading-snug">{data.shortDefinition ?? data.definition}</p>
      {example && (
        <p className="text-[13px] text-white/65 italic leading-snug border-l-2 border-white/25 pl-2">
          {example}
          {exampleTranslation && <span className="block not-italic text-xs mt-0.5">{exampleTranslation}</span>}
        </p>
      )}
      <button type="button" onClick={() => openInVoca(wordUrl(data.word))} className={glass.link}>
        {intl.formatMessage({ id: 'widget.openWord' })}
      </button>
    </div>
  );
}

/** A looked-up word, meaning shown. */
export function WidgetWordCard({ data }: { data: VocabularyWord }) {
  return (
    <div className="space-y-3">
      <WidgetHeadword data={data} />
      <WidgetMeaning data={data} />
    </div>
  );
}
