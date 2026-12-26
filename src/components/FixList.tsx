import { Icon } from '@iconify/react';
import { FormattedMessage } from 'react-intl';
import { Link } from 'react-router-dom';
import type { Fix } from '../lib/mistakes';
import { MISTAKES_PRACTICE_PATH } from '../lib/speakingRoutes';

/** What an examiner put right, spoken or written, and the way to practise it. `old`: from a while
 *  ago, so practising the newest wouldn't bring these up; they're in My mistakes. */
export function FixList({ fixes, titleId = 'speaking.scoreFixes', old }: { fixes: Fix[]; titleId?: string; old?: boolean }) {
  if (!fixes.length) return null;
  return (
    <section>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <h4 className="text-xs font-bold text-accent-orange"><FormattedMessage id={titleId} /></h4>
        {!old && <Link to={MISTAKES_PRACTICE_PATH} state={{ newest: true }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-accent-orange/10 text-accent-orange hover:bg-accent-orange/20 transition-colors">
          <Icon icon="lucide:list-checks" width={13} /> <FormattedMessage id="speaking.mistakesPractice" />
        </Link>}
      </div>
      <ul className="divide-y divide-border">
        {fixes.map((f, i) => (
          <li key={i} className="py-2 first:pt-0">
            <p className="text-sm leading-snug">
              <del className="text-text-muted decoration-accent-red/70">{f.said}</del>{' '}
              <Icon icon="lucide:arrow-right" width={12} className="inline text-text-muted" aria-hidden />{' '}
              <ins className="font-semibold text-text-primary no-underline">{f.better}</ins>
            </p>
            {f.why && <p className="mt-0.5 text-xs text-text-muted leading-snug">{f.why}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
