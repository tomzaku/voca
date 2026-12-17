# Voca for Mac

A menu-bar app with a bubble on the screen edge that opens Voca over any app:

- **Look up** (⌃⌥L): the selected word or phrase, looked up at once. Nothing selected opens the
  search box; a longer selection goes to Write.
- **Write** (⌃⌥W): the selected text in Improve Writing (Pro).
- **Practice** (⌃⌥P): the widget, with today's plan and its exercises.
- **Download Speech Models…** (menu bar): Voca's on-device voice, speech recognition and
  pronunciation models, fetched once so practice works offline.

Each tab is a Voca page (`/widget?only=1&tab=search`, `/app/write`, `/widget`) in a web view.
Pages talk to the app through `window.webkit.messageHandlers.voca` (`src/components/apps/macApp.ts`).

Reading the selection needs **Accessibility** permission (System Settings → Privacy & Security →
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
