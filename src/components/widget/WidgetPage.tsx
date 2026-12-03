import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { openInVoca } from './widgetBridge';
import { glass } from './widgetStyles';
import { WidgetWord } from './WidgetWord';
import { WidgetSearch } from './WidgetSearch';
import { WidgetPodcast } from './WidgetPodcast';
import { WidgetPlan } from './WidgetPlan';
import { WidgetPlanSetup } from './WidgetPlanSetup';
import { useCourse } from '../../hooks/useCourse';
import { taskHref, type PlanTask } from '../../lib/course';
import { WIDGET_TASKS } from './widgetTasks';

type Tab = 'word' | 'search' | 'podcast';

const TABS: { id: Tab; icon: string; labelId: string }[] = [
  { id: 'word', icon: 'lucide:layers', labelId: 'widget.tabWord' },
  { id: 'search', icon: 'lucide:search', labelId: 'widget.tabSearch' },
  { id: 'podcast', icon: 'lucide:headphones', labelId: 'widget.tabPodcast' },
];

const params = new URLSearchParams(window.location.search);
const tabFromUrl = (): Tab => TABS.find((t) => t.id === params.get('tab'))?.id ?? 'word';
// The card around the frame has no glass: the text sits straight on the wallpaper.
const clear = params.get('clear') === '1';
const FONT_URL = 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap';

/**
 * Voca inside a Dreamer new-tab plugin card: today's plan on top, then a word
 * to practise, a search, and a podcast. Dreamer draws the card; this draws only what's in it, in the
 * card's own type and whites. It reads your Voca session, so you sign in on
 * Voca itself (Google's sign-in won't open inside an iframe).
 */
export function WidgetPage() {
  const intl = useIntl();
  const { user, loading } = useAuth();
  const [tab, setTab] = useState(tabFromUrl);
  const course = useCourse((s) => s.course);
  // No plan yet: the card asks for one first, until "Not now" (asked again next new tab).
  const [later, setLater] = useState(false);
  const setup = !loading && !course && !later;
  const markDone = useCourse((s) => s.markDone);
  // A plan task opened in the card, in place of the tabs.
  const [task, setTask] = useState<PlanTask | null>(null);
  const TaskView = task ? WIDGET_TASKS[task.key] : undefined;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', 'dark');
    root.style.colorScheme = 'normal';
    document.body.style.background = 'transparent';
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = FONT_URL;
    document.head.appendChild(font);
  }, []);

  return (
    <div
      className="h-screen flex flex-col gap-3 text-white"
      style={{ fontFamily: "'Poppins', sans-serif", textShadow: clear ? '0 1px 8px rgba(0, 0, 0, 0.55)' : undefined }}
    >
      {setup ? (
        <div className="flex-1 min-h-0">
          <WidgetPlanSetup onLater={() => setLater(true)} />
        </div>
      ) : (
        <>
          <WidgetPlan
            onOpenTab={(t) => { setTask(null); setTab(t); }}
            onOpenTask={setTask}
            onSetup={() => { setTask(null); setLater(false); }}
          />

          {task && TaskView ? (
            <>
              <div className="flex items-center gap-1 -my-1">
                <button type="button" onClick={() => setTask(null)} className={glass.tool} aria-label={intl.formatMessage({ id: 'common.back' })}>
                  <Icon icon="lucide:chevron-left" width={15} />
                </button>
                <span className="flex-1 truncate text-xs font-semibold">{intl.formatMessage({ id: task.labelId })}</span>
                <button
                  type="button"
                  onClick={() => openInVoca(taskHref(task))}
                  className={glass.tool}
                  title={intl.formatMessage({ id: 'widget.openWord' })}
                  aria-label={intl.formatMessage({ id: 'widget.openWord' })}
                >
                  <Icon icon="lucide:arrow-up-right" width={15} />
                </button>
              </div>
              <div className="flex-1 min-h-0">
                <TaskView onDone={() => markDone(task.key)} />
              </div>
            </>
          ) : (
            <>
              <nav className="inline-flex self-start p-0.5 rounded-full bg-white/[0.08]">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={tab === t.id}
                    onClick={() => setTab(t.id)}
                    className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs cursor-pointer ${
                      tab === t.id ? 'bg-white/20 text-white' : 'text-white/65 hover:text-white'
                    }`}
                  >
                    <Icon icon={t.icon} width={12} />
                    {intl.formatMessage({ id: t.labelId })}
                  </button>
                ))}
              </nav>

              <div className="flex-1 min-h-0 overflow-y-auto">
                {tab === 'word' && <WidgetWord />}
                {tab === 'search' && <WidgetSearch />}
                {tab === 'podcast' && <WidgetPodcast />}
              </div>
            </>
          )}
        </>
      )}

      {!loading && !user && (
        <button type="button" onClick={() => openInVoca('/login')} className={`self-start ${glass.link}`}>
          {intl.formatMessage({ id: 'widget.signIn' })}
        </button>
      )}
    </div>
  );
}
