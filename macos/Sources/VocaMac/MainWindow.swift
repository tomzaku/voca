import AppKit
import WebKit

/// The whole of Voca in a window of its own: the plan, flash cards, the world, everything. Voca has
/// a Dock icon and a menu bar while it's open, and goes back to just the bubble when it's closed.
@MainActor
final class MainWindow: NSObject, NSWindowDelegate, NSMenuItemValidation {
  private static let zoomKey = "mainZoom"

  private var window: NSWindow?
  private var web: WKWebView?
  private var watching: [NSKeyValueObservation] = []
  /// Where it was when it was last closed, to open there again.
  private var lastPage: URL?
  private let back = MainWindow.button("chevron.left", "Back")
  private let forward = MainWindow.button("chevron.right", "Forward")

  var isOpen: Bool { window?.isVisible == true || window?.isMiniaturized == true }

  /// Opens on `page`, one of Voca's own; without one, where it already is.
  func show(_ page: URL? = nil) {
    let window = window ?? makeWindow()
    self.window = window
    if let web {
      if let page { web.load(URLRequest(url: page)) }
    } else {
      let web = makePage()
      self.web = web
      window.contentView = web
      web.load(URLRequest(url: page ?? lastPage ?? Config.appURL))
    }
    NSApp.setActivationPolicy(.regular)
    NSApp.activate(ignoringOtherApps: true)
    window.makeKeyAndOrderFront(nil)
    window.makeFirstResponder(web)
  }

  func applyTheme() { window?.appearance = Theme.current.appearance }

  /// Closing is leaving the page, as closing a browser tab is: music and the microphone stop, its
  /// memory is freed, and the next opening has Voca's latest version.
  func windowWillClose(_ notification: Notification) {
    if let web {
      if let url = web.url, url.host == Config.appURL.host { lastPage = url }
      watching = []
      WebPages.shared.forget(web)
      self.web = nil
      window?.contentView = NSView()
    }
    NSApp.setActivationPolicy(.accessory)
  }

  // MARK: - Making it

  private func makeWindow() -> NSWindow {
    let window = NSWindow(
      contentRect: NSRect(x: 0, y: 0, width: 1180, height: 800),
      styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
    window.title = "Voca"
    window.isReleasedWhenClosed = false
    window.minSize = NSSize(width: 420, height: 480)
    window.collectionBehavior = [.fullScreenPrimary]
    window.tabbingMode = .disallowed
    window.appearance = Theme.current.appearance
    window.delegate = self
    window.center()
    window.setFrameAutosaveName("VocaMain")
    back.target = self
    back.action = #selector(goBack)
    forward.target = self
    forward.action = #selector(goForward)
    let buttons = NSStackView(views: [back, forward])
    buttons.spacing = 4
    buttons.edgeInsets = NSEdgeInsets(top: 0, left: 8, bottom: 0, right: 8)
    buttons.frame.size = buttons.fittingSize
    let accessory = NSTitlebarAccessoryViewController()
    accessory.view = buttons
    accessory.layoutAttribute = .leading
    window.addTitlebarAccessoryViewController(accessory)
    return window
  }

  private func makePage() -> WKWebView {
    let web = WebPages.shared.make(wholeApp: true)
    web.pageZoom = UserDefaults.standard.object(forKey: Self.zoomKey) as? Double ?? 1
    watching = [
      web.observe(\.canGoBack, options: .initial) { [weak self] web, _ in
        MainActor.assumeIsolated { self?.back.isEnabled = web.canGoBack }
      },
      web.observe(\.canGoForward, options: .initial) { [weak self] web, _ in
        MainActor.assumeIsolated { self?.forward.isEnabled = web.canGoForward }
      },
    ]
    return web
  }

  private static func button(_ symbol: String, _ title: String) -> NSButton {
    let button = NSButton(
      image: NSImage(systemSymbolName: symbol, accessibilityDescription: title)!, target: nil,
      action: nil)
    button.isBordered = false
    button.toolTip = title
    button.widthAnchor.constraint(equalToConstant: 24).isActive = true
    return button
  }

  // MARK: - The View menu

  @objc func goBack() { web?.goBack() }
  @objc func goForward() { web?.goForward() }
  @objc func reload() { web?.reload() }
  @objc func actualSize() { zoom(to: 1) }
  @objc func zoomIn() { zoom(to: (web?.pageZoom ?? 1) + 0.1) }
  @objc func zoomOut() { zoom(to: (web?.pageZoom ?? 1) - 0.1) }

  private func zoom(to zoom: Double) {
    let zoom = min(max(zoom, 0.5), 2)
    web?.pageZoom = zoom
    UserDefaults.standard.set(zoom, forKey: Self.zoomKey)
  }

  func validateMenuItem(_ item: NSMenuItem) -> Bool {
    guard let web, window?.isKeyWindow == true else { return false }
    switch item.action {
    case #selector(goBack): return web.canGoBack
    case #selector(goForward): return web.canGoForward
    default: return true
    }
  }
}
