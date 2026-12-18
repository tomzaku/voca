import AppKit

/// Puts improved writing back where it was selected: the app it came from is brought forward and
/// the text pasted over the selection, with the clipboard put back as it was afterwards.
@MainActor
enum SelectionReplacer {
  /// The app the selection was last read from.
  private static var source: NSRunningApplication?
  /// Whether that selection was in something that takes typing, so it can be replaced.
  private(set) static var editable = false

  /// Notes the app in front as the selection's, before Voca's window comes forward.
  static func remember() {
    guard let front = NSWorkspace.shared.frontmostApplication, front != .current else {
      editable = false
      return
    }
    source = front
    editable = SelectionReader.focusIsEditable()
    log.notice("Replace: selection from \(front.bundleIdentifier ?? "?", privacy: .public), editable \(editable)")
  }

  /// False when there's nowhere to put it back, or no permission to press ⌘V there.
  @discardableResult
  static func replace(with text: String) -> Bool {
    guard let app = source, !app.isTerminated else {
      log.error("Replace: no app to put the text back in")
      return false
    }
    guard SelectionReader.canRead(prompt: true) else {
      log.error("Replace: no Accessibility permission")
      return false
    }
    let saved = Clipboard.save()
    let board = NSPasteboard.general
    board.clearContents()
    board.setString(text, forType: .string)
    NSApp.yieldActivation(to: app)
    app.activate()
    log.notice("Replace: into \(app.bundleIdentifier ?? "?", privacy: .public)")
    paste(into: app, tries: 20, then: saved)
    return true
  }

  /// ⌘V once `app` is really in front (it may take a moment to come forward), then the clipboard
  /// goes back as it was.
  private static func paste(into app: NSRunningApplication, tries: Int, then saved: Clipboard.Saved) {
    DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) {
      let front = NSWorkspace.shared.frontmostApplication == app
      guard front || tries == 0 else { return paste(into: app, tries: tries - 1, then: saved) }
      if !front { log.error("Replace: the app didn't come forward; pasting anyway") }
      // A beat for its window to take the keyboard.
      DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) {
        log.notice("Replace: ⌘V with \(NSApp.keyWindow == nil ? "no Voca window" : "a Voca window", privacy: .public) holding the keys")
        SelectionReader.press(key: 9)  // V
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { Clipboard.restore(saved) }
      }
    }
  }
}
