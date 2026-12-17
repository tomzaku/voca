// Voca's round bubble on the screen edge, over every app: click it to open or close the small
// window, drag it anywhere and it snaps to the nearer side. Right-click for its menu; the tray
// brings it back when it's hidden. The Mac app's ChatHead.swift.
const { BrowserWindow, ipcMain, screen } = require('electron');
const path = require('node:path');
const core = require('./core');
const store = require('./store');

const SIZE = 56;
const ORIGIN_KEY = 'bubbleOrigin';
const SHOWN_KEY = 'bubbleShown';

const handlers = {
  onClick: () => {},
  onMenu: () => {},
  /** It was dragged somewhere new. */
  onMoved: () => {},
};

let win = null;
let press = null;
let snapping = null;

/** The person's choice, on by default. */
const isShown = () => store.get(SHOWN_KEY, true);

function create() {
  win = new BrowserWindow({
    width: SIZE,
    height: SIZE,
    frame: false,
    transparent: true,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: false,
    // A click on it never takes the keyboard from the app being typed in.
    focusable: false,
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload-ui.js'), sandbox: true },
  });
  // Above other apps' full-screen windows too, and on every desktop.
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.loadFile(path.join(__dirname, '../ui/bubble.html'));
  win.on('closed', () => {
    win = null;
  });
}

function show() {
  if (!win) create();
  const area = screen.getPrimaryDisplay().workArea;
  const saved = store.get(ORIGIN_KEY);
  const origin = saved ?? { x: area.x + area.width - SIZE - 8, y: area.y + Math.round(area.height / 2) };
  win.setBounds({ ...origin, width: SIZE, height: SIZE });
  win.showInactive();
  snap(false);
}

function hide() {
  win?.hide();
}

function set(on) {
  store.set(SHOWN_KEY, on);
  on ? show() : hide();
}

const isVisible = () => !!win && win.isVisible();

/** Where it is, when it's out. */
const frame = () => (isVisible() ? win.getBounds() : null);

/** Put back over a window that just came up beside it. */
function raise() {
  if (isVisible()) win.moveTop();
}

/** A hop, to say "this is me talking" as a message comes out of it. */
function hop() {
  win?.webContents.send('ui:hop');
}

/** To the nearer edge of the screen it's on, sliding there unless `animate` is false. */
function snap(animate = true) {
  if (!win) return;
  const from = win.getBounds();
  const to = core.snapToEdge(from, screen.getDisplayMatching(from).workArea);
  store.set(ORIGIN_KEY, { x: to.x, y: to.y });
  clearInterval(snapping);
  if (!animate) {
    win.setBounds(to);
    return handlers.onMoved();
  }
  // Windows and Linux have no animated move of their own.
  let step = 0;
  const steps = 10;
  snapping = setInterval(() => {
    step += 1;
    const t = 1 - (1 - step / steps) ** 3;
    win?.setBounds({
      x: Math.round(from.x + (to.x - from.x) * t),
      y: Math.round(from.y + (to.y - from.y) * t),
      width: SIZE,
      height: SIZE,
    });
    if (step >= steps) {
      clearInterval(snapping);
      handlers.onMoved();
    }
  }, 16);
}

function start() {
  ipcMain.on('ui:bubble-press', (_event, point) => {
    if (!win) return;
    clearInterval(snapping);
    press = { point, origin: win.getBounds(), dragged: false };
  });
  ipcMain.on('ui:bubble-move', (_event, point) => {
    if (!press || !win) return;
    if (!press.dragged && !core.isDrag(press.point, point)) return;
    press.dragged = true;
    win.setBounds({
      x: Math.round(press.origin.x + point.x - press.point.x),
      y: Math.round(press.origin.y + point.y - press.point.y),
      width: SIZE,
      height: SIZE,
    });
  });
  ipcMain.on('ui:bubble-release', () => {
    if (!press) return;
    const { dragged } = press;
    press = null;
    if (dragged) return snap();
    win?.webContents.send('ui:wiggle');
    handlers.onClick();
  });
  ipcMain.on('ui:bubble-menu', () => handlers.onMenu(win));
  // A screen unplugged or rearranged: back onto one that's there.
  screen.on('display-removed', () => isVisible() && snap(false));
  screen.on('display-metrics-changed', () => isVisible() && snap(false));
}

module.exports = { handlers, isShown, show, hide, set, isVisible, frame, raise, hop, start };
