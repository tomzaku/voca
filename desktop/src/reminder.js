// A friendly message at 8:00 and 14:00 while today's plan isn't finished: a speech bubble that
// pops out of Voca's bubble, over every app, until its close button is clicked. A hidden Voca page
// (/widget?only=1&view=plan) works out what to say. The Mac app's PlanReminder.swift.
const { BrowserWindow, ipcMain, powerMonitor, screen } = require('electron');
const path = require('node:path');
const config = require('./config');
const core = require('./core');
const pages = require('./pages');
const store = require('./store');
const theme = require('./theme');

const ON_KEY = 'planReminder';
const SETTLED_KEY = 'planReminderSettled';
/** Milliseconds a page gets to answer before it's asked again. */
const PATIENCE = 60_000;

const handlers = {
  /** Its Start button. */
  onStart: () => {},
  /** Where to sit beside: the bubble, when it's out. */
  anchor: () => null,
  /** The bubble hops as its message comes out. */
  onAppear: () => {},
};

let win = null;
let asker = null;
let asked = null;
let showing = null;
let report = null;
let side = 'none';
let waving = null;
let closeTimer = null;

const isOn = () => store.get(ON_KEY, true);

function set(on) {
  store.set(ON_KEY, on);
  if (on) return check();
  dismiss();
  showing = null;
  asked = null;
}

function check() {
  const slot = core.reminderSlot(new Date());
  if (!isOn() || !slot || slot === store.get(SETTLED_KEY) || slot === showing) return;
  if (asked && asked.slot === slot && Date.now() - asked.at < PATIENCE) return;
  asked = { slot, at: Date.now() };
  if (!asker || asker.isDestroyed()) {
    asker = new BrowserWindow({ show: false, webPreferences: pages.webPreferences({ backgroundThrottling: false }) });
    pages.attach(asker.webContents);
  }
  asker.loadURL(config.page('widget', { only: '1', view: 'plan' }));
}

function answered(next) {
  // Pages also answer when a sign-in reloads them.
  const slot = asked?.slot;
  if (!slot) return;
  asked = null;
  if (next.done && !win?.isVisible()) {
    store.set(SETTLED_KEY, slot);
    return;
  }
  showing = slot;
  report = next;
  show();
}

// MARK: - The message

function create() {
  win = new BrowserWindow({
    width: 360,
    height: 100,
    frame: false,
    transparent: true,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: false,
    // It never takes the keyboard from what's being typed in.
    focusable: false,
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload-ui.js'), sandbox: true },
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.on('closed', () => {
    win = null;
  });
  return new Promise((resolve) => {
    win.webContents.once('did-finish-load', resolve);
    win.loadFile(path.join(__dirname, '../ui/reminder.html'));
  });
}

async function show() {
  if (!win) await create();
  // The tail goes on the side facing the bubble: the screen's nearer edge, where it snaps.
  side = 'none';
  const bubble = handlers.anchor();
  if (bubble) {
    const middleX = bubble.x + bubble.width / 2;
    const area = screen.getDisplayNearestPoint({ x: middleX, y: bubble.y }).workArea;
    side = middleX < area.x + area.width / 2 ? 'left' : 'right';
  }
  win.webContents.send('ui:reminder-show', { ...report, side, theme: theme.shownName() });
}

/** Beside the bubble, as if it spoke; without one, the top corner, like a notification. */
function place(size) {
  const bubble = handlers.anchor();
  if (bubble) {
    const middle = { x: bubble.x + bubble.width / 2, y: bubble.y + bubble.height / 2 };
    const area = screen.getDisplayNearestPoint(middle).workArea;
    const origin = core.beside(middle, size, area, bubble.width / 2 - 2);
    // The tail sits a little below the top, so the bubble's middle is level with it.
    origin.y = Math.max(area.y, Math.min(middle.y - 30, area.y + area.height - size.height));
    return { origin, from: middle };
  }
  const area = screen.getPrimaryDisplay().workArea;
  const origin = { x: area.x + area.width - size.width - 12, y: area.y + 12 };
  return { origin, from: { x: origin.x + size.width, y: origin.y } };
}

function sized(size) {
  if (!win || !report) return;
  const wasShown = win.isVisible();
  const { origin, from } = place(size);
  const bounds = { x: Math.round(origin.x), y: Math.round(origin.y), width: size.width, height: size.height };
  // Already up (a newer message in its place): it stays where it is.
  if (wasShown) Object.assign(bounds, { x: win.getBounds().x, y: win.getBounds().y });
  const grow = {
    x: Math.max(0, Math.min(from.x - bounds.x, size.width)),
    y: Math.max(0, Math.min(from.y - bounds.y, size.height)),
  };
  win.webContents.send('ui:reminder-place', { tailY: from.y - bounds.y, grow });
  win.setBounds(bounds);
  if (wasShown) return;
  clearTimeout(closeTimer);
  handlers.onAppear();
  win.showInactive();
  win.webContents.send('ui:reminder-open');
  // Again now and then while it waits, so a message left behind other work still catches the eye.
  clearInterval(waving);
  waving = setInterval(() => win?.webContents.send('ui:reminder-wave'), 45_000);
}

/** Back into the bubble it came from. */
function dismiss() {
  clearInterval(waving);
  waving = null;
  if (!win || !win.isVisible()) return;
  win.webContents.send('ui:reminder-close');
  clearTimeout(closeTimer);
  closeTimer = setTimeout(() => win?.hide(), 160);
}

function closeTapped() {
  dismiss();
  if (showing) store.set(SETTLED_KEY, showing);
  showing = null;
}

function applyTheme() {
  if (win?.isVisible() && report) show();
}

function start() {
  pages.handlers.onPlan = answered;
  ipcMain.on('ui:reminder-size', (_event, size) => sized(size));
  ipcMain.on('ui:reminder-close', closeTapped);
  ipcMain.on('ui:reminder-start', () => {
    closeTapped();
    handlers.onStart();
  });
  // A look at the clock each minute, rather than a timer for 8:00, which a sleeping computer misses.
  setInterval(check, 60_000);
  powerMonitor.on('resume', () => setTimeout(check, 5_000));
  powerMonitor.on('unlock-screen', check);
  check();
}

module.exports = { handlers, isOn, set, start, applyTheme };
