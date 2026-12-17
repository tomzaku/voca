import AppKit
import VocaCore

/// The little popup by text just selected with the mouse in any app: Look up for a word, Improve
/// for a passage. It leaves the keyboard with that app, so typing over the selection still works,
/// and goes away on the next click, key or scroll.
@MainActor
final class SelectionPopup {
  private static let onKey = "selectionPopup"
  private static let askedKey = "selectionPopupAsked"
  /// Seconds after the mouse is let go to look for a selection: at once, then again for web and
  /// Electron apps, which only start answering after they're first asked.
  private static let looks = [0.2, 0.5, 0.8]
  private static let lifetime = 6.0

  /// The choice, the selected text, and where it was selected.
  var onPick: ((SelectedText.Action, String, NSPoint) -> Void)?

  private let panel: FloatingPanel
  private var monitors: [Any] = []
  private var watchesKeys = false
  private var pressedAt = NSPoint.zero
  private var work: Task<Void, Never>?
  /// The text last offered, until a plain click clears the selection: dragging a window about
  /// with text still selected in it isn't a new selection.
  private var offered: String?

  static private(set) var isOn: Bool {
    get { UserDefaults.standard.object(forKey: onKey) as? Bool ?? true }
    set { UserDefaults.standard.set(newValue, forKey: onKey) }
  }

  /// On, and allowed to read selections.
  var isWorking: Bool { Self.isOn && SelectionReader.canRead(prompt: false) }

  init() {
    panel = FloatingPanel(contentRect: .zero, resizable: false, titled: false)
    panel.takesKeyboard = false
    panel.backgroundColor = .clear
    panel.isOpaque = false
    panel.hasShadow = true
    panel.level = .popUpMenu
    applyTheme()
  }

  func applyTheme() { panel.appearance = Theme.current.appearance }

  /// `asking`: whether to ask for the permission; the welcome window explains it first.
  func start(asking: Bool = true) {
    guard Self.isOn, monitors.isEmpty else { return }
    // Once per version: an update loses the permission, and the popup would just stop.
    if UserDefaults.standard.string(forKey: Self.askedKey) != Updater.current {
      UserDefaults.standard.set(Updater.current, forKey: Self.askedKey)
      if asking { _ = SelectionReader.canRead(prompt: true) }
    }
    watch(.leftMouseDown) { [weak self] _ in
      self?.hide()
      self?.pressedAt = NSEvent.mouseLocation
    }
    watch(.leftMouseUp) { [weak self] event in self?.released(clicks: event.clickCount) }
    watch([.scrollWheel, .rightMouseDown]) { [weak self] _ in self?.hide() }
    watchKeys()
  }

  /// Other apps' keys reach only a watch set up with the permission already given.
  private func watchKeys() {
    guard !watchesKeys, SelectionReader.canRead(prompt: false) else { return }
    watchesKeys = true
    watch(.keyDown) { [weak self] _ in self?.hide() }
  }

  /// Turned on without the permission, it asks for it.
  func toggle() { set(!isWorking) }

  func set(_ on: Bool) {
    if !on {
      Self.isOn = false
      hide()
      monitors.forEach(NSEvent.removeMonitor)
      monitors = []
      watchesKeys = false
    } else {
      Self.isOn = true
      _ = SelectionReader.canRead(prompt: true)
      start()
    }
  }

  func hide() {
    work?.cancel()
    work = nil
    panel.orderOut(nil)
  }

  /// Only other apps' events: a selection inside Voca has Voca's own pages around it.
  private func watch(_ events: NSEvent.EventTypeMask, _ action: @escaping @MainActor (NSEvent) -> Void) {
    let monitor = NSEvent.addGlobalMonitorForEvents(matching: events) { event in
      MainActor.assumeIsolated { action(event) }
    }
    if let monitor { monitors.append(monitor) }
  }

  private func released(clicks: Int) {
    let point = NSEvent.mouseLocation
    guard Gesture.maySelect(from: pressedAt, to: point, clicks: clicks) else {
      offered = nil
      return
    }
    work?.cancel()
    work = Task { [weak self] in
      for wait in Self.looks {
        try? await Task.sleep(for: .seconds(wait))
        guard !Task.isCancelled else { return }
        guard let text = SelectionReader.glance(at: point) else { continue }
        guard let self, clicks >= 2 || text != self.offered else { return }
        return self.show(text, at: point)
      }
    }
  }

  func show(_ text: String, at point: NSPoint) {
    let actions = SelectedText.actions(for: text)
    watchKeys()
    guard !actions.isEmpty, let screen = NSScreen.containing(point) else { return }
    offered = text
    let pills = TabPills(
      actions.map { $0 == .lookUp ? ("Look up", Tab.lookUp.symbol) : ("Improve", Tab.write.symbol) })
    pills.selected = -1
    pills.onSelect = { [weak self] index in
      self?.hide()
      self?.onPick?(actions[index], text, point)
    }
    let glass = Tint.glass(cornerRadius: 18)
    pills.translatesAutoresizingMaskIntoConstraints = false
    glass.addSubview(pills)
    NSLayoutConstraint.activate([
      pills.topAnchor.constraint(equalTo: glass.topAnchor, constant: 4),
      pills.bottomAnchor.constraint(equalTo: glass.bottomAnchor, constant: -4),
      pills.leadingAnchor.constraint(equalTo: glass.leadingAnchor, constant: 4),
      pills.trailingAnchor.constraint(equalTo: glass.trailingAnchor, constant: -4),
    ])
    panel.contentView = glass
    let size = glass.fittingSize
    panel.setFrame(
      NSRect(origin: Placement.above(point, size: size, in: screen.visibleFrame), size: size),
      display: true)
    panel.orderFrontRegardless()
    work = Task { [weak self] in
      try? await Task.sleep(for: .seconds(Self.lifetime))
      guard let self, !Task.isCancelled else { return }
      // Still there while the pointer is on it.
      while self.panel.frame.contains(NSEvent.mouseLocation) {
        try? await Task.sleep(for: .seconds(1))
        guard !Task.isCancelled else { return }
      }
      self.hide()
    }
  }
}
