import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { isPracticed, useSpeakingProgress } from '../hooks/useSpeakingProgress';
import { Bar } from './TopicBrowser';

export interface PracticeGroup {
  key: string;
  /** Left out where the list is down to one group. */
  heading?: React.ReactNode;
  icon: string;
  items: { id: string; title: string }[];
}

/** A heading's height: it stays at the top of its group, over the rows. */
const HEADING = 56;

/** The list beside an open script or question. Each topic is a card and each
 *  title under it a row with a mic: as bare text, neither looked like something
 *  to tap, and people waited for a topic to be given to them. Groups fold away;
 *  arriving at the list they all are, so what shows first is the choice of topic
 *  and not one topic's thirty questions. Arriving on a question, its topic is open;
 *  going to another opens that too — none
 *  close by themselves, which would move the list under your finger. */
export function PracticeList({ groups, activeId, isOpen: arrivedOpen, onSelect, unfolded = false }: {
  groups: PracticeGroup[];
  activeId: string;
  /** The active one is in the address, not just what fills the pane beside the list. */
  isOpen: boolean;
  onSelect: (id: string) => void;
  /** A search or a short filter: show what was found, not headings to open one by one. */
  unfolded?: boolean;
}) {
  const intl = useIntl();
  const progress = useSpeakingProgress((s) => s.questions);

  const home = groups.find((g) => g.items.some((c) => c.id === activeId))?.key;
  const [opened, setOpened] = useState<Set<string>>(() => new Set(home && arrivedOpen ? [home] : []));
  const [shut, setShut] = useState<Set<string>>(new Set());
  const [was, setWas] = useState({ activeId, unfolded, arrivedOpen });
  if (was.activeId !== activeId || was.unfolded !== unfolded || was.arrivedOpen !== arrivedOpen) {
    setWas({ activeId, unfolded, arrivedOpen });
    setShut(new Set());
    if (home && arrivedOpen) setOpened((prev) => new Set(prev).add(home));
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
      {groups.map((g) => {
        const open = isOpen(g);
        const done = g.items.filter((c) => isPracticed(progress[c.id])).length;
        return (
          <div key={g.key} className={g.heading ? `mb-2 rounded-xl border bg-bg-card transition-colors ${open ? 'border-accent-cyan/40' : 'border-border hover:border-accent-cyan/50'}` : ''}>
            {g.heading && (
              <button
                onClick={() => toggle(g.key)}
                aria-expanded={open}
                className={`group w-full h-14 flex items-center gap-3 px-3 text-left bg-bg-card cursor-pointer lg:sticky lg:top-0 lg:z-[1] ${open ? 'rounded-t-xl' : 'rounded-xl'}`}
              >
                <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                  open ? 'bg-accent-cyan text-bg-primary' : 'bg-accent-cyan/10 text-accent-cyan group-hover:bg-accent-cyan/20'
                }`}>
                  <Icon icon={g.icon} width={18} />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block truncate text-sm font-bold text-text-primary">{g.heading}</span>
                  <span className="mt-1 flex items-center gap-2">
                    <Bar done={done} total={g.items.length} className="flex-1" />
                    <span className="text-[11px] font-semibold text-text-muted tabular-nums">{done}/{g.items.length}</span>
                  </span>
                </span>
                <Icon icon="lucide:chevron-down" width={18} className={`shrink-0 text-text-muted transition-transform group-hover:text-accent-cyan ${open ? 'rotate-180' : ''}`} />
              </button>
            )}
            {open && (
              <div className={`space-y-1 ${g.heading ? 'p-1.5 pt-0.5' : ''}`}>
                {g.items.map((c) => {
                  const on = c.id === activeId;
                  const practiced = isPracticed(progress[c.id]);
                  return (
                    <button
                      key={c.id}
                      onClick={() => onSelect(c.id)}
                      aria-current={on ? 'true' : undefined}
                      className={`group w-full min-h-11 flex items-center gap-2.5 px-2 py-2 rounded-lg text-left text-[13px] leading-snug transition-colors cursor-pointer ${
                        on ? 'bg-accent-cyan/10 font-semibold text-text-primary' : 'text-text-secondary hover:bg-bg-hover/60 hover:text-text-primary'
                      }`}
                    >
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        on ? 'bg-accent-cyan text-bg-primary'
                          : practiced ? 'bg-accent-green/15 text-accent-green'
                            : 'bg-bg-tertiary text-text-muted group-hover:bg-accent-cyan/20 group-hover:text-accent-cyan'
                      }`}>
                        <Icon
                          icon={practiced ? 'lucide:check' : 'lucide:mic'}
                          width={14}
                          aria-label={practiced ? intl.formatMessage({ id: 'speaking.practiced' }) : undefined}
                        />
                      </span>
                      <span className="flex-1 min-w-0">{c.title}</span>
                      <Icon icon="lucide:chevron-right" width={16} className={`shrink-0 ${on ? 'text-accent-cyan' : 'text-text-muted group-hover:text-accent-cyan'}`} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
