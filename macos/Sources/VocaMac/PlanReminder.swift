import AppKit
import VocaCore
import WebKit

/// What Voca says about today's plan (WidgetPlanReport.tsx), in the learner's language.
struct PlanReport {
  let done: Bool
  let title, body, action: String

  init?(_ message: [String: Any]) {
    guard let done = message["done"] as? Bool, let title = message["title"] as? String else {
      return nil
    }
    self.done = done
    self.title = title
    body = message["body"] as? String ?? ""
    action = message["action"] as? String ?? ""
  }
}

/// A friendly message at 8:00 and 14:00 while today's plan isn't finished. It stays, over every
/// app, until its close button is clicked.
@MainActor
final class PlanReminder {
  private static let onKey = "planReminder"
  private static let settledKey = "planReminderSettled"
  /// Seconds a page gets to answer before it's asked again.
  private static let patience = 60.0
  private static let width: CGFloat = 360

  /// Its Start button.
  var onStart: (() -> Void)?
  /// Where to sit beside: the bubble, when it's out.
  var anchor: (() -> NSRect?)?

  private let panel: FloatingPanel
  private var page: WKWebView?
  private var timer: Timer?
  private var asked: (slot: String, at: Date)?
  private var showing: String?

  static private(set) var isOn: Bool {
    get { UserDefaults.standard.object(forKey: onKey) as? Bool ?? true }
    set { UserDefaults.standard.set(newValue, forKey: onKey) }
  }

  /// The last reminder closed, or not needed. One still up isn't, so it's back after a restart.
  private var settled: String? {
    get { UserDefaults.standard.string(forKey: Self.settledKey) }
    set { UserDefaults.standard.set(newValue, forKey: Self.settledKey) }
  }

  init() {
    panel = FloatingPanel(contentRect: .zero, resizable: false, titled: false)
    panel.takesKeyboard = false
    panel.backgroundColor = .clear
    panel.isOpaque = false
    panel.hasShadow = true
    panel.isMovableByWindowBackground = true
    // Over Voca's own window too.
    panel.level = NSWindow.Level(rawValue: NSWindow.Level.floating.rawValue + 1)
    applyTheme()
  }

  func applyTheme() { panel.appearance = Theme.current.appearance }

  func start() {
    WebPages.shared.onPlan = { [weak self] report in self?.answered(report) }
    // A look at the clock each minute, rather than a timer for 8:00, which a sleeping Mac misses.
    let timer = Timer(timeInterval: 60, repeats: true) { [weak self] _ in
      MainActor.assumeIsolated { self?.check() }
    }
    timer.tolerance = 10
    RunLoop.main.add(timer, forMode: .common)
    self.timer = timer
    check()
  }

  func toggle() { set(!Self.isOn) }

  func set(_ on: Bool) {
    Self.isOn = on
    if on {
      check()
    } else {
      panel.orderOut(nil)
      showing = nil
      asked = nil
    }
  }

  private func check() {
    guard Self.isOn, let slot = ReminderTimes.current(at: Date()), slot != settled, slot != showing
    else { return }
    if let asked, asked.slot == slot, Date().timeIntervalSince(asked.at) < Self.patience { return }
    asked = (slot, Date())
    let page = page ?? WebPages.shared.make()
    self.page = page
    page.load(URLRequest(url: Config.page("widget", ["only": "1", "view": "plan"])))
  }

  private func answered(_ report: PlanReport) {
    // Pages also answer when a sign-in reloads them.
    guard let slot = asked?.slot else { return }
    asked = nil
    if report.done && !panel.isVisible {
      settled = slot
      return
    }
    showing = slot
    show(report)
  }

  @objc private func closeTapped() {
    panel.orderOut(nil)
    settled = showing ?? settled
    showing = nil
  }

  // MARK: - The message

  private func show(_ report: PlanReport) {
    let wasVisible = panel.isVisible
    let content = makeContent(report)
    panel.contentView = content
    let size = content.fittingSize
    var origin = panel.frame.origin
    if !wasVisible { origin = place(size) }
    panel.setFrame(NSRect(origin: origin, size: size), display: true)
    panel.orderFrontRegardless()
  }

