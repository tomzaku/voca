import AppKit

/// The window's theme, and the Voca pages' in it: macOS's own (the default), or always light or
/// dark. The pages get it through Voca's stored theme, so they open in it without a flash.
enum Theme: String, CaseIterable {
  case system, light, dark

  private static let key = "theme"
  /// Posted after the shown theme changes, by a choice or by macOS with System chosen.
  static let didChange = Notification.Name("VocaThemeDidChange")

  static var current: Theme {
    get { UserDefaults.standard.string(forKey: key).flatMap(Theme.init) ?? .system }
    set {
      UserDefaults.standard.set(newValue.rawValue, forKey: key)
      NotificationCenter.default.post(name: didChange, object: nil)
    }
  }

  var title: String {
    switch self {
    case .system: "System"
    case .light: "Light"
    case .dark: "Dark"
    }
  }

  /// What the window shows: nil follows macOS.
  var appearance: NSAppearance? {
    switch self {
    case .system: nil
    case .light: NSAppearance(named: .aqua)
    case .dark: NSAppearance(named: .darkAqua)
    }
  }

  /// Voca's own theme name for what's shown now.
  @MainActor static var shownName: String {
    switch current {
    case .light: return "light"
    case .dark: return "dark"
    case .system:
      let dark = NSApp.effectiveAppearance.bestMatch(from: [.aqua, .darkAqua]) == .darkAqua
      return dark ? "dark" : "light"
    }
  }
}
