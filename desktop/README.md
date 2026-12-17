# Voca for Windows and Linux

Voca for Mac (`../macos`), rebuilt in Electron for Windows and Linux. It's an icon in the tray
and a bubble on the screen edge that opens Voca over any app:

- **Open Voca** (tray menu, the bubble's right-click, or opening the app again): all of Voca in a
  full window, with a taskbar entry while it's open. "Open in Voca" links lead here too.
- **The bubble** stays on top of every app, even full-screen ones. Click it to open the small
  window, a speech bubble with Look up · Write · Practice tabs. Drag it anywhere and it snaps to
  the nearer side.
- **Look up** (Ctrl+Alt+L): the selected word or phrase, looked up at once. With nothing selected
  it opens the search box; a longer selection goes to Write.
- **Write** (Ctrl+Alt+W): the selected text in Improve Writing (Pro).
- **Practice** (Ctrl+Alt+P): the widget, with today's plan and its exercises.
- **Plan reminder**: at 8:00 and 14:00, if today's plan isn't finished, a speech bubble pops out of
  the bubble to say what's left. It stays until it's closed.
- **Tray menu**: speech models, the bubble, the reminder, the theme, starting at login, sign-in,
  and updates.

Every window is the web app. Pages talk to the app through `window.vocaDesktop`, with the same
messages the Mac app takes (`src/components/apps/macApp.ts`).

The Mac app's popup on selected text, which needs accessibility code on each system, isn't here
yet.

## How it reads the selection

- **Linux:** the X11 primary selection, which is the selection itself, so nothing is copied.
- **Windows:** no app can read another app's selection without accessibility code, so Voca presses
  Ctrl+C itself and then puts the clipboard back as it was.

## Linux and Wayland

The app runs under X11, through XWayland on a Wayland desktop (`--ozone-platform=x11`). Wayland
doesn't let an app place its own windows or keep them on top, and the bubble and the reminder need
both. On GNOME with Wayland:

- The tray icon needs the AppIndicator extension. Ubuntu ships it; stock Fedora doesn't.
- The shortcuts only work while a Voca window has focus. Wayland doesn't give an X11 app keys
  pressed in other apps.

## Sign-in

Google refuses its sign-in page inside an app, so sign-in happens in the system browser. Supabase
sends the browser back to `http://127.0.0.1:47823/auth-callback`, a page the app serves, and that
page hands the session to the app. That URL must be in the Supabase project's redirect URLs
(`supabase/config.toml`, then `supabase config push`).

## Develop

```
npm install
npm run dev      # against `npm run dev` in the web app (port 5173)
npm start        # against v.trile.site
npm test         # the rules in src/core.js, shared with the Mac app's VocaCore
```

Set `VOCA_USER_DATA=/some/folder` to run with a profile of its own.

## Release

```
git tag desktop-v1.0.1 && git push origin desktop-v1.0.1
```

`.github/workflows/desktop.yml` builds `Voca-Setup-<version>.exe`, the `.AppImage` and the `.deb`
on Windows and Linux runners. It publishes them as a GitHub release marked latest, where installed
apps look for updates. The Windows installer and the AppImage update themselves. A `.deb` install
is updated by installing the new `.deb`. Running the workflow by hand builds the installers as
artifacts without releasing them.

The builds aren't code-signed. Windows SmartScreen warns on the first install ("More info" →
"Run anyway").
