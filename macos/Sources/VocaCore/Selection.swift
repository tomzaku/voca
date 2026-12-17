import Foundation

/// What to do with text someone had selected when they pressed a shortcut.
public enum SelectedText {
  /// Longest text the look-up takes: a phrase, not a paragraph.
  public static let lookUpLimit = 60

  /// Trimmed, or nil when there's nothing to use.
  public static func cleaned(_ text: String?) -> String? {
    let trimmed = text?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
    return trimmed.isEmpty ? nil : trimmed
  }

  /// Short selections are looked up as words; anything longer is writing to improve.
  public static func isWord(_ text: String) -> Bool {
    text.count <= lookUpLimit && !text.contains("\n")
  }
}
