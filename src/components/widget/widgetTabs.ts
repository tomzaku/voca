import { useState, type ComponentType } from 'react';
import { WidgetWord } from './WidgetWord';
import { WidgetSearch } from './WidgetSearch';
import { WidgetPodcast } from './WidgetPodcast';
import { WidgetConversation } from './WidgetConversation';

export type TabId = 'word' | 'search' | 'podcast' | 'conversation';

export interface WidgetTab {
  id: TabId;
  icon: string;
  labelId: string;
  Component: ComponentType;
  /** The plan task this tab does, so the plan's chip opens it instead of Voca. */
  task?: string;
}

/** Every tab the widget has. Which of them show is the learner's choice (useShownTabs). */
export const WIDGET_TABS: WidgetTab[] = [
  { id: 'word', icon: 'lucide:layers', labelId: 'widget.tabWord', Component: WidgetWord },
  { id: 'search', icon: 'lucide:search', labelId: 'widget.tabSearch', Component: WidgetSearch },
  { id: 'podcast', icon: 'lucide:headphones', labelId: 'widget.tabPodcast', Component: WidgetPodcast, task: 'podcast' },
  { id: 'conversation', icon: 'lucide:mic', labelId: 'widget.tabConversation', Component: WidgetConversation, task: 'conversation' },
];

export const tabById = (id: string | null) => WIDGET_TABS.find((t) => t.id === id);
export const tabForTask = (key: string) => WIDGET_TABS.find((t) => t.task === key);

const KEY = 'voca.widgetTabs';
const DEFAULT: TabId[] = ['word', 'search', 'podcast'];

function load(): TabId[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    const ids = Array.isArray(v) ? v.filter((id): id is TabId => !!tabById(id)) : [];
    return ids.length ? ids : DEFAULT;
  } catch { return DEFAULT; }
}

/**
 * The tabs in the nav, kept per device: a new-tab card is a per-browser
 * thing, and there's nothing here worth a server round trip. Always at least one.
 */
export function useShownTabs() {
  const [shown, setShown] = useState(load);
  const toggle = (id: TabId) => {
    const next = shown.includes(id)
      ? shown.filter((s) => s !== id)
      : WIDGET_TABS.map((t) => t.id).filter((t) => t === id || shown.includes(t));
    if (!next.length) return;
    setShown(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
  };
  return { shown, toggle };
}
