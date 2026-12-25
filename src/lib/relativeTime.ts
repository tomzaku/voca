import type { IntlShape } from 'react-intl';

/** How far off a time (ms) is: "in 10 minutes", "in 3 hours", "tomorrow" —
 *  whichever unit reads best. */
export function relativeFromNow(intl: IntlShape, at: number): string {
  const min = Math.max(1, Math.round((at - Date.now()) / 60_000));
  if (min < 60) return intl.formatRelativeTime(min, 'minute');
  const hours = Math.round(min / 60);
  if (hours < 24) return intl.formatRelativeTime(hours, 'hour');
  return intl.formatRelativeTime(Math.round(hours / 24), 'day', { numeric: 'auto' });
}
