// How a reminder schedule reads in the plan — shared by /plan's sentence and
// the world's plan window.

import type { IntlShape } from 'react-intl';
import { formatTime } from './push';

/** The hours offered as reminder times, 6 AM to 11 PM; a half hour set elsewhere shows too. */
const HOURS = Array.from({ length: 18 }, (_, i) => (6 + i) * 60);
export const reminderSlots = (times: number[]) => [...new Set([...HOURS, ...times])].sort((x, y) => x - y);

/** "7 AM", or "7:30 AM" off the hour — short enough for a grid of four. */
export function shortTime(intl: IntlShape, minutes: number) {
  const d = new Date(2017, 0, 1, Math.floor(minutes / 60), minutes % 60);
  return intl.formatTime(d, minutes % 60 ? { hour: 'numeric', minute: '2-digit' } : { hour: 'numeric' });
}

/** The first reminder still to come: today's next time, else the first time on the next reminder day. */
export function nextReminderLabel(intl: IntlShape, now: Date, times: number[], days: number[]) {
  const sorted = [...times].sort((a, b) => a - b);
  const minute = now.getHours() * 60 + now.getMinutes();
  for (let offset = 0; offset < 8; offset++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    if (!days.includes(date.getDay())) continue;
    const t = offset === 0 ? sorted.find((x) => x > minute) : sorted[0];
    if (t === undefined) continue;
    const time = formatTime(t);
    if (offset === 0) return intl.formatMessage({ id: 'plan.s.reminderToday' }, { time });
    if (offset === 1) return intl.formatMessage({ id: 'plan.s.reminderTomorrow' }, { time });
    return intl.formatMessage({ id: 'plan.s.reminderOn' }, { time, day: intl.formatDate(date, { weekday: 'long' }) });
  }
  return intl.formatMessage({ id: 'plan.s.reminderOff' });
}
