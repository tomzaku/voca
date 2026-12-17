import AppKit
import AuthenticationServices
import WebKit

/// Signs in with Google through the system's login sheet (Google refuses sign-in inside an
/// app's own web view), then hands the session to Voca by loading a page with it in the
/// URL, which supabase-js stores for every window.
@MainActor
final class GoogleSignIn: NSObject, ASWebAuthenticationPresentationContextProviding {
  enum Failure: LocalizedError {
    case notConfigured, noSession(String?)
    var errorDescription: String? {
      switch self {
      case .notConfigured: "This build has no Supabase URL. Rebuild with build.sh."
      case .noSession(let reason): reason ?? "Google didn't return a session."
      }
    }
  }

  private var session: ASWebAuthenticationSession?

  /// Resolves to the URL fragment carrying the new session (`access_token=…&refresh_token=…`).
  func start(completion: @escaping (Result<String, Error>) -> Void) {
    guard let supabase = Config.supabaseURL else { return completion(.failure(Failure.notConfigured)) }
    var url = URLComponents(
      url: supabase.appendingPathComponent("auth/v1/authorize"), resolvingAgainstBaseURL: false)!
    url.queryItems = [
      URLQueryItem(name: "provider", value: "google"),
      URLQueryItem(name: "redirect_to", value: Config.authCallback),
    ]
    let session = ASWebAuthenticationSession(
      url: url.url!, callbackURLScheme: Config.authCallbackScheme
    ) { callback, error in
      DispatchQueue.main.async {
        self.session = nil
        if let error { return completion(.failure(error)) }
        let fragment = callback?.fragment ?? ""
        let params = URLComponents(string: "?" + fragment)?.queryItems ?? []
        if params.contains(where: { $0.name == "access_token" }) {
          completion(.success(fragment))
        } else {
          let reason = params.first { $0.name == "error_description" }?.value
          completion(.failure(Failure.noSession(reason)))
        }
      }
    }
    session.presentationContextProvider = self
    self.session = session
    NSApp.activate(ignoringOtherApps: true)
    session.start()
  }

  func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
    NSApp.windows.first { $0.isVisible && $0.canBecomeKey } ?? NSWindow()
  }

  /// Whether `web` has stored the session from `fragment` yet, i.e. supabase-js has read it.
  static func hasStored(fragment: String, in web: WKWebView, completion: @escaping (Bool) -> Void)
  {
    let token =
      URLComponents(string: "?" + fragment)?.queryItems?
      .first { $0.name == "access_token" }?.value ?? ""
    let literal = String(data: try! JSONEncoder().encode(token), encoding: .utf8)!
    let script = """
      Object.keys(localStorage).some(key => {
        if (!key.startsWith('sb-') || !key.endsWith('-auth-token')) return false;
        try { return JSON.parse(localStorage.getItem(key)).access_token === \(literal); }
        catch { return false; }
      })
      """
    web.evaluateJavaScript(script) { result, _ in
      MainActor.assumeIsolated { completion(result as? Bool ?? false) }
    }
  }
}
