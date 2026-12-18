import { FormattedMessage } from 'react-intl';
import { Icon } from '@iconify/react';
import { getMotherLanguage } from '../../lib/languages';
import type { WordPreview } from '../../lib/wordApi';
import { PosChip } from './parts';
import { PhoneticList } from './RevealedView';

/**
 * A word that's still being written: the part that's finished, laid out like the
 * top of `RevealedView` so the full card lands in the same place. Nothing here is
 * interactive — the finished word replaces it within seconds.
 */
export function PreviewView({ preview }: { preview: WordPreview }) {
  const headword = preview.headword || preview.word;
  const examples = preview.examples ?? [];
  return (
    <div className="card-game border-accent-purple p-6 animate-fade-in" aria-busy="true">
      <h1 className="text-3xl sm:text-5xl font-display font-extrabold leading-tight text-text-primary break-words mb-1">
        {headword}
      </h1>
      <PhoneticList wordData={preview} />
      {preview.partOfSpeech && (
        <div className="mt-3"><PosChip pos={preview.partOfSpeech} className="text-[11px]" /></div>
      )}

      {preview.definition && (
        <div className="mt-4 pt-4 border-t-2 border-border">
          <h3 className="text-xs font-display font-bold text-text-muted uppercase tracking-wider mb-2">
            <FormattedMessage id="flashcard.definition" />
          </h3>
          <p className="text-lg sm:text-xl font-medium text-text-primary leading-relaxed">{preview.definition}</p>
          {preview.translation && (
            <div className="mt-3 flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-accent-cyan/10 border border-accent-cyan/25">
              <Icon icon="lucide:languages" className="text-accent-cyan text-xl shrink-0" />
              <div className="min-w-0">
                <span className="block text-[10px] font-bold text-accent-cyan/70 uppercase tracking-wider">
                  {getMotherLanguage()}
                </span>
                <span className="text-base font-bold text-accent-cyan">{preview.translation}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {examples.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border/60">
          <h4 className="text-xs font-display font-bold text-text-muted uppercase tracking-wider mb-2">
            <FormattedMessage id="flashcard.examples" />
          </h4>
          <ul className="space-y-2">
            {examples.slice(0, 2).map((example) => (
              <li key={example} className="text-sm text-text-secondary leading-relaxed">{example}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-4 flex items-center gap-2 text-xs text-text-muted animate-pulse">
        <span className="w-3 h-3 rounded-full border-2 border-accent-cyan/30 border-t-accent-cyan animate-spin" />
        <FormattedMessage id="flashcard.writingRest" />
      </p>
    </div>
  );
}
