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
          <WidgetPlan onOpenTab={setTab} onSetup={() => setLater(false)} />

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

      {!loading && !user && (
        <button type="button" onClick={() => openInVoca('/login')} className={`self-start ${glass.link}`}>
          {intl.formatMessage({ id: 'widget.signIn' })}
        </button>
      )}
    </div>
  );
}
