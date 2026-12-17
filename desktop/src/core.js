// What the app decides with no windows involved, so it's tested in plain Node: the same rules
// as the Mac app's VocaCore (macos/Sources/VocaCore). Change one, change the other.
// Screen coordinates here are Electron's: y grows downward.

/** A hand moves a little while it clicks; less than this isn't a drag. */
const SLOP = 4;

function isDrag(start, end) {
  return Math.hypot(end.x - start.x, end.y - start.y) >= SLOP;
}

/** Longest text the look-up takes: a phrase, not a paragraph. */
const LOOK_UP_LIMIT = 60;

/** Trimmed, or null when there's nothing to use. */
function cleaned(text) {
  const trimmed = (text ?? '').trim();
  return trimmed ? trimmed : null;
}

/** Short selections are looked up as words; anything longer is writing to improve. */
function isWord(text) {
  return [...text].length <= LOOK_UP_LIMIT && !text.includes('\n');
}

/** When the plan reminder comes up: 8:00 and 14:00, local time. */
const REMINDER_HOURS = [8, 14];

/**
 * The reminder `now` is in, named by its day and hour: the latest that has come round today, so
 * one missed while the computer slept shows when it wakes, and never two at once. Null before 8.
 */
function reminderSlot(now) {
  const hour = [...REMINDER_HOURS].reverse().find((h) => h <= now.getHours());
  if (hour === undefined) return null;
  const pad = (n, width = 2) => String(n).padStart(width, '0');
  return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(hour)}`;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

/**
 * Where a window of `size` goes to sit beside `point` without covering it: to the right, or the
 * left when there's no room, wholly inside `area` ({ x, y, width, height }).
 */
function beside(point, size, area, gap = 24) {
  const right = point.x + gap;
  const x = right + size.width <= area.x + area.width ? right : point.x - gap - size.width;
  return {
    x: clamp(x, area.x, area.x + area.width - size.width),
    y: clamp(point.y - gap * 2, area.y, area.y + area.height - size.height),
  };
}

/** The bubble, dropped anywhere, goes to the nearer side of `area` and stays inside it. */
function snapToEdge(bounds, area, margin = 8) {
  const middle = bounds.x + bounds.width / 2;
  return {
    x: middle < area.x + area.width / 2 ? area.x + margin : area.x + area.width - bounds.width - margin,
    y: clamp(bounds.y, area.y + margin, area.y + area.height - bounds.height - margin),
    width: bounds.width,
    height: bounds.height,
  };
}

module.exports = { SLOP, isDrag, LOOK_UP_LIMIT, cleaned, isWord, REMINDER_HOURS, reminderSlot, beside, snapToEdge };
