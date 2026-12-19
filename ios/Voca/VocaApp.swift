import SwiftUI

/// Voca for iPhone and iPad: the web app, full screen, with what a web view can't do itself
/// (Google sign-in, links to other sites, printing) handled here. Pages talk to it through the
/// same `voca` message handler as the Mac app's (src/components/apps/macApp.ts).
@main
struct VocaApp: App {
  var body: some Scene {
    WindowGroup {
      VocaView().ignoresSafeArea()
    }
  }
}

private struct VocaView: UIViewControllerRepresentable {
  func makeUIViewController(context: Context) -> WebViewController { WebViewController() }
  func updateUIViewController(_ controller: WebViewController, context: Context) {}
}
