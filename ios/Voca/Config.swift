import Foundation

/// Where Voca's web app and its Supabase project live. build.sh writes both into the build
/// settings, and Info.plist hands them to the app.
enum Config {
  static let appURL = URL(string: value("VocaAppURL") ?? "https://v.trile.site/")!
  static let supabaseURL = value("VocaSupabaseURL").flatMap(URL.init(string:))

  /// The Mac app's callback, which Supabase already allows. The system's sign-in sheet catches
  /// it before anything else could, so two apps sharing it never see each other's.
  static let authCallbackScheme = "vocamac"
  static let authCallback = "vocamac://auth-callback"

  static var isLocal: Bool { appURL.host == "localhost" || appURL.host?.hasPrefix("192.168.") == true }

  /// A page of the web app, e.g. `page("history", ["tab": "struggling"])`.
  static func page(_ path: String, _ query: [String: String] = [:], fragment: String? = nil)
    -> URL
  {
    var components = URLComponents(
      url: path.isEmpty ? appURL : appURL.appendingPathComponent(path),
      resolvingAgainstBaseURL: false)!
    if !query.isEmpty {
      components.queryItems = query.sorted { $0.key < $1.key }
        .map { URLQueryItem(name: $0.key, value: $0.value) }
    }
    // Already percent-encoded (it's a URL's own fragment), so it mustn't be encoded again.
    components.percentEncodedFragment = fragment
    return components.url!
  }

  private static func value(_ key: String) -> String? {
    (Bundle.main.object(forInfoDictionaryKey: key) as? String)
      .flatMap { $0.isEmpty ? nil : $0 }
  }
}
