import Foundation

/// Voca's releases share a GitHub repository with Dreamer Notes', told apart by their tags:
/// `voca-v2026.12.17`, `voca-v2026.12.17.2`.
public enum Versions {
  public static let tagPrefix = "voca-v"

  /// The version a release tag names, or nil for another app's release.
  public static func version(fromTag tag: String) -> String? {
    guard tag.hasPrefix(tagPrefix) else { return nil }
    let version = String(tag.dropFirst(tagPrefix.count))
    return version.isEmpty ? nil : version
  }

  /// Is `version` later than `other`? Both are dates with an optional count: 2026.12.16.4.
  public static func isNewer(_ version: String, than other: String) -> Bool {
    let parts = { (text: String) in text.split(separator: ".").map { Int($0) ?? 0 } }
    let (a, b) = (parts(version), parts(other))
    for index in 0..<max(a.count, b.count) {
      let (x, y) = (index < a.count ? a[index] : 0, index < b.count ? b[index] : 0)
      if x != y { return x > y }
    }
    return false
  }
}
