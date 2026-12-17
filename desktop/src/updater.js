// Keeps the app current from its GitHub releases (.github/workflows/desktop.yml builds them):
// checks on launch and every few hours, downloads a newer one quietly, and puts it in when the app
// quits or the computer has been idle a while, or at once from "Restart to Update".
// Windows (the installer) and the Linux AppImage update themselves; a .deb is updated by
// installing the new one. The Mac app's Updater.swift.
const { app, BrowserWindow, powerMonitor } = require('electron');
const config = require('./config');

const EVERY = 6 * 60 * 60_000;
/** How long the computer goes untouched before an update goes in by itself (seconds). */
const IDLE = 10 * 60;

const handlers = {
  onChange: () => {},
  /** Whether someone has a window open that restarting would close. */
  isBusy: () => false,
};

let updater = null;
/** 'idle' | 'checking' | 'downloading' | 'ready' | 'failed' */
let state = 'idle';
let readyVersion = null;

function setState(next) {
  state = next;
  handlers.onChange();
}

/** Whether this copy can update itself. */
function canUpdate() {
  if (!app.isPackaged || config.isDev) return false;
  if (process.platform === 'linux') return !!process.env.APPIMAGE;
  return process.platform === 'win32';
}

function start() {
  if (!canUpdate()) return;
  ({ autoUpdater: updater } = require('electron-updater'));
  updater.autoDownload = true;
  updater.autoInstallOnAppQuit = true;
  updater.on('checking-for-update', () => setState('checking'));
  updater.on('update-not-available', () => setState('idle'));
  updater.on('download-progress', () => state !== 'downloading' && setState('downloading'));
  updater.on('update-downloaded', (info) => {
    readyVersion = info.version;
    setState('ready');
  });
  updater.on('error', (error) => {
    console.error('voca: update failed', error);
    setState('failed');
  });
  check();
  setInterval(check, EVERY);
  // A tray app is hardly ever quit, so waiting for that alone would leave it out of date for weeks.
  setInterval(installIfIdle, 60_000);
}

function check() {
  updater?.checkForUpdates().catch(() => {});
}

function installIfIdle() {
  if (state !== 'ready' || handlers.isBusy()) return;
  if (powerMonitor.getSystemIdleTime() < IDLE) return;
  restart();
}

function restart() {
  if (state !== 'ready') return;
  // Silently, then open again.
  setImmediate(() => {
    for (const win of BrowserWindow.getAllWindows()) win.removeAllListeners('close');
    updater.quitAndInstall(true, true);
  });
}

const status = () => ({ state, readyVersion, available: !!updater });

module.exports = { handlers, start, check, restart, status };
