import { useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { isPracticed, useSpeakingProgress } from '../hooks/useSpeakingProgress';

export interface PracticeGroup {
  key: string;
  /** Left out where the list is down to one group. */
  heading?: React.ReactNode;
  items: { id: string; title: string }[];
}

/** The list beside an open script or question. Titles and nothing else: the
 *  open one says the rest about itself. */
export function PracticeList({ groups, activeId, onSelect }: {
  groups: PracticeGroup[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const intl = useIntl();
  const progress = useSpeakingProgress((s) => s.questions);

  // Arriving on one far down the list, or going on to the next one, brings its
  // row into sight. Only the list moves, never the page.
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = box.current;
    const row = list?.querySelector<HTMLElement>('[aria-current]');
    if (!list || !row) return;
    const top = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (top < 0 || top > list.clientHeight - row.offsetHeight) list.scrollTop += top - list.clientHeight / 3;
  }, [activeId]);

  return (
    <div ref={box} className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:-mr-2 lg:pr-2 [scrollbar-width:thin]">
      {!groups.length && <p className="px-3 py-8 text-center text-sm text-text-muted"><FormattedMessage id="speaking.noMatches" /></p>}
      {groups.map((g) => (
        <div key={g.key} className="mb-4 last:mb-0">
          {g.heading && <p className="px-3 mb-1 text-xs font-semibold text-text-muted">{g.heading}</p>}
          {g.items.map((c) => {
            const on = c.id === activeId;
            return (
              <button
                key={c.id}
                onClick={() => onSelect(c.id)}
                title={c.title}
                aria-current={on ? 'true' : undefined}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-[13px] leading-snug transition-colors cursor-pointer ${
                  on ? 'bg-accent-cyan/10 font-semibold text-text-primary' : 'text-text-secondary hover:bg-bg-hover/60 hover:text-text-primary'
                }`}
              >
                <span className="flex-1 min-w-0 lg:truncate">{c.title}</span>
                {isPracticed(progress[c.id]) && <Icon icon="lucide:check" width={14} className="shrink-0 text-accent-green" aria-label={intl.formatMessage({ id: 'speaking.practiced' })} />}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
