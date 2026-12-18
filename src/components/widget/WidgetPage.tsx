import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { openInVoca, setCompact } from './widgetBridge';
import { glass, noScrollbar } from './widgetStyles';
import { useFrameSize } from './useFrameSize';
import { WidgetPlan, usePlanToday } from './WidgetPlan';
import { WidgetPlanDone } from './WidgetPlanDone';
import { WidgetCheer } from './WidgetCheer';
import { usePlanCheer } from '../../hooks/usePlanCheer';
import { WidgetPlanSetup } from './WidgetPlanSetup';
import { useCourse } from '../../hooks/useCourse';
import { WIDGET_TABS, tabById, useShownTabs, type TabId } from './widgetTabs';
import { WidgetModels } from './WidgetModels';
import { WidgetPlanReport } from './WidgetPlanReport';
import { isInMacApp } from '../apps/macApp';

const params = new URLSearchParams(window.location.search);
const tabFromUrl = (): TabId => tabById(params.get('tab'))?.id ?? 'word';
// The card around the frame has no glass: the text sits straight on the wallpaper.
const clear = params.get('clear') === '1';
// One tool on its own (`?only=1`), with no plan or tabs around it: the Mac app's Look up,
// Write and Speech models. `?view=models` is the speech models list, which isn't a card tab;
// `?view=plan` tells the Mac app's reminder where today's plan stands.
const only = params.get('only') === '1';
const view = params.get('view');
const FONT_URL = 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap';

