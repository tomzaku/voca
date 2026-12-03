import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { speakText } from '../../lib/tts';
import { wordUrl } from '../../lib/wordSearch';
import type { VocabularyWord } from '../../types';
import { openInVoca } from './widgetBridge';

const ipaOf = (data: VocabularyWord) => data.phonetics?.['en-US'] ?? Object.values(data.phonetics ?? {})[0];

/** The word itself, big, with its sound. */
export function WidgetHeadword({ data }: { data: VocabularyWord }) {
  const intl = useIntl();
  const headword = data.headword ?? data.word;
  const ipa = ipaOf(data);
  const label = intl.formatMessage({ id: 'word.readAloud' });
  return (
    <div className="text-center">
      <p className="text-3xl font-extrabold text-text-primary break-words leading-tight">{headword}</p>
      <div className="mt-1 flex items-center justify-center gap-2 text-sm text-text-muted">
        {ipa && <span>/{ipa}/</span>}
        {data.partOfSpeech && <span className="italic">{data.partOfSpeech}</span>}
        <button
          type="button"
          onClick={() => void speakText(headword, { phonetics: data.phonetics })}
          title={label}
          aria-label={label}
          className="w-8 h-8 rounded-full flex items-center justify-center bg-accent-cyan/10 text-accent-cyan hover:bg-accent-cyan/20 cursor-pointer"
        >
          <Icon icon="lucide:volume-2" width={16} />
        </button>
      </div>
    </div>
  );
}

/** What it means: in your language, in simple English, and in one example. */
export function WidgetMeaning({ data }: { data: VocabularyWord }) {
  const intl = useIntl();
  const example = data.examples[0];
  const exampleTranslation = data.exampleTranslations?.[0];
  return (
    <div className="space-y-2 rounded-2xl bg-bg-tertiary/60 px-4 py-3 animate-fade-in">
      {data.translation && <p className="text-lg font-bold text-accent-cyan leading-snug">{data.translation}</p>}
      <p className="text-sm text-text-secondary leading-snug">{data.shortDefinition ?? data.definition}</p>
      {example && (
        <p className="text-sm text-text-muted italic leading-snug border-l-2 border-accent-purple/50 pl-2">
          {example}
          {exampleTranslation && <span className="block not-italic text-xs mt-0.5">{exampleTranslation}</span>}
        </p>
      )}
      <button
        type="button"
        onClick={() => openInVoca(wordUrl(data.word))}
        className="flex items-center gap-1 text-xs font-semibold text-text-muted hover:text-accent-cyan cursor-pointer"
      >
        {intl.formatMessage({ id: 'widget.openWord' })}
        <Icon icon="lucide:arrow-up-right" width={13} />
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
