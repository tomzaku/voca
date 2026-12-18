import AppKit
import WebKit

/// Every Voca page the app shows: one shared message channel (`window.webkit.messageHandlers.voca`)
/// and one rule for links, which open in the browser unless they're Voca's own.
@MainActor
final class WebPages: NSObject, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
  static let shared = WebPages()

  var onSignIn: (() -> Void)?
  var onPlan: ((PlanReport) -> Void)?
  /// One of Voca's own pages, asked for from another.
  var onOpenVoca: ((URL) -> Void)?
  /// Improved writing to put back in place of the selection it came from.
  var onReplace: ((String) -> Void)?
  private var pages: [WKWebView] = []
  private var sessionPages: [WKWebView] = []

  /// `followsSession`: reloaded when someone signs in or out. `wholeApp`: all of Voca, not a tool.
  func make(followsSession: Bool = true, wholeApp: Bool = false) -> WKWebView {
    let config = WKWebViewConfiguration()
    config.websiteDataStore = .default()
    config.userContentController.add(self, name: "voca")
    config.userContentController.addUserScript(Self.themeScript())
    if Config.appURL.host == "localhost" { config.userContentController.addUserScript(Self.consoleScript()) }
    config.preferences.isElementFullscreenEnabled = wholeApp
    config.mediaTypesRequiringUserActionForPlayback = []
    let web = WKWebView(frame: .zero, configuration: config)
    web.navigationDelegate = self
    web.uiDelegate = self
    // The window's own glass shows through the widget's transparent page.
    if !wholeApp { web.setValue(false, forKey: "drawsBackground") }
    web.allowsBackForwardNavigationGestures = wholeApp
    pages.append(web)
    if followsSession { sessionPages.append(web) }
    return web
  }

  /// A page that's finished with, which would otherwise be kept, playing whatever it was playing.
  func forget(_ web: WKWebView) {
    pages.removeAll { $0 === web }
    sessionPages.removeAll { $0 === web }
    web.load(URLRequest(url: URL(string: "about:blank")!))
  }

  /// Before any of Voca's own script: the theme it reads as it starts, and printing, which a web
  /// view has no `window.print` for.
  private static func themeScript() -> WKUserScript {
    WKUserScript(
      source: """
        try { localStorage.setItem('voca-theme', '\(Theme.shownName)') } catch {}
        window.print = () => window.webkit.messageHandlers.voca.postMessage({ type: 'print' });
        """,
      injectionTime: .atDocumentStart, forMainFrameOnly: true)
  }

  /// Development only: a page's warnings and errors in the app's log, where there's no console.
  private static func consoleScript() -> WKUserScript {
    WKUserScript(
      source: """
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
        open(url)
      }
    case "theme":
      // Voca's own light and dark switch. It's the app's theme, so every window follows.
      if let name = body["theme"] as? String, name != Theme.shownName,
        let theme = Theme(rawValue: name)
      {
        Theme.current = theme
      }
    case "print": message.webView.map(printPage)
    case "log": log.notice("page \(body["level"] as? String ?? "", privacy: .public): \(body["text"] as? String ?? "", privacy: .public)")
    case "replace":
      log.notice("Replace: asked by the page")
      if let text = body["text"] as? String, !text.isEmpty { onReplace?(text) }
    default: break
    }
  }

  // MARK: - Links

  /// Voca's own pages open in its window, the rest of the web in the browser.
  private func open(_ url: URL) {
    if url.host == Config.appURL.host, let onOpenVoca { onOpenVoca(url) } else { NSWorkspace.shared.open(url) }
  }

  func webView(
    _ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
    decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void
  ) {
    if action.shouldPerformDownload { return decisionHandler(.download) }
    guard let url = action.request.url, action.navigationType == .linkActivated,
      url.host != Config.appURL.host
    else { return decisionHandler(.allow) }
    NSWorkspace.shared.open(url)
    decisionHandler(.cancel)
  }

  /// `window.open` and `target=_blank`.
  func webView(
    _ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
    for action: WKNavigationAction, windowFeatures: WKWindowFeatures
  ) -> WKWebView? {
    if let url = action.request.url { open(url) }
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
