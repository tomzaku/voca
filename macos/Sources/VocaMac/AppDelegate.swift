import AppKit
import Carbon
import VocaCore
import WebKit

/// Voca in the menu bar and a bubble on the screen edge, with shortcuts from any app:
/// ⌃⌥L looks up the selected word, ⌃⌥W improves the selected writing, ⌃⌥P opens practice.
@MainActor
final class AppDelegate: NSObject, NSApplicationDelegate, NSMenuDelegate {
  let window = VocaWindow()
  let main = MainWindow()
  let head = ChatHead()
  let google = GoogleSignIn()
  let selection = SelectionPopup()
  let reminder = PlanReminder()
  let settings = SettingsWindow()
  let welcome = WelcomeWindow()
  private var status: NSStatusItem?
  private var keys: [HotKey] = []
  /// Whether Voca has a session, as last read from its pages.
  var signedIn = false { didSet { welcome.model.signedIn = signedIn } }
  private var systemLook: NSKeyValueObservation?

  func applicationDidFinishLaunching(_ notification: Notification) {
    MainMenu.install(for: self)
    status = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
    status?.button?.image = NSImage(
      systemSymbolName: "character.book.closed", accessibilityDescription: "Voca")
    let menu = NSMenu()
    menu.delegate = self
    status?.menu = menu

    head.onClick = { [weak self] in self?.window.toggle() }
    head.menu = { [weak self] in self?.bubbleMenu() ?? NSMenu() }
    head.onMoved = { [weak self] in self?.window.followBubble() }
    window.anchor = { [weak self] in
      ChatHead.isShown && self?.head.panel.isVisible == true ? self?.head.frame : nil
    }
    // Asked before the bubble takes its place, which is how an older install is told apart.
    let isNew = WelcomeWindow.isNew
    if ChatHead.isShown { head.show() }

    selection.onPick = { [weak self] action, text, _ in
      SelectionReplacer.remember()
      self?.bringBubble()
      self?.window.show(action == .lookUp ? .lookUp : .write, text: text)
    }
    selection.start(asking: !isNew)

    WebPages.shared.onSignIn = { [weak self] in self?.signIn() }
    WebPages.shared.onOpenVoca = { [weak self] url in self?.main.show(url) }
    WebPages.shared.onReplace = { [weak self] text in
      self?.window.hideNow()
      SelectionReplacer.replace(with: text)
    }
    window.onExpand = { [weak self] in
      self?.window.close()
      self?.main.show()
    }
    keys = [
      HotKey(HotKey.controlOption(kVK_ANSI_L)) { [weak self] in self?.lookUpSelection() },
      HotKey(HotKey.controlOption(kVK_ANSI_W)) { [weak self] in self?.improveSelection() },
      HotKey(HotKey.controlOption(kVK_ANSI_P)) { [weak self] in self?.window.show(.practice) },
    ]
    reminder.onStart = { [weak self] in self?.window.show(.practice) }
    reminder.anchor = { [weak self] in ChatHead.isShown ? self?.head.frame : nil }
    reminder.onAppear = { [weak self] in if ChatHead.isShown { self?.head.hop() } }
    reminder.start()
    settings.model.onBubble = { [weak self] on in self?.setBubble(on) }
    settings.model.onPopup = { [weak self] on in self?.selection.set(on) }
    settings.model.onReminder = { [weak self] on in self?.reminder.set(on) }
    Updater.shared.onChange = { [weak self] in
      self?.status?.menu?.update()
      self?.settings.model.refresh()
    }
    Updater.shared.isBusy = { [weak self] in
      // An open window may hold writing. A reminder still up comes back by itself.
      self?.window.isOpen == true || self?.settings.isOpen == true
        || self?.welcome.isOpen == true || self?.main.isOpen == true
    }
    Updater.shared.start()
    refreshSignedIn()
    welcome.model.onSignIn = { [weak self] in self?.signIn() }
    welcome.model.onDone = { [weak self] in
      self?.welcome.close()
      self?.window.show(.lookUp)
    }
    if isNew { welcome.show() }
    NotificationCenter.default.addObserver(
      self, selector: #selector(themeChanged), name: Theme.didChange, object: nil)
    // With System chosen, macOS switching light and dark switches the pages too.
    systemLook = NSApp.observe(\.effectiveAppearance) { _, _ in
      Task { @MainActor in
        if Theme.current == .system { WebPages.shared.applyTheme() }
      }
    }
  }

  @objc private func themeChanged() {
    window.applyTheme()
    main.applyTheme()
    selection.applyTheme()
    reminder.applyTheme()
    settings.applyTheme()
    welcome.applyTheme()
    WebPages.shared.applyTheme()
  }

  @objc func chooseTheme(_ sender: NSMenuItem) {
    if let theme = Theme(rawValue: sender.representedObject as? String ?? "") {
      Theme.current = theme
    }
  }

  func applicationWillTerminate(_ notification: Notification) {
    Updater.shared.installOnQuit()
  }

  /// Opening the app again (its icon in the Dock, Finder or Spotlight) is for all of Voca; the
  /// bubble is there for the small window.
  func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows: Bool) -> Bool {
    main.show()
    return false
  }

  // MARK: - Shortcuts

  /// A word or phrase is looked up; a longer selection goes to Write; nothing opens Look up.
  @objc func lookUpSelection() {
    selection.hide()
    SelectionReplacer.remember()
    SelectionReader.read { [weak self] text in
      guard let self else { return }
      self.bringBubble()
      guard let text else { return self.window.show(.lookUp) }
      self.window.show(SelectedText.isWord(text) ? .lookUp : .write, text: text)
    }
  }

  @objc func improveSelection() {
    selection.hide()
    SelectionReplacer.remember()
    SelectionReader.read { [weak self] text in
      self?.bringBubble()
      self?.window.show(.write, text: text)
    }
  }

  @objc func openMain() { main.show() }
  @objc func openLookUp() { window.show(.lookUp) }
  @objc func openWrite() { window.show(.write) }
  @objc func openPractice() { window.show(.practice) }
  @objc func openModels() { window.showModels() }

  @objc func toggleBubble() {
    setBubble(!ChatHead.isShown)
  }

  /// Looking up or improving opens from the bubble, so it's brought out first if it's away.
  private func bringBubble() {
    if !ChatHead.isShown || !head.panel.isVisible { setBubble(true) }
  }

  private func setBubble(_ on: Bool) {
    ChatHead.isShown = on
    on ? head.show() : head.hide()
  }

  @objc func openWelcome() { welcome.show() }
  @objc func openSettings() { settings.show() }

  @objc func toggleReminder() { reminder.toggle() }
  @objc func toggleSelectionPopup() { selection.toggle() }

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
