// The windows' theme, and the Voca pages' in them: the system's own (the default), or always
// light or dark. Pages get it through Voca's stored theme, so they open in it without a flash.
const { nativeTheme } = require('electron');
const store = require('./store');

const THEMES = ['system', 'light', 'dark'];
const listeners = new Set();

function current() {
  const saved = store.get('theme', 'system');
  return THEMES.includes(saved) ? saved : 'system';
}

/** Voca's own theme name for what's shown now. */
function shownName() {
  return nativeTheme.shouldUseDarkColors ? 'dark' : 'light';
}

function set(theme) {
  if (!THEMES.includes(theme) || theme === current()) return;
  store.set('theme', theme);
  nativeTheme.themeSource = theme;
}

/** Called after the shown theme changes, by a choice or by the system with System chosen. */
function onChange(listener) {
  listeners.add(listener);
}

function start() {
  nativeTheme.themeSource = current();
  nativeTheme.on('updated', () => listeners.forEach((listener) => listener(shownName())));
}

module.exports = { THEMES, current, shownName, set, onChange, start };
