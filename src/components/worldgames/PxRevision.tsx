import { FormattedMessage } from 'react-intl';
import type { ImproveWritingOption } from '../../lib/improveWritingApi';
import { diffOption } from '../../lib/textDiff';
import { PixelIcon } from './pixel';

/** A corrected sentence: the changes marked word by word, then each one explained. */
export function PxRevision({ original, option }: { original: string; option: ImproveWritingOption }) {
  return (
    <div>
      <p className="px-title text-[var(--px-accent)] mb-2"><FormattedMessage id="world.steleRevised" /></p>
      {option.text.trim() === original ? (
        <p className="text-[var(--px-good)] flex items-center gap-2"><PixelIcon name="check" size={2} /><FormattedMessage id="world.steleNoChanges" /></p>
      ) : (
        <p className="px-inset px-notch p-3 text-[17px] leading-relaxed">
          {diffOption(original, option.text).map((seg, i) => (
            <span key={i} className={seg.added ? 'text-[var(--px-good)] font-bold' : seg.removed ? 'text-[var(--px-bad)] line-through opacity-80' : ''}>
              {seg.value}
            </span>
          ))}
        </p>
      )}
      {option.corrections.length > 0 && (
        <ul className="mt-3 space-y-2">
          {option.corrections.map((c, i) => (
            <li key={i} className="text-[14px] leading-snug">
              <span className="text-[var(--px-bad)] line-through">{c.original}</span>
              {' → '}
              <span className="text-[var(--px-good)] font-bold">{c.corrected}</span>
              <span className="block text-[var(--px-muted)]">{c.explanation}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
