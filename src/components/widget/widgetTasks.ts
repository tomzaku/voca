import type { ComponentType } from 'react';
import { WidgetConversation } from './WidgetConversation';

/** Plan tasks done in one of the widget's own tabs. */
export const WIDGET_TASK_TAB: Record<string, 'podcast'> = { podcast: 'podcast' };

/**
 * Plan tasks with a pocket-sized version in the card. Each calls `onDone` when
 * the learner has done the session — that's the tick on today's plan. A task
 * missing from both maps opens in Voca instead.
 */
export const WIDGET_TASKS: Record<string, ComponentType<{ onDone: () => void }>> = {
  conversation: WidgetConversation,
};

export const doneInWidget = (key: string) => key in WIDGET_TASK_TAB || key in WIDGET_TASKS;
