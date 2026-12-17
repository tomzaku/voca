# Voca for Mac

A menu-bar app with a bubble on the screen edge that opens Voca over any app, and closes it again:

- **Open Voca** (menu bar, the bubble's right-click, or the app's own icon): all of Voca in a full
  window, with a Dock icon while it's open. "Open in Voca" links lead here too.
- **Select text** in any app with the mouse and a small popup offers Look up for a word, Improve
  for a longer passage, or both for a phrase. "Show Popup on Selected Text" in the menu bar turns
  it off. It only asks the app for its selection and never copies, so an app that doesn't say
  (the shortcuts below still work there) gets no popup.
- **Look up** (⌃⌥L): the selected word or phrase, looked up at once. Nothing selected opens the
  search box; a longer selection goes to Write.
- **Write** (⌃⌥W): the selected text in Improve Writing (Pro).
- **Practice** (⌃⌥P): the widget, with today's plan and its exercises.
- **Plan reminder**: at 8:00 and 14:00, if today's plan isn't finished, a speech bubble pops out of the bubble to say what's left
  and stays until it's closed ("Remind Me of Today's Plan" in the menu bar turns it off). A Mac
  asleep at the time shows it on waking. `/widget?only=1&view=plan` works out the answer.
- **Settings…** (menu bar): theme, bubble, popup, reminder, and updates. A new release is
  downloaded quietly and installed when the Mac has been idle for 10 minutes or Voca quits, or
  at once with Restart to Update.
- **Download Speech Models…** (menu bar): Voca's on-device voice, speech recognition and
  pronunciation models, fetched once so practice works offline.

A new install opens on a welcome window: sign in, Accessibility, and the speech models, each
optional ("Welcome to Voca…" in the menu bar brings it back).

The full window is the web app itself; the bubble's tabs are each one page of it (`/widget?only=1&tab=search`, `/widget?only=1&tab=improve`, `/widget`) in a web view.
Pages talk to the app through `window.webkit.messageHandlers.voca` (`src/components/apps/macApp.ts`).

Reading the selection (the popup and the shortcuts) needs **Accessibility** permission (System Settings → Privacy & Security →
Accessibility). The app is signed ad hoc, not by Apple, so macOS asks again after each update.

## Build

```
./build.sh dev    # against `npm run dev` (port 5173)
./build.sh        # against v.trile.site
```

Sign-in uses the system's Google sheet and returns to `vocamac://auth-callback`, which must be in
the Supabase project's redirect URLs (`supabase/config.toml`, then `supabase config push`).

## Test

With only Xcode's Command Line Tools:

```
F=/Library/Developer/CommandLineTools/Library/Developer/Frameworks
swift test -Xswiftc -F$F -Xlinker -F$F -Xlinker -rpath -Xlinker $F \
  -Xlinker -rpath -Xlinker /Library/Developer/CommandLineTools/Library/Developer/usr/lib
```

## Share

`./release.sh` builds `dist/release/Voca-<version>.zip` and the cask; it prints the two steps that
publish them in the `tomzaku/homebrew-dreamer` tap, beside Dreamer Notes. Voca's releases are
tagged `voca-v<version>` and never marked latest, which is how each app's updater finds its own.
Install: `brew tap tomzaku/dreamer && brew install --cask voca`.
