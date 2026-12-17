import AppKit
import Carbon
import VocaCore
import WebKit

/// Voca in the menu bar and a bubble on the screen edge, with shortcuts from any app:
/// ⌃⌥L looks up the selected word, ⌃⌥W improves the selected writing, ⌃⌥P opens practice.
@MainActor
final class AppDelegate: NSObject, NSApplicationDelegate, NSMenuDelegate {
  let window = VocaWindow()
  let head = ChatHead()
  let google = GoogleSignIn()
  private var status: NSStatusItem?
  private var keys: [HotKey] = []
  /// Whether Voca has a session, as last read from its pages.
  var signedIn = false

  func applicationDidFinishLaunching(_ notification: Notification) {
    status = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
    status?.button?.image = NSImage(
      systemSymbolName: "character.book.closed", accessibilityDescription: "Voca")
    let menu = NSMenu()
    menu.delegate = self
    status?.menu = menu

    head.onClick = { [weak self] in self?.window.toggle() }
    head.menu = { [weak self] in self?.bubbleMenu() ?? NSMenu() }
    if ChatHead.isShown { head.show() }

    WebPages.shared.onSignIn = { [weak self] in self?.signIn() }
    keys = [
      HotKey(HotKey.controlOption(kVK_ANSI_L)) { [weak self] in self?.lookUpSelection() },
      HotKey(HotKey.controlOption(kVK_ANSI_W)) { [weak self] in self?.improveSelection() },
      HotKey(HotKey.controlOption(kVK_ANSI_P)) { [weak self] in self?.window.show(.practice) },
    ]
    Updater.shared.onChange = { [weak self] in self?.status?.menu?.update() }
    Updater.shared.start()
    refreshSignedIn()
  }

  func applicationWillTerminate(_ notification: Notification) {
    Updater.shared.installOnQuit()
  }

  /// Opening the app again (Finder, Spotlight) shows the window.
  func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows: Bool) -> Bool {
    window.show(window.tab)
    return false
  }

  // MARK: - Shortcuts

  /// A word or phrase is looked up; a longer selection goes to Write; nothing opens Look up.
  @objc func lookUpSelection() {
    SelectionReader.read { [weak self] text in
      guard let self else { return }
      guard let text else { return self.window.show(.lookUp) }
      self.window.show(SelectedText.isWord(text) ? .lookUp : .write, text: text)
    }
  }

  @objc func improveSelection() {
    SelectionReader.read { [weak self] text in self?.window.show(.write, text: text) }
  }

  @objc func openLookUp() { window.show(.lookUp) }
  @objc func openWrite() { window.show(.write) }
  @objc func openPractice() { window.show(.practice) }
  @objc func openModels() { window.showModels() }

  @objc func toggleBubble() {
    ChatHead.isShown.toggle()
    ChatHead.isShown ? head.show() : head.hide()
  }

  @objc func restartToUpdate() { Updater.shared.restart() }
  @objc func checkForUpdates() { Updater.shared.check() }

  static func alert(_ title: String, _ message: String) {
    let alert = NSAlert()
    alert.messageText = title
    alert.informativeText = message
    NSApp.activate(ignoringOtherApps: true)
    alert.runModal()
  }
}
