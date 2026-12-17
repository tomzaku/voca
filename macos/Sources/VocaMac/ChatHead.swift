import AppKit
import VocaCore

/// Voca's round bubble on the screen edge: click it to open or close the window, drag it anywhere
/// and it snaps to the nearer side. Right-click to hide it; the menu bar icon brings it back.
@MainActor
final class ChatHead {
  static let size: CGFloat = 48
  private static let originKey = "bubbleOrigin"
  private static let shownKey = "bubbleShown"

  let panel: FloatingPanel
  private let view: HeadView

  var onClick: (() -> Void)? {
    get { view.onClick }
    set { view.onClick = newValue }
  }
  var menu: (() -> NSMenu)? {
    get { view.makeMenu }
    set { view.makeMenu = newValue }
  }

  /// The person's choice, on by default.
  static var isShown: Bool {
    get { UserDefaults.standard.object(forKey: shownKey) as? Bool ?? true }
    set { UserDefaults.standard.set(newValue, forKey: shownKey) }
  }

  static var hasBeenShown: Bool { UserDefaults.standard.string(forKey: originKey) != nil }

  init() {
    panel = FloatingPanel(
      contentRect: NSRect(x: 0, y: 0, width: Self.size, height: Self.size),
      resizable: false, titled: false)
    panel.backgroundColor = .clear
    panel.isOpaque = false
    panel.hasShadow = false
    // Above Voca's own window, which would otherwise cover it and take the click that closes it.
    panel.level = NSWindow.Level(rawValue: NSWindow.Level.floating.rawValue + 1)
    view = HeadView(frame: NSRect(x: 0, y: 0, width: Self.size, height: Self.size))
    view.wantsLayer = true
    panel.contentView = view
    view.onDrop = { [weak self] in self?.snap() }
  }

  var frame: NSRect { panel.frame }
  /// It was dragged somewhere new.
  var onMoved: (() -> Void)?

  func show() {
    let saved = UserDefaults.standard.string(forKey: Self.originKey).map(NSPointFromString)
    let area = NSScreen.main?.visibleFrame ?? .zero
    panel.setFrameOrigin(saved ?? NSPoint(x: area.maxX - Self.size - 8, y: area.midY))
    panel.orderFrontRegardless()
    snap()
  }

  func hide() { panel.orderOut(nil) }

  /// A hop, to say "this is me talking" as a message comes out of it.
  func hop() { Motion.hop(view) }

  private func snap() {
    guard let screen = NSScreen.screens.first(where: { $0.frame.intersects(frame) }) ?? .main
    else { return }
    let area = screen.visibleFrame
    var snapped = frame
    snapped.origin.x = frame.midX < area.midX ? area.minX + 8 : area.maxX - frame.width - 8
    snapped.origin.y = min(max(frame.minY, area.minY + 8), area.maxY - frame.height - 8)
    panel.setFrame(snapped, display: true, animate: true)
    UserDefaults.standard.set(NSStringFromPoint(snapped.origin), forKey: Self.originKey)
    // After the snap's animation, so what follows it goes to where it ends up.
    DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { [weak self] in self?.onMoved?() }
  }
}

/// The app icon, round, with a soft shadow; a click opens, a drag moves.
@MainActor
private final class HeadView: NSView {
  var onClick: (() -> Void)?
  var onDrop: (() -> Void)?
  var makeMenu: (() -> NSMenu)?
  private var grab: NSPoint?
  private var pressedAt = NSPoint.zero
  private var dragged = false

  // The first click counts even while Voca's window or another app has the keyboard.
  override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }

  override func draw(_ dirtyRect: NSRect) {
    let circle = bounds.insetBy(dx: 4, dy: 4)
    NSGraphicsContext.saveGraphicsState()
    let shadow = NSShadow()
    shadow.shadowColor = NSColor.black.withAlphaComponent(0.35)
    shadow.shadowOffset = NSSize(width: 0, height: -1.5)
    shadow.shadowBlurRadius = 4
    shadow.set()
    NSColor.black.setFill()
    NSBezierPath(ovalIn: circle).fill()
    NSGraphicsContext.restoreGraphicsState()
    NSGraphicsContext.saveGraphicsState()
    NSBezierPath(ovalIn: circle).addClip()
    // The icon's rounded square is 824 of its 1024 points: drawn larger so only the logo shows.
    NSApp.applicationIconImage.draw(in: circle.insetBy(dx: -circle.width * 0.12, dy: -circle.height * 0.12))
    NSGraphicsContext.restoreGraphicsState()
  }

  override func mouseDown(with event: NSEvent) {
    grab = event.locationInWindow
    pressedAt = NSEvent.mouseLocation
    dragged = false
  }

  override func mouseDragged(with event: NSEvent) {
    guard let grab, let window else { return }
    let screen = NSEvent.mouseLocation
    guard dragged || Gesture.isDrag(from: pressedAt, to: screen) else { return }
    window.setFrameOrigin(NSPoint(x: screen.x - grab.x, y: screen.y - grab.y))
    dragged = true
  }

  override func mouseUp(with event: NSEvent) {
    if dragged {
      onDrop?()
    } else {
      onClick?()
      Motion.shake(self)
    }
    grab = nil
  }

  override func rightMouseDown(with event: NSEvent) {
    guard let menu = makeMenu?() else { return }
    NSMenu.popUpContextMenu(menu, with: event, for: self)
  }
}
