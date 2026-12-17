// Every Voca page the app shows: one shared message channel (window.vocaDesktop) and one rule for
// links, which open in the browser unless they're Voca's own. The Mac app's WebPages.swift.
const { ipcMain, session, shell } = require('electron');
const path = require('node:path');
const config = require('./config');
const theme = require('./theme');

const handlers = {
  /** Sign in through the system browser (Google refuses its page inside an app). */
  onSignIn: () => {},
  /** Where today's plan stands, for the reminder. */
  onPlan: (_report) => {},
  /** One of Voca's own pages, asked for from another. */
  onOpenVoca: (_url) => {},
};

const pages = new Set();
const sessionPages = new Set();

/** Settings for a window or view that shows a Voca page. */
function webPreferences(extra = {}) {
  return {
    preload: path.join(__dirname, 'preload-voca.js'),
    contextIsolation: true,
    sandbox: true,
    spellcheck: true,
    ...extra,
  };
}

/** Starts treating `contents` as a Voca page. `followsSession`: reloaded on sign-in or sign-out. */
function attach(contents, { followsSession = true } = {}) {
  pages.add(contents);
  if (followsSession) sessionPages.add(contents);
  contents.once('destroyed', () => {
    pages.delete(contents);
    sessionPages.delete(contents);
  });
  // `window.open` and `target=_blank`.
  contents.setWindowOpenHandler(({ url }) => {
    open(url);
    return { action: 'deny' };
  });
  // A link to the rest of the web goes to the browser; Voca's own stay in the page.
  contents.on('will-navigate', (event, url) => {
    if (config.isVoca(url)) return;
    event.preventDefault();
    shell.openExternal(url);
  });
  return contents;
}

/** Voca's own pages open in its window, the rest of the web in the browser. */
function open(url) {
  if (config.isVoca(url)) handlers.onOpenVoca(url);
  else if (/^https?:|^mailto:/.test(url)) shell.openExternal(url);
}

/** Hands `detail` to a page as a `voca-mac` window event (macApp.ts's onMacMessage). */
function send(contents, detail) {
  if (contents.isDestroyed()) return;
  const json = JSON.stringify(detail);
  contents
    .executeJavaScript(`window.dispatchEvent(new CustomEvent('voca-mac', { detail: ${json} }))`)
    .catch(() => {});
}

/** A new theme: open pages switch now; the preload gives it to pages loaded from then on. */
function applyTheme(name) {
  for (const contents of pages) send(contents, { type: 'theme', theme: name });
}

/** Every page that shows someone's own things, after a sign-in or sign-out. */
function reloadAll(except) {
  for (const contents of sessionPages) if (contents !== except && !contents.isDestroyed()) contents.reload();
}

function onMessage(event, message) {
  if (!message || typeof message.type !== 'string') return;
  switch (message.type) {
    case 'sign-in':
      handlers.onSignIn();
      break;
    case 'open':
      if (typeof message.url === 'string') open(message.url);
      break;
    case 'theme':
      // Voca's own light and dark switch. It's the app's theme, so every window follows.
      if (message.theme !== theme.shownName()) theme.set(message.theme);
      break;
    case 'plan-today':
      if (typeof message.done === 'boolean' && typeof message.title === 'string') {
        handlers.onPlan({
          done: message.done,
          title: message.title,
          body: typeof message.body === 'string' ? message.body : '',
          action: typeof message.action === 'string' ? message.action : '',
        });
      }
      break;
  }
}

function start() {
  ipcMain.on('voca:theme', (event) => {
    event.returnValue = theme.shownName();
  });
  ipcMain.on('voca:message', (event, message) => {
    // Only Voca's own pages speak for the app.
    if (config.isVoca(event.senderFrame?.url ?? '')) onMessage(event, message);
  });
  // The microphone, for speaking practice, and the like: Voca's own pages get them without asking
  // again; anything else is refused.
  const ses = session.defaultSession;
  ses.setPermissionRequestHandler((_contents, _permission, callback, details) => {
    callback(config.isVoca(details.requestingUrl ?? ''));
  });
  ses.setPermissionCheckHandler((_contents, _permission, origin) => config.isVoca(origin ?? ''));
}

module.exports = { handlers, webPreferences, attach, open, send, applyTheme, reloadAll, start };
