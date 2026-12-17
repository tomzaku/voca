import AppKit
import WebKit

/// Every Voca page the app shows: one shared message channel (`window.webkit.messageHandlers.voca`)
/// and one rule for links, which open in the browser unless they're Voca's own.
@MainActor
final class WebPages: NSObject, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
  static let shared = WebPages()

  var onSignIn: (() -> Void)?
  var onPlan: ((PlanReport) -> Void)?
  private var pages: [WKWebView] = []
  private var sessionPages: [WKWebView] = []

  /// `followsSession`: reloaded when someone signs in or out.
  func make(followsSession: Bool = true) -> WKWebView {
    let config = WKWebViewConfiguration()
    config.websiteDataStore = .default()
    config.userContentController.add(self, name: "voca")
    config.userContentController.addUserScript(Self.themeScript())
    config.mediaTypesRequiringUserActionForPlayback = []
    let web = WKWebView(frame: .zero, configuration: config)
    web.navigationDelegate = self
    web.uiDelegate = self
    // The window's own glass shows through the widget's transparent page.
    web.setValue(false, forKey: "drawsBackground")
    web.allowsBackForwardNavigationGestures = false
    pages.append(web)
    if followsSession { sessionPages.append(web) }
    return web
  }

  /// Before any of Voca's own script: the theme it reads as it starts.
  private static func themeScript() -> WKUserScript {
    WKUserScript(
      source: "try { localStorage.setItem('voca-theme', '\(Theme.shownName)') } catch {}",
      injectionTime: .atDocumentStart, forMainFrameOnly: true)
  }

  /// A new theme: open pages switch now, and load in it from then on.
  func applyTheme() {
    for web in pages {
      let controller = web.configuration.userContentController
      controller.removeAllUserScripts()
      controller.addUserScript(Self.themeScript())
      send(["type": "theme", "theme": Theme.shownName], to: web)
    }
  }

  /// Every page that shows someone's own things, after a sign-in or sign-out, so each reads the new session.
  func reloadAll(except: WKWebView? = nil) {
    for web in sessionPages where web !== except { web.reload() }
  }

  /// Hands `detail` to a page as a `voca-mac` window event (macApp.ts's onMacMessage).
  func send(_ detail: [String: Any], to web: WKWebView) {
    guard let data = try? JSONSerialization.data(withJSONObject: detail),
      let json = String(data: data, encoding: .utf8)
    else { return }
    web.evaluateJavaScript(
      "window.dispatchEvent(new CustomEvent('voca-mac', { detail: \(json) }))")
  }

  // MARK: - From the pages

  func userContentController(
    _ controller: WKUserContentController, didReceive message: WKScriptMessage
  ) {
    guard let body = message.body as? [String: Any], let type = body["type"] as? String else {
      return
    }
    switch type {
    case "sign-in": onSignIn?()
    case "plan-today": PlanReport(body).map { onPlan?($0) }
    case "open":
      if let url = (body["url"] as? String).flatMap(URL.init(string:)) {
        NSWorkspace.shared.open(url)
      }
    default: break
    }
  }

  // MARK: - Links

  func webView(
    _ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
    decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void
  ) {
    guard let url = action.request.url, action.navigationType == .linkActivated,
      url.host != Config.appURL.host
    else { return decisionHandler(.allow) }
    NSWorkspace.shared.open(url)
    decisionHandler(.cancel)
  }

  /// `window.open` and `target=_blank`: the browser, not a window of this app.
  func webView(
    _ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
    for action: WKNavigationAction, windowFeatures: WKWindowFeatures
  ) -> WKWebView? {
    if let url = action.request.url { NSWorkspace.shared.open(url) }
    return nil
  }

  /// The microphone, for speaking practice: asked once by macOS, not again by every page.
  func webView(
    _ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin,
    initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType,
    decisionHandler: @escaping @MainActor (WKPermissionDecision) -> Void
  ) {
    decisionHandler(origin.host == Config.appURL.host ? .grant : .prompt)
  }
}
