// The small window: Look up · Write · Practice, each a Voca page kept loaded once opened, over
// every app. With the bubble out it opens beside it as a speech bubble pointing at it, popping out
// of it and shrinking back in. The Mac app's VocaWindow.swift.
const { BrowserWindow, WebContentsView, ipcMain, screen } = require('electron');
const path = require('node:path');
const config = require('./config');
const core = require('./core');
const pages = require('./pages');
const store = require('./store');
const theme = require('./theme');

const TABS = ['lookUp', 'write', 'practice'];
const TAIL = 14;
const BAR = 50;
const INSET = { side: 14, bottom: 12 };
const MIN = { width: 320, height: 360 };
const CARD_KEY = 'panelCard';
const TAB_KEY = 'tab';
const POP_MS = 220;

const handlers = {
  /** Its button for all of Voca. */
  onExpand: () => {},
  /** Where the bubble is, when it's out. */
  anchor: () => null,
  /** It came up: the bubble goes back on top of it. */
  onShown: () => {},
};

let win = null;
const views = {};
let models = null;
let shownView = null;
let tab = TABS.includes(store.get(TAB_KEY)) ? store.get(TAB_KEY) : 'lookUp';
let side = 'none';
let tailY = 0;
let grow = { x: 0, y: 0 };
let closing = false;
/** The bounds it was last put at, so a move by hand can be told from one by the app. */
let placed = null;
let settle = null;
let resize = null;
let popTimer = null;

/** The card's place when it's on its own, and its size always: where it was last left. */
function card() {
  const saved = store.get(CARD_KEY);
  if (saved) return saved;
  const area = screen.getPrimaryDisplay().workArea;
  const size = { width: 400, height: 580 };
  return {
    x: Math.round(area.x + (area.width - size.width) / 2),
    y: Math.round(area.y + (area.height - size.height) / 2),
    ...size,
  };
}

/** A tab's page, e.g. `/widget?only=1&tab=search&q=word`. `text`: a word, or writing to improve. */
function tabURL(name, text) {
  switch (name) {
    case 'lookUp':
      return config.page('widget', { only: '1', tab: 'search', ...(text ? { q: text } : {}) });
    case 'write':
      return config.page('widget', { only: '1', tab: 'improve', ...(text ? { text, autoAnswer: 'true' } : {}) });
    default:
      return config.page('widget');
  }
}

function create() {
  win = new BrowserWindow({
    ...card(),
    frame: false,
    transparent: true,
    // Transparent windows can't be resized by their edges on every system: the card has a grip.
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: false,
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload-ui.js'), sandbox: true },
  });
  win.setAlwaysOnTop(true, 'floating');
  win.loadFile(path.join(__dirname, '../ui/panel.html'));
  win.webContents.on('did-finish-load', sendState);
  win.on('move', movedByHand);
  win.on('closed', () => {
    win = null;
  });
}

function makeView(url, { followsSession = true } = {}) {
  if (!win) create();
  const view = new WebContentsView({ webPreferences: pages.webPreferences() });
  // The card shows through the widget's transparent page.
  view.setBackgroundColor('#00000000');
  pages.attach(view.webContents, { followsSession });
  view.webContents.loadURL(url);
  return view;
}

function viewFor(name, text) {
  if (!views[name]) views[name] = makeView(tabURL(name, text));
  return views[name];
}

/** The page every sign-in is handed to, loaded without showing the window. */
function home() {
  return viewFor('lookUp').webContents;
}

// MARK: - Showing

/** Opens on `name`; `text` loads it fresh on that word or writing. An open window stays put. */
function show(name, text) {
  if (!TABS.includes(name)) name = 'lookUp';
  if (!isOpen()) place();
  tab = name;
  store.set(TAB_KEY, name);
  const fresh = !views[name];
  const view = viewFor(name, text);
  // An open page takes a new word or writing in place.
  if (text && !fresh) pages.send(view.webContents, { type: name === 'lookUp' ? 'look-up' : 'improve', text });
  bringIn(view);
}

/** The speech models list, in place of the tabs' pages. */
function showModels() {
  if (!isOpen()) place();
  if (!models) models = makeView(config.page('widget', { only: '1', view: 'models' }), { followsSession: false });
  tab = -1;
  bringIn(models);
}

function bringIn(view) {
  const appearing = !win.isVisible() || closing;
  closing = false;
  clearTimeout(popTimer);
  for (const other of [...Object.values(views), models]) {
    if (other && other !== view) win.contentView.removeChildView(other);
  }
  shownView = view;
  sendState();
  win.show();
  win.focus();
  handlers.onShown();
  // The card pops out first, then its page goes in: a page can't be scaled along with it.
  const settleIn = () => {
    if (shownView !== view || closing || !win) return;
    win.contentView.addChildView(view);
    layout();
    view.webContents.focus();
  };
  if (appearing) {
    win.webContents.send('ui:panel-open');
    popTimer = setTimeout(settleIn, POP_MS);
  } else {
    settleIn();
  }
}

