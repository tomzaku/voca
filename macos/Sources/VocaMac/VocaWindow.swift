import AppKit
import WebKit

/// The floating window: Look up · Write · Practice, each a Voca page kept loaded once opened, on
/// dark glass above every app. Escape or the close button puts it away.
@MainActor
final class VocaWindow: NSObject, NSWindowDelegate {
  let panel: FloatingPanel
  private let pills = TabPills(Tab.allCases.map { ($0.title, $0.symbol) })
  private let container = NSView()
  private var pages: [Tab: WKWebView] = [:]
  private var models: WKWebView?
  private(set) var tab = Tab.saved

  var isOpen: Bool { panel.isVisible }

  override init() {
    panel = FloatingPanel(contentRect: NSRect(x: 0, y: 0, width: 400, height: 580))
    super.init()
    panel.minSize = NSSize(width: 320, height: 360)
    panel.appearance = NSAppearance(named: .darkAqua)
    panel.isMovableByWindowBackground = true
    panel.delegate = self
    panel.contentView = makeContent()
    if !panel.setFrameUsingName("VocaWindow") { panel.center() }
    panel.setFrameAutosaveName("VocaWindow")
    pills.onSelect = { [weak self] index in
      if let tab = Tab(rawValue: index) { self?.show(tab) }
    }
  }

  private func makeContent() -> NSView {
    let glass = NSVisualEffectView()
    glass.material = .hudWindow
    glass.state = .active
    glass.blendingMode = .behindWindow
    let close = NSButton(
      image: NSImage(systemSymbolName: "xmark", accessibilityDescription: "Close")!,
      target: self, action: #selector(closeTapped))
    close.isBordered = false
    close.contentTintColor = .secondaryLabelColor
    for view in [pills, close, container] as [NSView] {
      view.translatesAutoresizingMaskIntoConstraints = false
      glass.addSubview(view)
    }
    NSLayoutConstraint.activate([
      // Below the hidden title bar, where the window is dragged from.
      pills.topAnchor.constraint(equalTo: glass.topAnchor, constant: 30),
      pills.leadingAnchor.constraint(equalTo: glass.leadingAnchor, constant: 14),
      close.centerYAnchor.constraint(equalTo: pills.centerYAnchor),
      close.trailingAnchor.constraint(equalTo: glass.trailingAnchor, constant: -14),
      container.topAnchor.constraint(equalTo: pills.bottomAnchor, constant: 10),
      container.leadingAnchor.constraint(equalTo: glass.leadingAnchor, constant: 14),
      container.trailingAnchor.constraint(equalTo: glass.trailingAnchor, constant: -14),
      container.bottomAnchor.constraint(equalTo: glass.bottomAnchor, constant: -12),
    ])
    return glass
  }

  // MARK: - Showing

  /// Opens on `tab`; `text` loads it fresh on that word or writing.
  func show(_ tab: Tab, text: String? = nil) {
    self.tab = tab
    Tab.saved = tab
    pills.selected = tab.rawValue
    let fresh = pages[tab] == nil
    let web = page(tab, text: text)
    if let text, !fresh {
      // Look up takes a new word in place; Write reads its text only when it loads.
      if tab == .lookUp {
        WebPages.shared.send(["type": "look-up", "text": text], to: web)
      } else {
        web.load(URLRequest(url: tab.url(text: text)))
      }
    }
    bringIn(web)
  }

  /// The speech models list, in place of the tabs' pages.
  func showModels() {
    let web = models ?? WebPages.shared.make()
    if models == nil {
      web.load(URLRequest(url: Config.page("widget", ["only": "1", "view": "models"])))
      models = web
    }
    pills.selected = -1
    bringIn(web)
  }

  /// The page every sign-in is handed to, loaded without showing the window.
  var home: WKWebView { page(.lookUp) }

  private func page(_ tab: Tab, text: String? = nil) -> WKWebView {
    if let web = pages[tab] { return web }
    let web = WebPages.shared.make()
    web.load(URLRequest(url: tab.url(text: text)))
    pages[tab] = web
    return web
  }

  private func bringIn(_ web: WKWebView) {
    for view in container.subviews where view !== web { view.isHidden = true }
    if web.superview == nil {
      web.frame = container.bounds
      web.autoresizingMask = [.width, .height]
      container.addSubview(web)
    }
    web.isHidden = false
    open()
    panel.makeFirstResponder(web)
  }

  func open() {
    NSApp.activate(ignoringOtherApps: true)
    panel.makeKeyAndOrderFront(nil)
  }

  func close() { panel.orderOut(nil) }

  func toggle() { isOpen ? close() : show(tab) }

  @objc private func closeTapped() { close() }

  /// Escape puts it away, like a popover.
  func cancelOperation(_ sender: Any?) { close() }
}
