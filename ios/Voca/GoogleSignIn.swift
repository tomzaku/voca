import AuthenticationServices
import UIKit

/// Signs in with Google through the system's sign-in sheet (Google refuses sign-in inside an
/// app's own web view). The session comes back as a URL fragment, which the page is then loaded
/// with for supabase-js to store. The same flow as the Mac app's.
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
  private weak var anchor: UIWindow?

  /// Resolves to the URL fragment carrying the new session (`access_token=…&refresh_token=…`).
  func start(from anchor: UIWindow?, completion: @escaping (Result<String, Error>) -> Void) {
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
    self.anchor = anchor
    self.session = session
    session.start()
  }

  nonisolated func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
    MainActor.assumeIsolated { anchor ?? ASPresentationAnchor() }
  }

  /// Closing the sheet is a choice, not a failure.
  static func wasCancelled(_ error: Error) -> Bool {
    (error as? ASWebAuthenticationSessionError)?.code == .canceledLogin
  }
}
