import SwiftUI
import WebKit

/// The first thing a new install shows: what Voca does, and the three things worth setting up.
/// All of them can wait, so nothing here has to be done to carry on.
struct WelcomeView: View {
  @ObservedObject var model: WelcomeModel
  let models: WKWebView

  var body: some View {
    VStack(alignment: .leading, spacing: 18) {
      HStack(spacing: 14) {
        Image(nsImage: NSApp.applicationIconImage).resizable().frame(width: 60, height: 60)
        VStack(alignment: .leading, spacing: 3) {
          Text("Welcome to Voca").font(.title2.bold())
          Text("Look up words, improve your writing and practise English from any app. Click the bubble to open it.")
            .foregroundStyle(.secondary)
            .fixedSize(horizontal: false, vertical: true)
        }
      }
      Divider()
      step(
        "person.crop.circle", "Sign in", "Keeps your words and plan with you on every device.",
        done: model.signedIn, action: "Sign In with Google") { model.onSignIn?() }
      step(
        "text.cursor", "Use Voca on selected text",
        "Voca needs Accessibility permission to see the text you select in other apps. It only looks when you select something.",
        done: model.canRead, action: "Allow…") { model.allow() }
      VStack(alignment: .leading, spacing: 10) {
        step(
          "arrow.down.circle", "Download the speech models",
          "For reading aloud and speaking practice. One download covers all of Voca, or it happens when first needed.",
          done: false, action: nil) {}
        WebView(web: models).frame(height: 236)
      }
      HStack {
        Spacer()
        Button("Start Using Voca") { model.onDone?() }
          .keyboardShortcut(.defaultAction)
          .controlSize(.large)
      }
    }
    .padding(24)
    .frame(width: 500)
    .fixedSize(horizontal: false, vertical: true)
  }

  private func step(
    _ symbol: String, _ title: String, _ detail: String, done: Bool, action: String?,
    run: @escaping () -> Void
  ) -> some View {
    HStack(alignment: .center, spacing: 12) {
      Image(systemName: symbol).font(.title2).foregroundStyle(.secondary).frame(width: 28)
      VStack(alignment: .leading, spacing: 2) {
        Text(title).font(.headline)
        Text(detail).font(.callout).foregroundStyle(.secondary)
          .fixedSize(horizontal: false, vertical: true)
      }
      Spacer(minLength: 8)
      if done {
        Label("Done", systemImage: "checkmark.circle.fill").foregroundStyle(.green)
      } else if let action {
        Button(action, action: run)
      }
    }
  }
}

/// A Voca page in SwiftUI. Made elsewhere, so a download in it carries on with the window closed.
private struct WebView: NSViewRepresentable {
  let web: WKWebView
  func makeNSView(context: Context) -> WKWebView { web }
  func updateNSView(_ view: WKWebView, context: Context) {}
}
