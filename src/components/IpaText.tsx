import { useIntl } from 'react-intl';
import { useIpaChoice } from '../hooks/useIpaChoice';
import { useWordIpa } from '../hooks/useWordIpa';

/** A word over its IPA. Ruby text rather than a little column, and the IPA not
 *  selectable, so a phrase picked out to hear or look up is its words in a row. */
export function IpaWord({ word, ipa }: { word: string; ipa: string }) {
  return (
    <ruby className="[ruby-position:under]">
      {word}
      {/* A space holds the row until it's ready, so the text doesn't jump. */}
      <rt aria-hidden className="font-ipa font-normal not-italic text-[max(11px,0.75em)] text-accent-cyan leading-snug px-0.5 pb-[0.4em] select-none">{ipa || '\u00a0'}</rt>
    </ruby>
  );
}

/** Text to say, each word over its IPA when that's switched on (`IpaToggle`), else just the text. */
export function IpaText({ text }: { text: string }) {
  const lines = useWordIpa(text);
  if (!lines) return text;
  return lines.map((line, i) => (
    <span key={i} className="block min-h-[0.75em] whitespace-normal">
      {line.map((w, k) => (
        <span key={k}><IpaWord {...w} />{' '}</span>
      ))}
    </span>
  ));
}

/** Shows or hides IPA everywhere at once; while it's on, which accent (where there's room). */
export function IpaToggle({ className = '', accents = true }: { className?: string; accents?: boolean }) {
  const intl = useIntl();
  const { choice, accent, pick } = useIpaChoice();
  const on = choice !== 'off';
  const label = intl.formatMessage({ id: on ? 'speaking.ipaOff' : 'speaking.ipaShow' });
  return (
    <span className={`shrink-0 inline-flex items-center gap-0.5 p-0.5 rounded-full border text-xs font-bold transition-colors ${on ? 'border-accent-cyan/40 bg-accent-cyan/10' : 'border-border bg-bg-card'} ${className}`}>
      <button
        type="button"
        onClick={() => pick(on ? 'off' : accent)}
        aria-pressed={on}
        aria-label={label}
        title={label}
        className={`h-7 px-3 rounded-full font-ipa cursor-pointer transition-colors ${on ? 'text-accent-cyan' : 'text-text-muted hover:text-text-primary'}`}
      >
        /IPA/
      </button>
      {on && accents && (['us', 'uk'] as const).map((a) => (
        <button
          key={a}
          type="button"
          onClick={() => pick(a)}
          aria-pressed={choice === a}
          className={`h-7 px-2 rounded-full cursor-pointer transition-colors ${choice === a ? 'bg-bg-card text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'}`}
        >
          {a.toUpperCase()}
        </button>
      ))}
    </span>
  );
}
