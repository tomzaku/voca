// All of Voca in an ordinary window, with a taskbar entry while it's open. Closing it leaves the
// app in the tray; "Open Voca" brings it back where it was.
const { BrowserWindow, screen } = require('electron');
const path = require('node:path');
const config = require('./config');
const pages = require('./pages');
const store = require('./store');

const BOUNDS_KEY = 'mainBounds';
let win = null;

/** The saved place, if it's still on a screen that's connected. */
function savedBounds() {
  const saved = store.get(BOUNDS_KEY);
  if (!saved) return { width: 1200, height: 800 };
  const visible = screen.getAllDisplays().some(({ workArea: a }) =>
    saved.x < a.x + a.width && saved.x + saved.width > a.x && saved.y < a.y + a.height && saved.y + saved.height > a.y);
  return visible ? saved : { width: saved.width, height: saved.height };
}

function create(url) {
  win = new BrowserWindow({
    ...savedBounds(),
    minWidth: 380,
    minHeight: 480,
    title: 'Voca',
    icon: path.join(__dirname, '../ui/icon.png'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: pages.webPreferences(),
  });
  pages.attach(win.webContents);
  win.once('ready-to-show', () => win.show());
  const remember = () => {
    if (!win.isMaximized() && !win.isMinimized()) store.set(BOUNDS_KEY, win.getBounds());
  };
  win.on('resized', remember);
  win.on('moved', remember);
  win.on('closed', () => {
    win = null;
  });
  win.loadURL(url ?? config.appURL.toString());
}

/** Opens it, on `url` if one's given (an "Open in Voca" link from a small page). */
function show(url) {
  if (!win) return create(url);
  if (url) win.loadURL(url);
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

const isOpen = () => !!win && win.isVisible();

module.exports = { show, isOpen };