function close() {
  if (!isOpen()) return;
  closing = true;
  clearTimeout(popTimer);
  if (shownView) win.contentView.removeChildView(shownView);
  win.webContents.send('ui:panel-close');
  popTimer = setTimeout(() => {
    // Opened again while it shrank: it stays.
    if (!closing || !win) return;
    closing = false;
    win.hide();
  }, POP_MS - 60);
}

const isOpen = () => !!win && win.isVisible() && !closing;

function toggle() {
  isOpen() ? close() : show(TABS.includes(tab) ? tab : 'lookUp');
}

// MARK: - Where it goes

/** Beside the bubble with its tail pointing at it, or where it was left. */
function place() {
  if (!win) create();
  const saved = card();
  const bubble = handlers.anchor();
  if (!bubble) {
    return setFrame(saved, 'none', { x: saved.x + saved.width / 2, y: saved.y });
  }
  const middle = { x: bubble.x + bubble.width / 2, y: bubble.y + bubble.height / 2 };
  const area = screen.getDisplayNearestPoint(middle).workArea;
  const size = { width: saved.width + TAIL, height: Math.min(saved.height, area.height) };
  const origin = core.beside(middle, size, area, bubble.width / 2 - 2);
  // Hung from the bubble: the tail near the top, as a reply comes from the one who spoke.
  origin.y = Math.max(area.y, Math.min(middle.y - 40, area.y + area.height - size.height));
  const frame = { ...origin, ...size };
  setFrame(frame, middle.x < frame.x + frame.width / 2 ? 'left' : 'right', middle);
}

/** The bubble moved while it's open: along with it, if it's pointing at it. */
function followBubble() {
  if (isOpen() && side !== 'none') place();
}

function setFrame(frame, newSide, from) {
  side = newSide;
  const bounds = {
    x: Math.round(frame.x),
    y: Math.round(frame.y),
    width: Math.round(frame.width),
    height: Math.round(frame.height),
  };
  tailY = from.y - bounds.y;
  grow = {
    x: Math.max(0, Math.min(from.x - bounds.x, bounds.width)),
    y: Math.max(0, Math.min(from.y - bounds.y, bounds.height)),
  };
  placed = bounds;
  win.setBounds(bounds);
  layout();
  sendState();
}

/** The card without its tail: what's remembered as its place and size. */
function cardOf(bounds) {
  if (side === 'none') return bounds;
  return { ...bounds, x: side === 'left' ? bounds.x + TAIL : bounds.x, width: bounds.width - TAIL };
}

/** The shown page, over the card's middle. */
function layout() {
  if (!win || !shownView) return;
  const { width, height } = win.getContentBounds();
  const left = side === 'left' ? TAIL : 0;
  const cardWidth = side === 'none' ? width : width - TAIL;
  shownView.setBounds({
    x: left + INSET.side,
    y: BAR,
    width: Math.max(0, cardWidth - INSET.side * 2),
    height: Math.max(0, height - BAR - INSET.bottom),
  });
}

function sendState() {
  if (!win) return;
  win.webContents.send('ui:panel-state', {
    tab: TABS.indexOf(tab),
    side,
    tailY,
    grow,
    theme: theme.shownName(),
  });
}

/** Moved by hand: away from the bubble, so the tail goes, and its place is remembered. */
function movedByHand() {
  if (!win || !win.isVisible() || resize) return;
  const now = win.getBounds();
  if (placed && now.x === placed.x && now.y === placed.y) return;
  // Once the drag ends; changing the window under the pointer mid-drag fights the system.
  clearTimeout(settle);
  settle = setTimeout(() => {
    if (!win) return;
    const bounds = cardOf(win.getBounds());
    store.set(CARD_KEY, bounds);
    if (side !== 'none') setFrame(bounds, 'none', { x: bounds.x + bounds.width / 2, y: bounds.y });
    else placed = bounds;
  }, 250);
}

function startResizing() {
  ipcMain.on('ui:panel-resize-start', (_event, point) => {
    if (win) resize = { point, bounds: win.getBounds() };
  });
  ipcMain.on('ui:panel-resize', (_event, point) => {
    if (!resize || !win) return;
    const tail = side === 'none' ? 0 : TAIL;
    const width = Math.max(MIN.width + tail, resize.bounds.width + point.x - resize.point.x);
    const height = Math.max(MIN.height, resize.bounds.height + point.y - resize.point.y);
    const bounds = { ...resize.bounds, width: Math.round(width), height: Math.round(height) };
    placed = bounds;
    win.setBounds(bounds);
    layout();
    // Only the size: with the tail, its own place stays where it was left.
    const sized = cardOf(bounds);
    const saved = card();
    store.set(CARD_KEY, side === 'none' ? sized : { ...saved, width: sized.width, height: sized.height });
    clearTimeout(resize.done);
    resize.done = setTimeout(() => {
      resize = null;
    }, 400);
  });
}

function applyTheme() {
  sendState();
}

function start() {
  ipcMain.on('ui:panel-tab', (_event, index) => TABS[index] && show(TABS[index]));
  ipcMain.on('ui:panel-close', close);
  ipcMain.on('ui:panel-expand', () => handlers.onExpand());
  startResizing();
}

module.exports = { handlers, show, showModels, close, toggle, isOpen, home, followBubble, applyTheme, start };
