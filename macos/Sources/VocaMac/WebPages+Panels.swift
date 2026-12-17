import AppKit
import WebKit

/// What a browser does for a page and a web view leaves to its app: dialogs, files, printing.
extension WebPages: WKDownloadDelegate {
  // MARK: - Dialogs

  func webView(
    _ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
    initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping @MainActor () -> Void
  ) {
    ask(message, cancellable: false, in: webView) { _ in completionHandler() }
  }

  /// Without this, every "Delete this?" is answered no, with nothing shown.
  func webView(
    _ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
    initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping @MainActor (Bool) -> Void
  ) {
    ask(message, cancellable: true, in: webView, then: completionHandler)
  }

  private func ask(
    _ message: String, cancellable: Bool, in web: WKWebView,
    then answer: @escaping @MainActor (Bool) -> Void
  ) {
    let alert = NSAlert()
    alert.messageText = message
    alert.addButton(withTitle: "OK")
    if cancellable { alert.addButton(withTitle: "Cancel") }
    guard let window = web.window else { return answer(alert.runModal() == .alertFirstButtonReturn) }
    alert.beginSheetModal(for: window) { response in
      answer(response == .alertFirstButtonReturn)
    }
  }

  // MARK: - Files

  func webView(
    _ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters,
    initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping @MainActor ([URL]?) -> Void
  ) {
    let panel = NSOpenPanel()
    panel.allowsMultipleSelection = parameters.allowsMultipleSelection
    panel.canChooseDirectories = parameters.allowsDirectories
    let done = { (response: NSApplication.ModalResponse) in
      completionHandler(response == .OK ? panel.urls : nil)
    }
    if let window = webView.window {
      panel.beginSheetModal(for: window, completionHandler: done)
    } else {
      done(panel.runModal())
    }
  }

  func webView(
    _ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload
  ) {
    download.delegate = self
  }

  func download(
    _ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String,
    completionHandler: @escaping @MainActor (URL?) -> Void
  ) {
    let panel = NSSavePanel()
    panel.nameFieldStringValue = suggestedFilename
    let done = { (answer: NSApplication.ModalResponse) in
      guard answer == .OK, let url = panel.url else { return completionHandler(nil) }
      // The panel has asked about replacing it; WebKit refuses to write over a file.
      try? FileManager.default.removeItem(at: url)
      completionHandler(url)
    }
    if let window = download.webView?.window {
      panel.beginSheetModal(for: window, completionHandler: done)
    } else {
      done(panel.runModal())
    }
  }

  // MARK: - Printing

  func printPage(_ web: WKWebView) {
    guard let window = web.window else { return }
    let operation = web.printOperation(with: .shared)
    // WebKit draws nothing into a view with no size.
    operation.view?.frame = web.bounds
    operation.runModal(for: window, delegate: nil, didRun: nil, contextInfo: nil)
  }

  // MARK: - Trouble

  /// Voca can't be reached: said on the page, with a way to try again, rather than left blank.
  func webView(
    _ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!,
    withError error: Error
  ) {
    let failure = error as NSError
    guard failure.domain == NSURLErrorDomain, failure.code != NSURLErrorCancelled,
      let url = failure.userInfo[NSURLErrorFailingURLErrorKey] as? URL,
      url.host == Config.appURL.host
    else { return }
    let link = url.absoluteString
      .replacingOccurrences(of: "&", with: "&amp;").replacingOccurrences(of: "\"", with: "&quot;")
    let dark = Theme.shownName == "dark"
    webView.loadHTMLString(
      """
      <meta charset="utf-8">
      <body style="font: 14px -apple-system; text-align: center; padding-top: 30vh; \
      color: \(dark ? "#fff" : "#262357")">
      <p>Voca can’t be reached. Check your internet connection.</p>
      <p><a style="color: inherit" href="\(link)">Try again</a></p>
      """, baseURL: nil)
  }

  /// macOS ends a page's process when memory runs short, leaving it blank.
  func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }
}
