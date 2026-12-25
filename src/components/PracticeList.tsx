import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { isPracticed, useSpeakingProgress } from '../hooks/useSpeakingProgress';

export interface PracticeGroup {
  key: string;
  /** Left out where the list is down to one group. */
  heading?: React.ReactNode;
  items: { id: string; title: string }[];
}

/** A heading's height: it stays at the top of its group, over the rows. */
const HEADING = 36;

/** The list beside an open script or question. Titles and nothing else: the
 *  open one says the rest about itself. Groups fold away under their headings;
 *  the one you're in starts open, and going to another opens that too — none
 *  close by themselves, which would move the list under your finger. */
export function PracticeList({ groups, activeId, onSelect, unfolded = false }: {
  groups: PracticeGroup[];
  activeId: string;
  onSelect: (id: string) => void;
  /** A search or a short filter: show what was found, not headings to open one by one. */
  unfolded?: boolean;
}) {
  const intl = useIntl();
  const progress = useSpeakingProgress((s) => s.questions);

  const home = groups.find((g) => g.items.some((c) => c.id === activeId))?.key;
  const [opened, setOpened] = useState<Set<string>>(() => new Set(home ? [home] : []));
  const [shut, setShut] = useState<Set<string>>(new Set());
  const [was, setWas] = useState({ activeId, unfolded });
  if (was.activeId !== activeId || was.unfolded !== unfolded) {
    setWas({ activeId, unfolded });
    setShut(new Set());
    if (home) setOpened((prev) => new Set(prev).add(home));
  }
  const isOpen = (g: PracticeGroup) => !g.heading || (unfolded ? !shut.has(g.key) : opened.has(g.key));
  const toggle = (key: string) => (unfolded ? setShut : setOpened)((prev) => {
    const next = new Set(prev);
    if (!next.delete(key)) next.add(key);
    return next;
  });

  // Arriving on one far down the list, or going on to the next one, brings its
  // row into sight. Only the list moves, never the page.
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = box.current;
    const row = list?.querySelector<HTMLElement>('[aria-current]');
    if (!list || !row) return;
    const top = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (top < HEADING || top > list.clientHeight - row.offsetHeight) list.scrollTop += top - list.clientHeight / 3;
  }, [activeId]);

  return (
    <div ref={box} className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:-mr-2 lg:pr-2 [scrollbar-width:thin]">
      {!groups.length && <p className="px-3 py-8 text-center text-sm text-text-muted"><FormattedMessage id="speaking.noMatches" /></p>}
      {groups.map((g) => (
        <div key={g.key} className={g.heading ? 'mb-1' : ''}>
          {g.heading && (
            <button
              onClick={() => toggle(g.key)}
              aria-expanded={isOpen(g)}
              className="w-full h-9 flex items-center gap-2 px-3 rounded-lg text-[13px] font-bold text-text-primary bg-bg-primary hover:text-accent-cyan transition-colors cursor-pointer lg:sticky lg:top-0 lg:z-[1]"
            >
              <Icon icon="lucide:chevron-right" width={14} className={`shrink-0 text-text-muted transition-transform ${isOpen(g) ? 'rotate-90' : ''}`} />
              <span className="min-w-0 truncate">{g.heading}</span>
              <span className="ml-auto text-[11px] font-semibold text-text-muted tabular-nums">
                {g.items.filter((c) => isPracticed(progress[c.id])).length}/{g.items.length}
              </span>
            </button>
          )}
          {isOpen(g) && g.items.map((c) => {
            const on = c.id === activeId;
            return (
              <button
                key={c.id}
                onClick={() => onSelect(c.id)}
                aria-current={on ? 'true' : undefined}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-[13px] leading-snug transition-colors cursor-pointer ${
                  on ? 'bg-accent-cyan/10 font-semibold text-text-primary' : 'text-text-secondary hover:bg-bg-hover/60 hover:text-text-primary'
                }`}
              >
                <span className="flex-1 min-w-0">{c.title}</span>
                {isPracticed(progress[c.id]) && <Icon icon="lucide:check" width={14} className="shrink-0 text-accent-green" aria-label={intl.formatMessage({ id: 'speaking.practiced' })} />}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
