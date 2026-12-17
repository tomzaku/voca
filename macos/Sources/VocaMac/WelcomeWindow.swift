import AppKit
import SwiftUI
import WebKit

@MainActor
final class WelcomeModel: ObservableObject {
  @Published var signedIn = false
  @Published var canRead = false
  var onSignIn: (() -> Void)?
  var onDone: (() -> Void)?

  /// macOS asks once; after that only System Settings can say yes.
  func allow() {
    if !SelectionReader.canRead(prompt: true), asked { SettingsModel.openAccessibility() }
    asked = true
  }
  private var asked = false
}

/// Shown once, on a new install, and again from the menu bar.
@MainActor
final class WelcomeWindow {
  private static let shownKey = "welcomed"

  let model = WelcomeModel()
  private var window: NSWindow?
  private var timer: Timer?
  private lazy var models: WKWebView = {
    // A sign-in mustn't reload it: that would cut off a download.
    let web = WebPages.shared.make(followsSession: false)
    web.load(URLRequest(url: Config.page("widget", ["only": "1", "view": "models", "intro": "0"])))
    return web
  }()

  /// A bubble that has had a place on the screen means Voca was here before this window was.
  static var isNew: Bool {
    !UserDefaults.standard.bool(forKey: shownKey) && !ChatHead.hasBeenShown
  }

  var isOpen: Bool { window?.isVisible == true }

  func show() {
    UserDefaults.standard.set(true, forKey: Self.shownKey)
    model.canRead = SelectionReader.canRead(prompt: false)
    let window = window ?? make()
    self.window = window
    window.appearance = Theme.current.appearance
    if !window.isVisible { window.center() }
    NSApp.activate(ignoringOtherApps: true)
    window.makeKeyAndOrderFront(nil)
    // The permission is given in System Settings, which tells nobody.
    timer?.invalidate()
    timer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] timer in
      MainActor.assumeIsolated {
        guard let self, self.isOpen else { return timer.invalidate() }
        let allowed = SelectionReader.canRead(prompt: false)
        if self.model.canRead != allowed { self.model.canRead = allowed }
      }
    }
  }

  func close() { window?.orderOut(nil) }

  func applyTheme() { window?.appearance = Theme.current.appearance }

  private func make() -> NSWindow {
    let window = NSWindow(
      contentViewController: NSHostingController(rootView: WelcomeView(model: model, models: models)))
    window.title = "Welcome to Voca"
    window.titleVisibility = .hidden
    window.titlebarAppearsTransparent = true
    window.styleMask = [.titled, .closable]
    window.isReleasedWhenClosed = false
    return window
  }
}
