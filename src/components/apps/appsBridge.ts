// The /app/* pages are one Voca tool each (Improve Writing, Read Aloud), shown
// on their own inside another app's window (Dreamer's new tab), without
// Voca's header, rail or popups around them.

export function isAppPath(): boolean {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  return window.location.pathname.startsWith(`${base}/app/`);
}
