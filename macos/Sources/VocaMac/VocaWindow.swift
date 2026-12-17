import AppKit
import VocaCore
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
  /// Its button for all of Voca.
  var onExpand: (() -> Void)?
  /// Where the window was before it opened by a selection, and where that put it.
  private var borrowed: (home: NSRect, shown: NSRect)?

  var isOpen: Bool { panel.isVisible }

  override init() {
    // No title bar: the tabs are the top of the window, and it drags from any empty spot.
    panel = FloatingPanel(
      contentRect: NSRect(x: 0, y: 0, width: 400, height: 580), resizable: true, titled: false)
    super.init()
    panel.minSize = NSSize(width: 320, height: 360)
    panel.appearance = Theme.current.appearance
    panel.isMovableByWindowBackground = true
    panel.backgroundColor = .clear
    panel.isOpaque = false
    panel.hasShadow = true
    panel.delegate = self
    panel.contentView = makeContent()
    if !panel.setFrameUsingName("VocaWindow") { panel.center() }
    panel.setFrameAutosaveName("VocaWindow")
    pills.onSelect = { [weak self] index in
      if let tab = Tab(rawValue: index) { self?.show(tab) }
    }
  }

  private func makeContent() -> NSView {
    let glass = Tint.glass(cornerRadius: 14)
    let close = NSButton(
      image: NSImage(systemSymbolName: "xmark", accessibilityDescription: "Close")!,
      target: self, action: #selector(closeTapped))
    close.isBordered = false
    close.contentTintColor = .secondaryLabelColor
    let expand = NSButton(
      image: NSImage(
        systemSymbolName: "arrow.up.left.and.arrow.down.right",
        accessibilityDescription: "Open all of Voca")!,
      target: self, action: #selector(expandTapped))
    expand.isBordered = false
    expand.contentTintColor = .secondaryLabelColor
    expand.toolTip = "Open all of Voca"
    for view in [pills, expand, close, container] as [NSView] {
      view.translatesAutoresizingMaskIntoConstraints = false
      glass.addSubview(view)
    }
    NSLayoutConstraint.activate([
      pills.topAnchor.constraint(equalTo: glass.topAnchor, constant: 10),
      pills.leadingAnchor.constraint(equalTo: glass.leadingAnchor, constant: 10),
      expand.centerYAnchor.constraint(equalTo: pills.centerYAnchor),
      expand.trailingAnchor.constraint(equalTo: close.leadingAnchor, constant: -10),
      close.centerYAnchor.constraint(equalTo: pills.centerYAnchor),
      close.trailingAnchor.constraint(equalTo: glass.trailingAnchor, constant: -12),
      container.topAnchor.constraint(equalTo: pills.bottomAnchor, constant: 10),
      container.leadingAnchor.constraint(equalTo: glass.leadingAnchor, constant: 14),
      container.trailingAnchor.constraint(equalTo: glass.trailingAnchor, constant: -14),
      container.bottomAnchor.constraint(equalTo: glass.bottomAnchor, constant: -12),
    ])
    return glass
  }

  func applyTheme() { panel.appearance = Theme.current.appearance }

  // MARK: - Showing

  /// Opens on `tab`; `text` loads it fresh on that word or writing. `near` a selection, a closed
  /// window opens beside it; an open one stays where it is.
  func show(_ tab: Tab, text: String? = nil, near point: NSPoint? = nil) {
    if let point, !isOpen { move(beside: point) }
    self.tab = tab
    Tab.saved = tab
    pills.selected = tab.rawValue
    let fresh = pages[tab] == nil
    let web = page(tab, text: text)
    if let text, !fresh {
      // An open page takes a new word or writing in place.
      WebPages.shared.send(["type": tab == .lookUp ? "look-up" : "improve", "text": text], to: web)
    }
    bringIn(web)
  }

  /// The speech models list, in place of the tabs' pages.
  func showModels() {
    let web = models ?? WebPages.shared.make(followsSession: false)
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

  func close() {
    panel.orderOut(nil)
    // Back to its own place, unless it was moved or resized while it was open.
    if let borrowed, borrowed.shown == panel.frame { panel.setFrame(borrowed.home, display: false) }
    borrowed = nil
  }

  private func move(beside point: NSPoint) {
    guard let screen = NSScreen.containing(point) else { return }
    let home = panel.frame
    panel.setFrameOrigin(Placement.beside(point, size: home.size, in: screen.visibleFrame))
    borrowed = (home, panel.frame)
  }

  func toggle() { isOpen ? close() : show(tab) }

  @objc private func closeTapped() { close() }
  @objc private func expandTapped() { onExpand?() }

  /// Escape puts it away, like a popover.
  func cancelOperation(_ sender: Any?) { close() }
}
