import AppKit

/// The app's main menu. A menu-bar app never shows it, but macOS finds ⌘V, ⌘C, ⌘A, ⌘Z and
/// ⌘W through it: without one they do nothing in Voca's windows.
@MainActor
enum EditMenu {
  static func install() {
    let edit = NSMenu(title: "Edit")
    edit.addItem(withTitle: "Undo", action: Selector(("undo:")), keyEquivalent: "z")
    edit.addItem(withTitle: "Redo", action: Selector(("redo:")), keyEquivalent: "Z")
    edit.addItem(.separator())
    edit.addItem(withTitle: "Cut", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
    edit.addItem(withTitle: "Copy", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
    edit.addItem(withTitle: "Paste", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
    edit.addItem(withTitle: "Select All", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
    edit.addItem(.separator())
    edit.addItem(
      withTitle: "Close", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
    let main = NSMenu()
    // The first item is always the app's own menu.
    main.addItem(NSMenuItem())
    let item = NSMenuItem()
    item.submenu = edit
    main.addItem(item)
    NSApp.mainMenu = main
  }
}
