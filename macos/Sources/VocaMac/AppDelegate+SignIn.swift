import AppKit
import WebKit

/// Signing in with Google, which refuses its own page inside an app's web view: the system's
/// sign-in sheet gets the session, then a Voca page is loaded with it for supabase-js to store.
extension AppDelegate {
  private static let hasSession = """
    Object.keys(localStorage).some(key => key.startsWith('sb-') && key.endsWith('-auth-token'))
    """

  func signIn() {
    google.start { [weak self] result in
      switch result {
      case .success(let fragment): self?.handOff(fragment)
      case .failure(let error):
        // Closing the sheet is a choice, not a failure.
        if (error as NSError).code != 1 { Self.alert("Couldn't sign in", error.localizedDescription) }
      }
    }
  }

  /// Only Voca's own keys go, so the speech models and settings stay downloaded.
  @objc func signOut() {
    let script = """
      Object.keys(localStorage).filter(key => key.startsWith('sb-'))
        .forEach(key => localStorage.removeItem(key)); true
      """
    window.home.evaluateJavaScript(script) { [weak self] _, _ in
      MainActor.assumeIsolated {
        self?.signedIn = false
        WebPages.shared.reloadAll()
      }
    }
  }

  func refreshSignedIn() {
    window.home.evaluateJavaScript(Self.hasSession) { [weak self] result, _ in
      MainActor.assumeIsolated { self?.signedIn = result as? Bool ?? false }
    }
  }

  private func handOff(_ fragment: String) {
    // A fresh query makes this a real page load: the same page with only a new `#` is a jump
    // within it, and supabase-js would never read the session.
    let url = Config.page(
      "widget", ["only": "1", "tab": "search", "signin": UUID().uuidString], fragment: fragment)
    // The welcome window carries on with its other steps, and the full one shows it itself.
    if !welcome.isOpen && !main.isOpen { window.show(.lookUp) }
    window.home.load(URLRequest(url: url))
    waitForSession(fragment, attempts: 40)
  }

  private func waitForSession(_ fragment: String, attempts: Int) {
    GoogleSignIn.hasStored(fragment: fragment, in: window.home) { [weak self] stored in
      guard let self else { return }
      if stored {
        self.signedIn = true
        WebPages.shared.reloadAll(except: self.window.home)
      } else if attempts > 1 {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
          self.waitForSession(fragment, attempts: attempts - 1)
        }
      }
    }
  }
}
