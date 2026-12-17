import Foundation

/// Where Voca's web app and its Supabase project live. build.sh writes both into Info.plist; the
/// environment variables cover `swift run` during development, where there is no Info.plist.
enum Config {
  static let appURL = URL(
    string: value(plist: "VocaAppURL", env: "VOCA_APP_URL") ?? "https://v.trile.site/")!
  static let supabaseURL = value(plist: "VocaSupabaseURL", env: "VOCA_SUPABASE_URL")
    .flatMap(URL.init(string:))

  static let authCallbackScheme = "vocamac"
  static let authCallback = "vocamac://auth-callback"

  /// A page of the web app, e.g. `page("widget", ["tab": "search"])`.
  static func page(_ path: String, _ query: [String: String] = [:], fragment: String? = nil)
    -> URL
  {
    var components = URLComponents(
      url: appURL.appendingPathComponent(path), resolvingAgainstBaseURL: false)!
    if !query.isEmpty {
      components.queryItems = query.sorted { $0.key < $1.key }
        .map { URLQueryItem(name: $0.key, value: $0.value) }
    }
    // Already percent-encoded (it's a URL's own fragment), so it mustn't be encoded again.
    components.percentEncodedFragment = fragment
    return components.url!
  }

  private static func value(plist: String, env: String) -> String? {
    let candidates = [
      ProcessInfo.processInfo.environment[env],
      Bundle.main.object(forInfoDictionaryKey: plist) as? String,
    ]
    return candidates.compactMap { $0 }.first { !$0.isEmpty && !$0.hasPrefix("__") }
  }
}
