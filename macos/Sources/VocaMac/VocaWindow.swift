import AppKit
import VocaCore
import WebKit

/// The floating window: Look up · Write · Practice, each a Voca page kept loaded once opened, on
/// glass above every app. With the bubble out it opens beside it, as a speech bubble pointing at
/// it, popping out of it and shrinking back in. Escape or the close button puts it away.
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
  /// Where the bubble is, when it's out.
  var anchor: (() -> NSRect?)?
  private let glass = BubbleGlass()
  /// Where it last popped out of, in its own coordinates, to shrink back into.
  private var grow = NSPoint.zero
  /// True while it's being placed rather than moved by hand.
  private var placing = false
  /// Shrinking away: open no longer, though still on screen for a moment.
  private var closing = false
  private static let cardKey = "vocaWindowCard"
  /// The card's place when it's on its own, and its size always: where it was last left.
  private var card: NSRect {
    didSet { UserDefaults.standard.set(NSStringFromRect(card), forKey: Self.cardKey) }
  }

  var isOpen: Bool { panel.isVisible && !closing }

  override init() {
    // No title bar: the tabs are the top of the window, and it drags from any empty spot.
    panel = FloatingPanel(
      contentRect: NSRect(x: 0, y: 0, width: 400, height: 580), resizable: true, titled: false)
    let saved = UserDefaults.standard.string(forKey: Self.cardKey).map(NSRectFromString)
    // Before the bubble shape it was a frame AppKit kept, under this name.
    if saved == nil, !panel.setFrameUsingName("VocaWindow") { panel.center() }
    card = saved ?? panel.frame
    super.init()
    panel.minSize = NSSize(width: 320, height: 360)
    panel.appearance = Theme.current.appearance
    panel.isMovableByWindowBackground = true
    panel.backgroundColor = .clear
    panel.isOpaque = false
    panel.hasShadow = true
    panel.delegate = self
    makeContent()
    panel.contentView = BubbleGlass.holder(glass, size: card.size)
    panel.setFrame(card, display: false)
    pills.onSelect = { [weak self] index in
      if let tab = Tab(rawValue: index) { self?.show(tab) }
    }
  }

  private func makeContent() {
    let glass = self.glass.content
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
  }

  func applyTheme() { panel.appearance = Theme.current.appearance }

  // MARK: - Showing

  /// Opens on `tab`; `text` loads it fresh on that word or writing. A closed window opens beside
  /// the selection at `near`, or else the bubble; an open one stays where it is.
  func show(_ tab: Tab, text: String? = nil, near point: NSPoint? = nil) {
    let editable = text != nil && SelectionReplacer.editable
    if !isOpen { place(near: point) }
    self.tab = tab
    Tab.saved = tab
    pills.selected = tab.rawValue
    let fresh = pages[tab] == nil
    let web = page(tab, text: text, editable: editable)
    if let text, !fresh {
      // An open page takes a new word or writing in place.
      WebPages.shared.send(
        ["type": tab == .lookUp ? "look-up" : "improve", "text": text, "editable": editable], to: web)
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

  private func page(_ tab: Tab, text: String? = nil, editable: Bool = false) -> WKWebView {
    if let web = pages[tab] { return web }
    let web = WebPages.shared.make()
    web.load(URLRequest(url: tab.url(text: text, editable: editable)))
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
    let appearing = !panel.isVisible || closing
    closing = false
    NSApp.activate(ignoringOtherApps: true)
    panel.makeKeyAndOrderFront(nil)
    if appearing, let holder = panel.contentView { Pop.open(holder, from: grow) }
  }

  func close() {
    guard isOpen, let holder = panel.contentView else { return }
    closing = true
    Pop.close(holder, to: grow) { [weak self] in
      // Opened again while it shrank: it stays.
      guard let self, self.closing else { return }
      self.closing = false
      self.panel.orderOut(nil)
    }
  }

  // MARK: - Where it goes

  /// Beside a selection, or beside the bubble with its tail pointing at it, or where it was left.
  private func place(near point: NSPoint?) {
    let bubble = point == nil ? anchor?() : nil
    let middle = point ?? bubble.map { NSPoint(x: $0.midX, y: $0.midY) }
    guard let middle, let area = NSScreen.containing(middle)?.visibleFrame else {
      return setFrame(card, side: .none, growing: NSPoint(x: card.midX, y: card.maxY))
    }
    if let bubble {
      let size = NSSize(width: card.width + BubbleGlass.tail, height: min(card.height, area.height))
      var origin = Placement.beside(middle, size: size, in: area, gap: bubble.width / 2 - 2)
      // Hung from the bubble: the tail near the top, as a reply comes from the one who spoke.
      origin.y = min(max(middle.y - size.height + 40, area.minY), area.maxY - size.height)
      let frame = NSRect(origin: origin, size: size)
      setFrame(frame, side: middle.x < frame.midX ? .left : .right, growing: middle)
    } else {
      let origin = Placement.beside(middle, size: card.size, in: area)
      setFrame(NSRect(origin: origin, size: card.size), side: .none, growing: middle)
    }
  }

  /// The bubble moved while it's open: along with it, if it's pointing at it.
  func followBubble() {
    guard isOpen, glass.side != .none else { return }
    place(near: nil)
  }

  private func setFrame(_ frame: NSRect, side: TailSide, growing from: NSPoint) {
    placing = true
    glass.side = side
    glass.tailY = from.y - frame.minY
    panel.setFrame(frame, display: true)
    placing = false
    let local = NSPoint(x: from.x - frame.minX, y: from.y - frame.minY)
    grow = NSPoint(x: min(max(local.x, 0), frame.width), y: min(max(local.y, 0), frame.height))
  }

  // Moved or resized by hand. A move takes it away from the bubble, so the tail goes.
  func windowDidMove(_ notification: Notification) {
    guard !placing, panel.isVisible else { return }
    if glass.side != .none {
      var frame = panel.frame
      if glass.side == .left { frame.origin.x += BubbleGlass.tail }
      frame.size.width -= BubbleGlass.tail
      setFrame(frame, side: .none, growing: NSPoint(x: frame.midX, y: frame.maxY))
    }
    card = panel.frame
  }

  func windowDidResize(_ notification: Notification) {
    guard !placing, panel.isVisible else { return }
    var frame = panel.frame
    if glass.side != .none {
      if let bubble = anchor?() { glass.tailY = bubble.midY - frame.minY }
      if glass.side == .left { frame.origin.x += BubbleGlass.tail }
      frame.size.width -= BubbleGlass.tail
    }
    // Only the size: its own place stays where it was left.
    card = glass.side == .none ? frame : NSRect(origin: card.origin, size: frame.size)
  }

  /// Gone at once, keyboard and all: before Voca types into another app, nothing of it may still
  /// take the keys while it shrinks.
  func hideNow() {
    closing = false
    panel.resignKey()
    panel.orderOut(nil)
  }

  func toggle() { isOpen ? close() : show(tab) }

  @objc private func closeTapped() { close() }
  @objc private func expandTapped() { onExpand?() }

  /// Escape puts it away, like a popover.
  func cancelOperation(_ sender: Any?) { close() }
}