/**
 * Voca inside a Dreamer new-tab plugin card: today's plan on top, then the
 * tabs the learner chose (widgetTabs) — a word to practise, a search, a
 * podcast, a conversation. Dreamer draws the card; this draws only what's in
 * it, in the card's own type and whites. It reads your Voca session, so you sign in on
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
  const { shown, toggle } = useShownTabs();
  const [menu, setMenu] = useState(false);
  const { narrow, short } = useFrameSize();
  // The open tab stays in the nav even when hidden — the plan can open any.
  const navTabs = WIDGET_TABS.filter((t) => shown.includes(t.id) || t.id === tab);
  const Current = (tabById(tab) ?? WIDGET_TABS[0]).Component;
  // Plan done: the card opens on that, tabs still below for anyone who wants
  // more. Only until they touch the card — finishing the last word mid-session
  // mustn't swap away the answer they're looking at.
  const { allDone } = usePlanToday();
  const [engaged, setEngaged] = useState(false);
  const showDone = allDone && !engaged;
  const openTab = (id: TabId) => { setEngaged(true); setTab(id); };
  // A task just finished: a cheer in place of the plan strip, until closed.
  const [finished, closeCheer] = usePlanCheer();
  // …and the card around it can shrink to fit while it's showing that: the
  // page drops its full height, so its own height is what it needs.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!showDone || !el) { setCompact(null); return; }
    const report = () => setCompact(el.getBoundingClientRect().height);
    const watch = new ResizeObserver(report);
    watch.observe(el);
    return () => watch.disconnect();
  }, [showDone]);

  useEffect(() => {
    const root = document.documentElement;
    // On a wallpaper the card is always dark; the Mac app's window follows its own theme.
    if (!isInMacApp()) root.setAttribute('data-theme', 'dark');
    root.style.colorScheme = 'normal';
    document.body.style.background = 'transparent';
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = FONT_URL;
    document.head.appendChild(font);
    // Scrollbars stay out of the card until the pointer is over what scrolls,
    // like the new tab's own cards.
    const bars = document.createElement('style');
    bars.textContent = `
      * { scrollbar-width: thin; scrollbar-color: transparent transparent; }
      *:hover { scrollbar-color: rgba(255, 255, 255, 0.3) transparent; }
    `;
    document.head.appendChild(bars);
  }, []);

  return (
    <div
      ref={root}
      data-widget=""
      className={`${showDone ? '' : 'h-screen '}flex flex-col ${short ? 'gap-2' : 'gap-3'} text-white`}
      style={{ fontFamily: "'Poppins', sans-serif", textShadow: clear ? '0 1px 8px rgba(0, 0, 0, 0.55)' : undefined }}
    >
      {only ? (
        <div className="flex-1 min-h-0 overflow-y-auto">
          {view === 'models' ? <WidgetModels /> : view === 'plan' ? <WidgetPlanReport /> : <Current />}
        </div>
      ) : setup ? (
        <div className="flex-1 min-h-0">
          <WidgetPlanSetup onLater={() => setLater(true)} />
        </div>
      ) : (
        <>
          {!showDone && (finished && course
            ? <WidgetCheer finished={finished} onClose={closeCheer} onOpenTab={openTab} />
            : <WidgetPlan onOpenTab={openTab} onSetup={() => setLater(false)} oneLine={short} />)}

          <div className="relative flex items-center gap-1">
            <nav className="inline-flex min-w-0 overflow-x-auto p-0.5 rounded-full bg-white/[0.08]" style={noScrollbar}>
              {navTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={!showDone && tab === t.id}
                  onClick={() => openTab(t.id)}
                  title={narrow ? intl.formatMessage({ id: t.labelId }) : undefined}
                  aria-label={narrow ? intl.formatMessage({ id: t.labelId }) : undefined}
                  className={`shrink-0 flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs cursor-pointer ${
                    !showDone && tab === t.id ? 'bg-white/20 text-white' : 'text-white/65 hover:text-white'
                  }`}
                >
                  <Icon icon={t.icon} width={narrow ? 14 : 12} />
                  {!narrow && intl.formatMessage({ id: t.labelId })}
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => { setEngaged(true); setMenu(!menu); }}
              aria-expanded={menu}
              title={intl.formatMessage({ id: 'widget.chooseTabs' })}
              aria-label={intl.formatMessage({ id: 'widget.chooseTabs' })}
              className={`shrink-0 ${glass.tool} ${menu ? 'bg-white/20 !text-white' : ''}`}
            >
              <Icon icon="lucide:plus" width={14} />
            </button>
            {menu && (
              <>
                <button type="button" aria-hidden tabIndex={-1} onClick={() => setMenu(false)} className="fixed inset-0 z-10 cursor-default" />
                <div className="absolute left-0 top-full mt-1 z-20 min-w-44 p-1 rounded-xl bg-[var(--widget-menu)] backdrop-blur border border-white/15 shadow-lg">
                  <p className={`px-2 pt-1 pb-1.5 ${glass.heading}`}>{intl.formatMessage({ id: 'widget.chooseTabs' })}</p>
                  {WIDGET_TABS.map((t) => {
                    const on = shown.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={on}
                        disabled={on && shown.length === 1}
                        onClick={() => {
                          toggle(t.id);
                          if (!on) { openTab(t.id); setMenu(false); }
                          else if (t.id === tab) setTab(shown.find((id) => id !== t.id) ?? tab);
                        }}
                        className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[13px] text-left hover:bg-white/10 disabled:opacity-50 cursor-pointer"
                      >
                        <Icon icon={t.icon} width={14} className="text-white/75" />
                        <span className="flex-1">{intl.formatMessage({ id: t.labelId })}</span>
                        <Icon icon={on ? 'lucide:check' : 'lucide:plus'} width={14} className={on ? 'text-white' : 'text-white/45'} />
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {showDone ? (
            <div className="-order-1">
              <WidgetPlanDone />
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-y-auto" onPointerDown={() => setEngaged(true)}>
              <Current />
            </div>
          )}
        </>
      )}

      {!loading && !user && view !== 'models' && (
        <button type="button" onClick={() => openInVoca('/login')} className={`self-start ${glass.link}`}>
          {intl.formatMessage({ id: 'widget.signIn' })}
        </button>
      )}
    </div>
  );
}
