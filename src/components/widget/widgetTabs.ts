import { useState, type ComponentType } from 'react';
import { WidgetWord } from './WidgetWord';
import { WidgetSearch } from './WidgetSearch';
import { WidgetImprove } from './WidgetImprove';
import { WidgetPodcast } from './WidgetPodcast';
import { WidgetConversation } from './WidgetConversation';
import { WidgetDictation } from './WidgetDictation';
import { WidgetGrammar } from './WidgetGrammar';
import { WidgetComprehension } from './WidgetComprehension';
import { WidgetIeltsListening } from './WidgetIeltsListening';
import { WidgetWriting } from './WidgetWriting';
import { WidgetIeltsWriting } from './WidgetIeltsWriting';
import { WidgetDialogue } from './WidgetDialogue';
import { WidgetIeltsSpeaking } from './WidgetIeltsSpeaking';
import { WidgetSay } from './WidgetSay';

export type TabId = 'word' | 'search' | 'improve' | 'podcast' | 'conversation' | 'dictation' | 'grammar' | 'comprehension' | 'ielts-listening'
  | 'writing' | 'ielts-writing' | 'dialogue' | 'ielts-speaking' | 'say';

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
  { id: 'improve', icon: 'lucide:sparkles', labelId: 'widget.tabImprove', Component: WidgetImprove },
  { id: 'podcast', icon: 'lucide:headphones', labelId: 'widget.tabPodcast', Component: WidgetPodcast, task: 'podcast' },
  { id: 'say', icon: 'lucide:audio-lines', labelId: 'widget.tabSay', Component: WidgetSay, task: 'say-words' },
  { id: 'conversation', icon: 'lucide:mic', labelId: 'widget.tabConversation', Component: WidgetConversation, task: 'conversation' },
  { id: 'dialogue', icon: 'lucide:messages-square', labelId: 'widget.tabDialogue', Component: WidgetDialogue, task: 'dialogue' },
  { id: 'comprehension', icon: 'lucide:ear', labelId: 'widget.tabComprehension', Component: WidgetComprehension, task: 'comprehension' },
  { id: 'dictation', icon: 'lucide:keyboard', labelId: 'widget.tabDictation', Component: WidgetDictation, task: 'dictation' },
  { id: 'grammar', icon: 'lucide:book-open-check', labelId: 'widget.tabGrammar', Component: WidgetGrammar, task: 'grammar' },
  { id: 'writing', icon: 'lucide:pen-line', labelId: 'widget.tabWriting', Component: WidgetWriting, task: 'improve-writing' },
  { id: 'ielts-listening', icon: 'lucide:audio-lines', labelId: 'widget.tabIeltsListening', Component: WidgetIeltsListening, task: 'ielts-listening' },
  { id: 'ielts-speaking', icon: 'lucide:graduation-cap', labelId: 'widget.tabIeltsSpeaking', Component: WidgetIeltsSpeaking, task: 'ielts-speaking' },
  { id: 'ielts-writing', icon: 'lucide:file-pen-line', labelId: 'widget.tabIeltsWriting', Component: WidgetIeltsWriting, task: 'ielts-writing' },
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
