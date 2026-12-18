// Voca for Windows and Linux: an icon in the tray and a bubble on the screen edge that opens Voca
// over any app, with shortcuts from anywhere: Ctrl+Alt+L looks up the selected word, Ctrl+Alt+W
// improves the selected writing, Ctrl+Alt+P opens practice. Every window is the web app; this
// process only places them. The Mac app (macos/) is the same thing in Swift.
const { app, dialog, globalShortcut, Menu, nativeImage, Tray } = require('electron');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// The bubble and the reminder place themselves and stay on top, which Wayland doesn't let an app
// do: X11 (XWayland on a Wayland desktop) does. The .desktop entry passes this too.
if (process.platform === 'linux') app.commandLine.appendSwitch('ozone-platform', 'x11');
// A profile of its own, for trying a build without touching the real one.
if (process.env.VOCA_USER_DATA) app.setPath('userData', process.env.VOCA_USER_DATA);

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.whenReady().then(launch);
}

let tray = null;
let signedIn = false;

function launch() {
  const bubble = require('./bubble');
  const core = require('./core');
  const mainWindow = require('./mainWindow');
  const pages = require('./pages');
  const panel = require('./panel');
  const reminder = require('./reminder');
  const selection = require('./selection');
  const signIn = require('./signIn');
  const store = require('./store');
  const theme = require('./theme');
  const updater = require('./updater');

  const isNew = store.isNew();
  app.setAppUserModelId('site.trile.voca');
  // Copy, paste and the rest work in the pages without a menu; a window doesn't need a menu bar.
  if (process.platform !== 'darwin') Menu.setApplicationMenu(null);

  theme.start();
  pages.start();
  bubble.start();
  panel.start();

  // MARK: - Wiring, as the Mac app's AppDelegate

  bubble.handlers.onClick = () => panel.toggle();
  bubble.handlers.onMenu = (win) => bubbleMenu().popup({ window: win });
  bubble.handlers.onMoved = () => panel.followBubble();
  panel.handlers.anchor = () => (bubble.isShown() ? bubble.frame() : null);
  panel.handlers.onShown = () => bubble.raise();
  panel.handlers.onExpand = () => {
    panel.close();
    mainWindow.show();
  };
  pages.handlers.onSignIn = startSignIn;
  pages.handlers.onOpenVoca = (url) => mainWindow.show(url);
  reminder.handlers.onStart = () => panel.show('practice');
  reminder.handlers.anchor = () => (bubble.isShown() ? bubble.frame() : null);
  reminder.handlers.onAppear = () => bubble.hop();
  updater.handlers.onChange = refreshMenu;
  // An open window may hold writing. A reminder still up comes back by itself.
  updater.handlers.isBusy = () => panel.isOpen() || mainWindow.isOpen();

  theme.onChange((name) => {
    pages.applyTheme(name);
    panel.applyTheme();
    reminder.applyTheme();
    refreshMenu();
  });

  if (bubble.isShown()) bubble.show();
  reminder.start();
  updater.start();

  // MARK: - Shortcuts

  /** Looking up or improving opens from the bubble, so it's brought out first if it's away. */
  function bringBubble() {
    if (!bubble.isShown()) setBubble(true);
  }

  /** A word or phrase is looked up; a longer selection goes to Write; nothing opens Look up. */
  async function lookUpSelection() {
    const text = await selection.read();
    bringBubble();
    if (!text) return panel.show('lookUp');
    panel.show(core.isWord(text) ? 'lookUp' : 'write', text);
  }

  async function improveSelection() {
    const text = await selection.read();
    bringBubble();
    panel.show('write', text ?? undefined);
  }

  const shortcuts = [
    ['Control+Alt+L', lookUpSelection],
    ['Control+Alt+W', improveSelection],
    ['Control+Alt+P', () => panel.show('practice')],
  ];
  const taken = shortcuts.filter(([accelerator, run]) => !globalShortcut.register(accelerator, run)).map(([a]) => a);
  if (taken.length) console.error(`voca: another app has ${taken.join(', ')}`);

  // MARK: - Signing in

  async function startSignIn() {
    try {
      handOff(await signIn.start());
    } catch (error) {
      if (error.message !== 'cancelled' && !error.quiet) dialog.showErrorBox("Couldn't sign in", error.message);
    }
  }

  function handOff(fragment) {
    const home = panel.home();
    // The full window shows it itself; otherwise the small one does.
    if (!mainWindow.isOpen()) panel.show('lookUp');
    home.loadURL(signIn.handOffURL(fragment));
    const token = new URLSearchParams(fragment).get('access_token');
    waitForSession(home, token, 40);
  }

  function waitForSession(home, token, attempts) {
    home
      .executeJavaScript(signIn.hasSessionScript(token))
      .catch(() => false)
      .then((stored) => {
        if (stored) {
          signedIn = true;
          refreshMenu();
          pages.reloadAll(home);
        } else if (attempts > 1) {
          setTimeout(() => waitForSession(home, token, attempts - 1), 500);
        }
      });
  }

  async function signOut() {
    await panel.home().executeJavaScript(signIn.signOutScript).catch(() => {});
    signedIn = false;
    refreshMenu();
    pages.reloadAll();
  }

  function refreshSignedIn() {
    const home = panel.home();
    const read = () =>
      home
        .executeJavaScript(signIn.hasSessionScript())
        .then((stored) => {
          signedIn = !!stored;
          refreshMenu();
        })
        .catch(() => {});
    home.isLoading() ? home.once('did-finish-load', read) : read();
  }

  // MARK: - Starting at login

  /** Where Linux looks for apps to start: an XDG autostart entry. */
  const autostartFile = path.join(os.homedir(), '.config', 'autostart', 'voca.desktop');

  function startsAtLogin() {
    if (process.platform === 'linux') return fs.existsSync(autostartFile);
    return app.getLoginItemSettings().openAtLogin;
  }

  function setStartsAtLogin(on) {
    if (process.platform !== 'linux') return app.setLoginItemSettings({ openAtLogin: on });
    if (!on) return fs.rmSync(autostartFile, { force: true });
    // An AppImage is run from wherever it was saved; an installed copy from its own path.
    const executable = process.env.APPIMAGE ?? process.execPath;
    fs.mkdirSync(path.dirname(autostartFile), { recursive: true });
    fs.writeFileSync(
      autostartFile,
      `[Desktop Entry]\nType=Application\nName=Voca\nExec="${executable}" --ozone-platform=x11\nX-GNOME-Autostart-enabled=true\n`,
    );
  }

  // MARK: - Menus

  function bubbleMenu() {
    return Menu.buildFromTemplate([
      { label: 'Open Voca', click: () => mainWindow.show() },
      { type: 'separator' },
      { label: 'Look Up', click: () => panel.show('lookUp') },
      { label: 'Write', click: () => panel.show('write') },
      { label: 'Practice', click: () => panel.show('practice') },
      { type: 'separator' },
      { label: 'Hide Bubble', click: () => setBubble(false) },
    ]);
  }

  function setBubble(on) {
    bubble.set(on);
    refreshMenu();
  }

  function updateItem() {
    const { state, readyVersion, available } = updater.status();
    if (state === 'ready') return { label: `Restart to Update to ${readyVersion}`, click: updater.restart };
    if (state === 'downloading') return { label: 'Downloading an update…', enabled: false };
    if (available) return { label: 'Check for Updates', click: updater.check };
    return null;
  }

  function trayMenu() {
    return Menu.buildFromTemplate(
      [
        { label: 'Open Voca', click: () => mainWindow.show() },
        { type: 'separator' },
        { label: 'Look Up Selection', accelerator: 'Control+Alt+L', registerAccelerator: false, click: lookUpSelection },
        { label: 'Improve Selected Writing', accelerator: 'Control+Alt+W', registerAccelerator: false, click: improveSelection },
        { label: 'Practice', accelerator: 'Control+Alt+P', registerAccelerator: false, click: () => panel.show('practice') },
        { type: 'separator' },
        { label: 'Download Speech Models…', click: () => panel.showModels() },
        { label: 'Show Bubble', type: 'checkbox', checked: bubble.isShown(), click: (item) => setBubble(item.checked) },
        {
          label: 'Remind Me of Today’s Plan',
          type: 'checkbox',
          checked: reminder.isOn(),
          click: (item) => reminder.set(item.checked),
        },
        {
          label: 'Theme',
          submenu: theme.THEMES.map((name) => ({
            label: name[0].toUpperCase() + name.slice(1),
            type: 'radio',
            checked: theme.current() === name,
            click: () => theme.set(name),
          })),
        },
        { label: 'Start Voca at Login', type: 'checkbox', checked: startsAtLogin(), click: (item) => setStartsAtLogin(item.checked) },
        { type: 'separator' },
        signedIn ? { label: 'Sign Out', click: signOut } : { label: 'Sign In with Google…', click: startSignIn },
        updateItem(),
        { type: 'separator' },
        { label: `Voca ${app.getVersion()}`, enabled: false },
        { label: 'Quit Voca', click: () => app.quit() },
      ].filter(Boolean),
    );
  }

  function refreshMenu() {
    // A Linux tray (AppIndicator) only shows a menu given to it again, not one changed in place.
    tray?.setContextMenu(trayMenu());
  }

  const icon = nativeImage.createFromPath(path.join(__dirname, '../ui/tray.png'));
  icon.addRepresentation({ scaleFactor: 2, buffer: fs.readFileSync(path.join(__dirname, '../ui/tray@2x.png')) });
  tray = new Tray(icon);
  tray.setToolTip('Voca');
  // On Windows a click on the tray icon is for the app; its menu is on a right-click.
  if (process.platform === 'win32') tray.on('click', () => panel.toggle());
  refreshMenu();
  refreshSignedIn();

  // MARK: - The app's life

  // Opening it again (its shortcut, the Start menu) is for all of Voca; the bubble is for the
  // small window.
  app.on('second-instance', () => mainWindow.show());
  // Closing every window leaves it in the tray.
  app.on('window-all-closed', () => {});
  app.on('will-quit', () => globalShortcut.unregisterAll());

  // A new install: all of Voca, to sign in and look around; and starting at login, as a tray app does.
  if (isNew) {
    store.set('firstRun', new Date().toISOString());
    if (app.isPackaged) setStartsAtLogin(true);
    mainWindow.show();
    refreshMenu();
  }
}