  /// Beside the bubble, as if it spoke; without one, the top corner, like a notification.
  private func place(_ size: NSSize) -> NSPoint {
    if let bubble = anchor?() {
      let middle = NSPoint(x: bubble.midX, y: bubble.midY)
      if let area = NSScreen.containing(middle)?.visibleFrame {
        return Placement.beside(middle, size: size, in: area, gap: bubble.width / 2 + 6)
      }
    }
    let area = NSScreen.main?.visibleFrame ?? .zero
    return NSPoint(x: area.maxX - size.width - 12, y: area.maxY - size.height - 12)
  }

  private func makeContent(_ report: PlanReport) -> NSView {
    let icon = NSImageView(image: NSApp.applicationIconImage)
    let title = NSTextField(wrappingLabelWithString: report.title)
    title.font = .systemFont(ofSize: 13.5, weight: .semibold)
    let body = NSTextField(wrappingLabelWithString: report.body)
    body.font = .systemFont(ofSize: 12.5)
    body.textColor = .secondaryLabelColor
    body.isHidden = report.body.isEmpty
    for label in [title, body] { label.isSelectable = false }
    let start = TabPills([(report.action, "play.fill")])
    // Filled, like a chosen tab, so it reads as the button.
    start.selected = 0
    start.onSelect = { [weak self] _ in self?.onStart?() }
    let text = NSStackView(views: [title, body])
    text.orientation = .vertical
    text.alignment = .leading
    text.spacing = 4
    let close = FirstClickButton(
      image: NSImage(systemSymbolName: "xmark", accessibilityDescription: "Close")!,
      target: self, action: #selector(closeTapped))
    close.isBordered = false
    close.contentTintColor = .secondaryLabelColor
    let glass = Tint.glass(cornerRadius: 14)
    let startable = !report.done && !report.action.isEmpty
    for view in [icon, text, close] + (startable ? [start] : []) as [NSView] {
      view.translatesAutoresizingMaskIntoConstraints = false
      glass.addSubview(view)
    }
    NSLayoutConstraint.activate([
      glass.widthAnchor.constraint(equalToConstant: Self.width),
      icon.topAnchor.constraint(equalTo: glass.topAnchor, constant: 12),
      icon.leadingAnchor.constraint(equalTo: glass.leadingAnchor, constant: 12),
      icon.widthAnchor.constraint(equalToConstant: 36),
      icon.heightAnchor.constraint(equalToConstant: 36),
      text.topAnchor.constraint(equalTo: glass.topAnchor, constant: 14),
      text.leadingAnchor.constraint(equalTo: icon.trailingAnchor, constant: 10),
      text.trailingAnchor.constraint(equalTo: close.leadingAnchor, constant: -6),
      glass.bottomAnchor.constraint(greaterThanOrEqualTo: icon.bottomAnchor, constant: 12),
      close.topAnchor.constraint(equalTo: glass.topAnchor, constant: 8),
      close.trailingAnchor.constraint(equalTo: glass.trailingAnchor, constant: -8),
      close.widthAnchor.constraint(equalToConstant: 24),
      close.heightAnchor.constraint(equalToConstant: 24),
    ])
    if startable {
      NSLayoutConstraint.activate([
        start.topAnchor.constraint(equalTo: text.bottomAnchor, constant: 10),
        start.trailingAnchor.constraint(equalTo: glass.trailingAnchor, constant: -12),
        start.bottomAnchor.constraint(equalTo: glass.bottomAnchor, constant: -12),
      ])
    } else {
      text.bottomAnchor.constraint(equalTo: glass.bottomAnchor, constant: -14).isActive = true
    }
    let textWidth = Self.width - 12 - 36 - 10 - 6 - 24 - 8
    for label in [title, body] { label.preferredMaxLayoutWidth = textWidth }
    return glass
  }
}

/// The message never takes the keyboard, so a click on it is always a first one.
private final class FirstClickButton: NSButton {
  override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
}
