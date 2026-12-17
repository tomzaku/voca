import { useIntl } from 'react-intl';
import type { WritingCorrection } from '../../lib/improveWritingApi';
import { CATEGORY_CONFIG } from '../../lib/learningCategories';
import { glass } from './widgetStyles';

/** "What changed" in the card: each fix and why, the first `limit` of them. */
export function WidgetCorrections({ corrections, limit = Infinity }: { corrections: WritingCorrection[]; limit?: number }) {
  const intl = useIntl();
  if (!corrections.length) return null;
  return (
    <div className="space-y-1.5">
      <p className={glass.heading}>{intl.formatMessage({ id: 'writing.whatChanged' })}</p>
      {corrections.slice(0, limit).map((c, i) => (
        <div key={i} className="text-[12px] leading-snug">
          <p>
            {c.original && <span className="text-white/55 line-through">{c.original}</span>}
            {c.original && <span className="text-white/45"> → </span>}
            <span className={`font-semibold ${CATEGORY_CONFIG[c.category].color}`}>{c.corrected}</span>
          </p>
          {c.explanation && <p className="text-white/65">{c.explanation}</p>}
        </div>
      ))}
      {corrections.length > limit && (
        <p className="text-[11px] text-white/55">{intl.formatMessage({ id: 'widget.writing.moreChanges' }, { count: corrections.length - limit })}</p>
      )}
    </div>
  );
}
