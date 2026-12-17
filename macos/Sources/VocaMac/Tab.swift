import Foundation

/// The window's tabs, each one Voca page.
enum Tab: Int, CaseIterable {
  case lookUp, write, practice

  var title: String {
    switch self {
    case .lookUp: "Look up"
    case .write: "Write"
    case .practice: "Practice"
    }
  }

  var symbol: String {
    switch self {
    case .lookUp: "magnifyingglass"
    case .write: "pencil.line"
    case .practice: "rectangle.stack"
    }
  }

  /// `text`: a word to look up, or writing to improve.
  func url(text: String? = nil) -> URL {
    switch self {
    case .lookUp:
      var query = ["only": "1", "tab": "search"]
      if let text { query["q"] = text }
      return Config.page("widget", query)
    case .write:
      guard let text else { return Config.page("app/write") }
      return Config.page("app/write", ["text": text, "autoAnswer": "true"])
    case .practice:
      return Config.page("widget")
    }
  }

  static var saved: Tab {
    get { Tab(rawValue: UserDefaults.standard.integer(forKey: "tab")) ?? .lookUp }
    set { UserDefaults.standard.set(newValue.rawValue, forKey: "tab") }
  }
}
