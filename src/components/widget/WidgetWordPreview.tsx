import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { getMotherLanguage } from '../../lib/languages';
import type { WordPreview } from '../../lib/wordApi';
import { glass } from './widgetStyles';

/**
 * A looked-up word that's still being written: the top of `WidgetWordCard` from whatever's
 * finished, so the meaning shows a second or two in. Nothing here acts on the word — the
 * finished card replaces it.
 */
export function WidgetWordPreview({ preview }: { preview: WordPreview }) {
  const intl = useIntl();
  const ipa = preview.phonetics?.['en-US'] ?? Object.values(preview.phonetics ?? {})[0];
  const example = preview.examples?.[0];
  return (
    <div className="rounded-[14px] border border-white/20 bg-white/[0.06] p-3.5 space-y-3 animate-fade-in" aria-busy="true">
      <div>
        <p className="text-3xl font-semibold leading-tight break-words">{preview.headword ?? preview.word}</p>
        {ipa && <p className="text-[13px] text-white/65">/{ipa}/</p>}
      </div>
      {preview.partOfSpeech && <span className={glass.chip}>{preview.partOfSpeech}</span>}
      <div className="pt-3 border-t border-white/15 space-y-2">
        <p className={glass.heading}>{intl.formatMessage({ id: 'flashcard.definition' })}</p>
        <p className="text-sm leading-snug">{preview.shortDefinition ?? preview.definition}</p>
        {preview.translation && (
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-[10px] bg-white/10">
            <Icon icon="lucide:languages" width={16} className="shrink-0 text-white/65" />
            <div className="min-w-0">
              <span className="block text-[10px] uppercase tracking-[0.14em] text-white/55">{getMotherLanguage()}</span>
              <span className="text-sm font-semibold">{preview.translation}</span>
            </div>
          </div>
        )}
        {example && <p className="border-l-2 border-white/25 pl-2 text-[13px] text-white/65 italic leading-snug">{example}</p>}
      </div>
      <p className={`flex items-center gap-1.5 animate-pulse ${glass.muted}`}>
        <Icon icon="lucide:loader-circle" width={13} className="animate-spin" />
        {intl.formatMessage({ id: 'flashcard.writingRest' })}
      </p>
    </div>
  );
}
