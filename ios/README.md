# Voca for iPhone and iPad

All of Voca in a native app: a SwiftUI shell around the web app, as the Mac app (`../macos`) is.
The page does the work. The shell does only what a web view can't:

- **Google sign-in** through the system's sign-in sheet (Google refuses its own page inside an
  app's web view), then the page is loaded with the session for supabase-js to store. Same flow
  as the Mac app, and on its already-allowed `vocamac://auth-callback`.
- **Links** to other sites open in Safari; `mailto:`, `tel:` and App Store links in their apps.
- **The microphone**, asked for once by iOS rather than again by each page.
- **Printing**, which an iOS web view has no `window.print` for.
- **A blank screen** after iOS ends the web view's process to free memory is reloaded, and a
  launch with no connection shows a retry page.

Pages talk to it through `window.webkit.messageHandlers.voca`, the same messages as the Mac app
(`src/components/apps/macApp.ts`). It sets `window.vocaApp = { platform: 'ios' }` before the
page's own script, so a page can tell it from the Mac app (only the Mac app can paste improved
writing back into another app).

The page pads itself for the notch and home indicator (`viewport-fit=cover`), so the web view
runs edge to edge. The status bar follows the page's light or dark theme.

## Building

Needs **Xcode** from the App Store (the Command Line Tools alone have no iOS SDK) and
**XcodeGen** (`brew install xcodegen`). `Voca.xcodeproj` is generated from `project.yml` and
isn't in git.

```sh
./build.sh        # the live app (v.trile.site), built for the Simulator
./build.sh dev    # the local app (npm run dev:phone) at this Mac's network address
open Voca.xcodeproj
```

### Testing fast on an iPhone

The app is the web app, so a web change needs no rebuild: point a debug build at the dev server
once, and every save reloads on the phone.

1. `npm run dev:phone`: Vite over HTTPS on the network (the microphone needs HTTPS; the debug
   build trusts its self-signed certificate on a local address only).
2. `ios/build.sh dev phone`: builds, installs and opens it on the iPhone (or ⌘R in Xcode with
   the iPhone picked). Put your Team ID in `ios/.team-id` first (Xcode → Settings → Accounts). The phone must be on the same
   Wi-Fi. Allow "find devices on your local network" when iOS asks.
3. Edit `src/`: the phone updates as the browser does. ⌘R again only after changing Swift.

Xcode's Window → Devices and Simulators → "Connect via network" drops the cable after the first
run. Safari's Develop menu → the iPhone → Voca opens the page's inspector (debug builds).

From Xcode, pick a Simulator or a plugged-in iPhone and press Run. A real iPhone needs an Apple
developer team (`VOCA_TEAM_ID=… ./build.sh`, or set it under Signing & Capabilities); a free
Apple ID works, with the app lasting 7 days between runs.

For TestFlight: Product → Archive in Xcode, then Distribute App. The version is the date, and the
build number is the minute it was built, so each archive goes up.

The app icon is drawn from `../public/icon.svg` by `icon/make-icon.swift`; `build.sh` redraws
it when the logo changes.

## Not yet

- **Offline launch.** WKWebView runs service workers only for App-Bound Domains, which would
  also block every other site in the page's frames. Until then a launch with no connection gets
  the retry page; once Voca has loaded, it copes offline as it does in Safari.
- **Plan reminders** (`plan-today`): the Mac app's bubble. Here they'd be local notifications.
- **Widgets, the share sheet, push**, and Sign in with Apple, which the App Store asks for in an
  app that offers Google sign-in.
