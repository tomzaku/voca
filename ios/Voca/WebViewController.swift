import UIKit
import WebKit

/// All of Voca in one web view. The page pads itself for the notch and home indicator
/// (viewport-fit=cover), so the view goes edge to edge and the system's own insets are off.
@MainActor
final class WebViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate,
  WKUIDelegate
{
  private var web: WKWebView!
  private let google = GoogleSignIn()
  /// The page's theme, which the status bar and the view's background follow.
  private var theme: UIUserInterfaceStyle = .light
  /// Whether Voca itself has ever shown here, as opposed to the offline page.
  private var hasShownVoca = false

  override func loadView() {
    let config = WKWebViewConfiguration()
    config.websiteDataStore = .default()
    config.allowsInlineMediaPlayback = true
    config.mediaTypesRequiringUserActionForPlayback = []
    // A weak hop: the content controller keeps its handlers, and this controller keeps the view.
    config.userContentController.add(WeakHandler(self), name: "voca")
    config.userContentController.addUserScript(Self.appScript)
    #if DEBUG
      config.userContentController.addUserScript(Self.consoleScript)
    #endif

    let web = WKWebView(frame: .zero, configuration: config)
    web.navigationDelegate = self
    web.uiDelegate = self
    web.allowsBackForwardNavigationGestures = true
    web.scrollView.contentInsetAdjustmentBehavior = .never
    // Voca's dark background until the page has painted, rather than a white flash.
    web.isOpaque = false
    web.backgroundColor = UIColor(red: 0x0D / 255, green: 0x11 / 255, blue: 0x20 / 255, alpha: 1)
    #if DEBUG
      if #available(iOS 16.4, *) { web.isInspectable = true }
    #endif
    self.web = web
    view = web
  }

  override func viewDidLoad() {
    super.viewDidLoad()
    web.load(URLRequest(url: Config.appURL))
  }

  override var preferredStatusBarStyle: UIStatusBarStyle {
    theme == .dark ? .lightContent : .darkContent
  }

  // MARK: - Scripts

  /// Before any of Voca's own script: which app this is (only the Mac app can paste writing
  /// back), and printing, which an iOS web view has no `window.print` for. After the page has
  /// loaded, its theme, which Voca only reports when it changes.
  private static let appScript = WKUserScript(
    source: """
      window.vocaApp = { platform: 'ios' };
      window.print = () => window.webkit.messageHandlers.voca.postMessage({ type: 'print' });
      document.addEventListener('DOMContentLoaded', () => {
        const theme = document.documentElement.getAttribute('data-theme');
        window.webkit.messageHandlers.voca.postMessage({ type: 'theme', theme });
      });
      """,
    injectionTime: .atDocumentStart, forMainFrameOnly: true)

  /// Debug builds only: a page's warnings and errors, and uncaught ones, in Xcode's console.
  private static let consoleScript = WKUserScript(
    source: """
      const report = (level, text) => {
        try { window.webkit.messageHandlers.voca.postMessage({ type: 'log', level, text: String(text).slice(0, 500) }); } catch {}
      };
      window.addEventListener('error', (e) => report('uncaught', e.message));
      window.addEventListener('unhandledrejection', (e) => report('uncaught', e.reason?.message ?? e.reason));
      for (const level of ['warn', 'error']) {
        const original = console[level].bind(console);
        console[level] = (...args) => {
          original(...args);
          try {
            const text = args.map((a) => a instanceof Error ? a.message : typeof a === 'string' ? a : JSON.stringify(a)).join(' ');
            window.webkit.messageHandlers.voca.postMessage({ type: 'log', level, text: text.slice(0, 500) });
          } catch {}
        };
      }
      """,
    injectionTime: .atDocumentStart, forMainFrameOnly: true)

  // MARK: - From the page

  func userContentController(
    _ controller: WKUserContentController, didReceive message: WKScriptMessage
  ) {
    guard let body = message.body as? [String: Any], let type = body["type"] as? String else {
      return
    }
    switch type {
    case "sign-in": signIn()
    case "open":
      if let url = (body["url"] as? String).flatMap(URL.init(string:)) { open(url) }
    case "theme":
      if let name = body["theme"] as? String { show(theme: name == "dark" ? .dark : .light) }
    case "print": printPage()
    case "retry": web.load(URLRequest(url: Config.appURL))
    case "log":
      NSLog("page %@: %@", body["level"] as? String ?? "", body["text"] as? String ?? "")
    // "plan-today" is for the Mac app's reminder bubble; "replace" pastes into another Mac app.
    default: break
    }
  }

  private func show(theme: UIUserInterfaceStyle) {
    guard theme != self.theme else { return }
    self.theme = theme
    overrideUserInterfaceStyle = theme
    setNeedsStatusBarAppearanceUpdate()
  }

  // MARK: - Signing in

  private func signIn() {
    google.start(from: view.window) { [weak self] result in
      switch result {
      case .success(let fragment):
        // A fresh query makes this a real page load: the same page with only a new `#` is a
        // jump within it, and supabase-js would never read the session.
        self?.web.load(
          URLRequest(url: Config.page("", ["signin": UUID().uuidString], fragment: fragment)))
      case .failure(let error):
        if !GoogleSignIn.wasCancelled(error) {
          self?.alert("Couldn't sign in", error.localizedDescription)
        }
      }
    }
  }

  // MARK: - Links

  private func isVoca(_ url: URL) -> Bool { url.host == Config.appURL.host }

  /// Voca's own pages open here, the rest of the web in Safari (or the app it belongs to).
  private func open(_ url: URL) {
    if isVoca(url) { web.load(URLRequest(url: url)) } else { UIApplication.shared.open(url) }
  }

  func webView(
    _ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
    decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void
  ) {
    if action.shouldPerformDownload { return decisionHandler(.download) }
    guard let url = action.request.url else { return decisionHandler(.allow) }
    // mailto:, tel:, and the App Store belong to other apps.
    if !["http", "https", "about", "blob", "data"].contains(url.scheme ?? "") {
      UIApplication.shared.open(url)
      return decisionHandler(.cancel)
    }
    if action.navigationType == .linkActivated, !isVoca(url),
      action.targetFrame?.isMainFrame != false
    {
      UIApplication.shared.open(url)
      return decisionHandler(.cancel)
    }
    decisionHandler(.allow)
  }

  /// `window.open` and `target=_blank`.
  func webView(
    _ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
    for action: WKNavigationAction, windowFeatures: WKWindowFeatures
  ) -> WKWebView? {
    if let url = action.request.url { open(url) }
    return nil
  }

  /// The microphone, for speaking practice: asked once by iOS, not again by every page.
  func webView(
    _ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin,
    initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType,
    decisionHandler: @escaping @MainActor (WKPermissionDecision) -> Void
  ) {
    decisionHandler(origin.host == Config.appURL.host ? .grant : .prompt)
  }

  /// Debug builds trust `npm run dev:phone`'s self-signed certificate, and only on a local
  /// address: the microphone needs HTTPS, and there's no real certificate for a LAN IP.
  func webView(
    _ webView: WKWebView, didReceive challenge: URLAuthenticationChallenge,
    completionHandler: @escaping @MainActor (URLSession.AuthChallengeDisposition, URLCredential?) -> Void
  ) {
    #if DEBUG
      let space = challenge.protectionSpace
      if space.authenticationMethod == NSURLAuthenticationMethodServerTrust,
        space.host == Config.appURL.host, Self.isLocalAddress(space.host),
        let trust = space.serverTrust
      {
        return completionHandler(.useCredential, URLCredential(trust: trust))
      }
    #endif
    completionHandler(.performDefaultHandling, nil)
  }

  private static func isLocalAddress(_ host: String) -> Bool {
    host == "localhost" || host.hasSuffix(".local") || host.hasPrefix("192.168.")
      || host.hasPrefix("10.") || host.hasPrefix("172.")
  }

  // MARK: - When things go wrong

  /// iOS ends a web view's process when memory runs short (the speech models are large), which
  /// leaves a blank screen until something reloads it.
  func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
    webView.reload()
  }

  func webView(_ webView: WKWebView, didCommit navigation: WKNavigation!) {
    if webView.url.map(isVoca) == true { hasShownVoca = true }
  }

  /// Offline at launch, before the page has ever loaded: a way back instead of a blank screen.
  func webView(
    _ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!,
    withError error: Error
  ) {
    let code = (error as NSError).code
    // Cancelled: a link opened elsewhere, or a newer load replaced this one.
    guard code != NSURLErrorCancelled, code != 102 else { return }
    // Once Voca has loaded, it copes with being offline itself.
    guard !hasShownVoca else { return }
    webView.loadHTMLString(Self.offlinePage(error.localizedDescription), baseURL: nil)
  }

  private static func offlinePage(_ reason: String) -> String {
    let reason = reason.replacingOccurrences(of: "<", with: "&lt;")
    return """
      <!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
      <style>
        body { margin: 0; height: 100vh; display: grid; place-content: center; gap: 12px;
          text-align: center; font: 17px -apple-system, sans-serif; background: #0d1120; color: #e6e8f0; }
        p { margin: 0 32px; opacity: .7; }
        button { margin-top: 8px; font: inherit; padding: 10px 24px; border: 0; border-radius: 12px;
          background: #22d3ee; color: #0d1120; font-weight: 600; }
      </style>
      <h2 style="margin:0">Can't reach Voca</h2>
      <p>\(reason)</p>
      <button onclick="window.webkit.messageHandlers.voca.postMessage({ type: 'retry' })">Try again</button>
      """
  }

  private func printPage() {
    let printer = UIPrintInteractionController.shared
    let info = UIPrintInfo.printInfo()
    info.jobName = web.title ?? "Voca"
    printer.printInfo = info
    printer.printFormatter = web.viewPrintFormatter()
    printer.present(animated: true)
  }

  private func alert(_ title: String, _ message: String) {
    let alert = UIAlertController(title: title, message: message, preferredStyle: .alert)
    alert.addAction(UIAlertAction(title: "OK", style: .default))
    present(alert, animated: true)
  }
}

/// Lets the web view's content controller hold the message handler without keeping it alive.
@MainActor
private final class WeakHandler: NSObject, WKScriptMessageHandler {
  weak var target: WKScriptMessageHandler?
  init(_ target: WKScriptMessageHandler) { self.target = target }

  func userContentController(
    _ controller: WKUserContentController, didReceive message: WKScriptMessage
  ) {
    target?.userContentController(controller, didReceive: message)
  }
}
