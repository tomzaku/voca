import { useIntl } from 'react-intl';
import type { WritingCorrection } from '../../lib/improveWritingApi';
import { CATEGORY_CONFIG } from '../../lib/learningCategories';

/** Why each change was made: a card per fix, its kind first, the first `limit` of them. */
export function WidgetCorrections({ corrections, limit = Infinity }: { corrections: WritingCorrection[]; limit?: number }) {
  const intl = useIntl();
  if (!corrections.length) return null;
  return (
    <div className="space-y-1.5">
      {corrections.slice(0, limit).map((c, i) => (
        <div key={i} className="rounded-xl bg-white/[0.07] px-3 py-2 text-[12.5px] leading-snug text-white/75">
          <span className={`mr-2 text-[10.5px] font-extrabold uppercase tracking-[0.08em] ${CATEGORY_CONFIG[c.category].color}`}>
            {intl.formatMessage({ id: CATEGORY_CONFIG[c.category].labelId })}
          </span>
          <span className="text-white">“{c.corrected}”</span>
          {c.explanation && <>: {c.explanation}</>}
        </div>
      ))}
      {corrections.length > limit && (
        <p className="text-[11px] text-white/55">{intl.formatMessage({ id: 'widget.writing.moreChanges' }, { count: corrections.length - limit })}</p>
      )}
    </div>
  );
}
