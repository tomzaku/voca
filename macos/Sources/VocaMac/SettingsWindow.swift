import AppKit
import SwiftUI

/// The settings as the window shows them. Each lives with what it controls; the menu bar changes
/// some of them too, so this reads them all again whenever one changes.
@MainActor
final class SettingsModel: ObservableObject {
  @Published var theme = Theme.system { didSet { write { Theme.current = theme } } }
  @Published var bubble = true { didSet { write { onBubble?(bubble) } } }
  @Published var popup = true { didSet { write { onPopup?(popup) } } }
  @Published var reminder = true { didSet { write { onReminder?(reminder) } } }
  @Published var automatic = true { didSet { write { Updater.automatic = automatic } } }
  @Published private(set) var canRead = false
  @Published private(set) var update = Updater.State.idle
  @Published private(set) var lastChecked: Date?

  var onBubble: ((Bool) -> Void)?
  var onPopup: ((Bool) -> Void)?
  var onReminder: ((Bool) -> Void)?

  let updates = Updater.shared.isOn
  private var reading = false

  /// Reading a setting back mustn't count as choosing it.
  private func write(_ change: () -> Void) {
    if !reading { change() }
  }

  func refresh() {
    reading = true
    defer { reading = false }
    // Only what changed: publishing the same value again redraws the form, over and over.
    if theme != Theme.current { theme = Theme.current }
    if bubble != ChatHead.isShown { bubble = ChatHead.isShown }
    if popup != SelectionPopup.isOn { popup = SelectionPopup.isOn }
    if reminder != PlanReminder.isOn { reminder = PlanReminder.isOn }
    if automatic != Updater.automatic { automatic = Updater.automatic }
    let allowed = SelectionReader.canRead(prompt: false)
    if canRead != allowed { canRead = allowed }
    if update != Updater.shared.state { update = Updater.shared.state }
    if lastChecked != Updater.shared.lastChecked { lastChecked = Updater.shared.lastChecked }
  }

  static func openAccessibility() {
    NSWorkspace.shared.open(
      URL(string: "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility")!)
  }
}

/// An ordinary window, made the first time it's asked for.
@MainActor
final class SettingsWindow {
  let model = SettingsModel()
  private var window: NSWindow?
  private var timer: Timer?

  func show() {
    model.refresh()
    let window = window ?? make()
    self.window = window
    window.appearance = Theme.current.appearance
    if !window.isVisible { window.center() }
    NSApp.activate(ignoringOtherApps: true)
    window.makeKeyAndOrderFront(nil)
    // The Accessibility permission changes in System Settings, which tells nobody.
    timer?.invalidate()
    timer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] timer in
      MainActor.assumeIsolated {
        guard let self, self.window?.isVisible == true else { return timer.invalidate() }
        self.model.refresh()
      }
    }
  }

  var isOpen: Bool { window?.isVisible == true }

  func applyTheme() { window?.appearance = Theme.current.appearance }

  private func make() -> NSWindow {
    let window = NSWindow(contentViewController: NSHostingController(rootView: SettingsView(model: model)))
    window.title = "Voca Settings"
    window.styleMask = [.titled, .closable]
    window.isReleasedWhenClosed = false
    return window
  }
}
