import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { openInVoca } from './widgetBridge';
import { WidgetWord } from './WidgetWord';
import { WidgetSearch } from './WidgetSearch';
import { WidgetPodcast } from './WidgetPodcast';

type Tab = 'word' | 'search' | 'podcast';

const TABS: { id: Tab; icon: string; labelId: string }[] = [
  { id: 'word', icon: 'lucide:layers', labelId: 'widget.tabWord' },
  { id: 'search', icon: 'lucide:search', labelId: 'widget.tabSearch' },
  { id: 'podcast', icon: 'lucide:headphones', labelId: 'widget.tabPodcast' },
];

const tabFromUrl = (): Tab => {
  const tab = new URLSearchParams(window.location.search).get('tab');
  return TABS.find((t) => t.id === tab)?.id ?? 'word';
};

/**
 * Voca in a card on another page (Dreamer's new tab): a word to practise, a
 * search, and a podcast. It reads your Voca session, so you sign in on Voca
 * itself (Google's sign-in won't open inside an iframe).
 */
export function WidgetPage() {
  const intl = useIntl();
  const { user, loading } = useAuth();
  const [tab, setTab] = useState(tabFromUrl);

  useEffect(() => {
    // Nothing behind the card: it lets the embedding page show through.
    document.documentElement.style.colorScheme = 'normal';
    document.body.style.background = 'transparent';
  }, []);

  return (
    // See-through, so the page around the frame shows: the embedder blurs what's behind it.
    <div className="h-screen">
      <div className="h-full flex flex-col overflow-hidden rounded-3xl border-2 border-white/15 bg-bg-card/55">
        <header className="flex items-center gap-2 px-4 pt-3 pb-2">
          <button
            type="button"
            onClick={() => openInVoca('/')}
            className="flex items-center gap-1.5 text-base font-extrabold text-text-primary hover:text-accent-cyan cursor-pointer"
          >
            <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="w-6 h-6" />
            Voca
          </button>
          <span className="flex-1" />
          <nav className="flex gap-0.5 p-1 rounded-full bg-bg-tertiary">
            {TABS.map((t) => {
              const label = intl.formatMessage({ id: t.labelId });
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={active}
                  title={label}
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-1 h-7 px-2.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    active ? 'bg-bg-card text-accent-cyan shadow-sm' : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  <Icon icon={t.icon} width={14} />
                  {active && label}
                </button>
              );
            })}
          </nav>
        </header>

        <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-1 pb-3">
          {tab === 'word' && <WidgetWord />}
          {tab === 'search' && <WidgetSearch />}
          {tab === 'podcast' && <WidgetPodcast />}
        </div>

        {!loading && !user && (
          <button
            type="button"
            onClick={() => openInVoca('/login')}
            className="flex items-center gap-2 px-4 py-2 border-t-2 border-border text-xs font-semibold text-left text-accent-cyan bg-accent-cyan/5 hover:bg-accent-cyan/10 cursor-pointer"
          >
            <Icon icon="lucide:log-in" width={14} />
            {intl.formatMessage({ id: 'widget.signIn' })}
          </button>
        )}
      </div>
    </div>
  );
}
