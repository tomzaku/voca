import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useIsPro } from '../../hooks/useProStatus';
import { useWordDoodle } from '../../hooks/useWordDoodle';
import { speakText } from '../../lib/tts';
import type { VocabularyWord } from '../../types';
import { LEVEL_LABEL_ID } from '../flashcard/constants';

/**
 * A looked-up word as Voca's demo shows it: the word big with its sound, its sounds, kind and
 * level on one line, the meaning, an example on a purple bar, and words like it to look up next.
 */
export function WidgetLookupCard({ data, onSearch }: { data: VocabularyWord; onSearch: (word: string) => void }) {
  const intl = useIntl();
  const headword = data.headword ?? data.word;
  const ipa = data.phonetics?.['en-US'] ?? Object.values(data.phonetics ?? {})[0];
  const example = data.examples[0];
  const speakLabel = intl.formatMessage({ id: 'word.readAloud' });
  const { isPro } = useIsPro();
  const doodle = useWordDoodle(data, isPro);
  const related = (data.synonyms ?? []).slice(0, 5);

  return (
    <div className="space-y-2.5 animate-bounce-in">
      <div className="flex items-center gap-2.5">
        <p className="min-w-0 text-[26px] font-extrabold leading-tight break-words">{headword}</p>
        <button
          type="button"
          onClick={() => void speakText(headword, { phonetics: data.phonetics })}
          title={speakLabel}
          aria-label={speakLabel}
          className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-accent-purple/20 text-accent-purple hover:bg-accent-purple/30 cursor-pointer transition-colors"
        >
          <Icon icon="lucide:volume-2" width={15} />
        </button>
        <span className="flex-1" />
        {doodle && (
          <img src={doodle} alt={intl.formatMessage({ id: 'word.doodleAlt' }, { word: data.word })} className="shrink-0 w-12 h-12 object-contain doodle-ink animate-fade-in" />
        )}
      </div>
      <p className="flex items-center flex-wrap gap-x-1.5 text-[13px] text-white/60">
        {ipa && <span>/{ipa}/</span>}
        {data.partOfSpeech && <><span>·</span><span>{data.partOfSpeech}</span></>}
        <span>·</span>
        <span className="rounded-md px-1.5 text-[11px] font-bold bg-accent-yellow/20 text-accent-yellow">
          {LEVEL_LABEL_ID[data.level] ? intl.formatMessage({ id: LEVEL_LABEL_ID[data.level] }) : data.level}
        </span>
      </p>
      <p className="text-[14px] leading-relaxed">{data.shortDefinition ?? data.definition}</p>
      {data.translation && (
        <p className="flex items-center gap-1.5 text-[13px] text-white/75">
          <Icon icon="lucide:languages" width={14} className="shrink-0 text-white/55" /> {data.translation}
        </p>
      )}
      {example && (
        <button
          type="button"
          onClick={() => void speakText(example)}
          title={speakLabel}
          className="w-full text-left px-3 py-2 border-l-[3px] border-accent-purple bg-accent-purple/10 rounded-r-lg text-[13.5px] italic leading-snug cursor-pointer hover:bg-accent-purple/15"
        >
          “{example}”
          {data.exampleTranslations?.[0] && <span className="block not-italic text-[12px] text-white/60 mt-0.5">{data.exampleTranslations[0]}</span>}
        </button>
      )}
      {related.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {related.map((w) => (
            <button key={w} type="button" onClick={() => onSearch(w)} className="px-2.5 py-0.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[12px] text-white/80 cursor-pointer">
              {w}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
