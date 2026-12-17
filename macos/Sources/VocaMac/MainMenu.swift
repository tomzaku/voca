import AppKit

/// The menu bar shown while Voca's full window is open. It's there the rest of the time too,
/// unseen: macOS finds ⌘V, ⌘C, ⌘A, ⌘Z and ⌘W through it, and without one they do nothing in any
/// of Voca's windows.
@MainActor
enum MainMenu {
  static func install(for app: AppDelegate) {
    let main = NSMenu()
    main.addItem(submenu("Voca", voca(app)))
    main.addItem(submenu("File", file(app)))
    main.addItem(submenu("Edit", edit()))
    main.addItem(submenu("View", view(app.main)))
    let window = windowMenu()
    main.addItem(submenu("Window", window))
    NSApp.mainMenu = main
    NSApp.windowsMenu = window
  }

  private static func voca(_ app: AppDelegate) -> NSMenu {
    let menu = NSMenu(title: "Voca")
    menu.addItem(
      withTitle: "About Voca",
      action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
    menu.addItem(.separator())
    menu.addItem(item("Settings…", #selector(AppDelegate.openSettings), ",", target: app))
    menu.addItem(.separator())
    menu.addItem(
      withTitle: "Hide Voca", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
    menu.addItem(
      item("Hide Others", #selector(NSApplication.hideOtherApplications(_:)), "h", [.command, .option]))
    menu.addItem(
      withTitle: "Show All", action: #selector(NSApplication.unhideAllApplications(_:)),
      keyEquivalent: "")
    menu.addItem(.separator())
    menu.addItem(
      withTitle: "Quit Voca", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
    return menu
  }

  private static func file(_ app: AppDelegate) -> NSMenu {
    let menu = NSMenu(title: "File")
    menu.addItem(item("Open Voca", #selector(AppDelegate.openMain), "n", target: app))
    menu.addItem(
      withTitle: "Close", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
    return menu
  }

  private static func edit() -> NSMenu {
    let menu = NSMenu(title: "Edit")
    menu.addItem(withTitle: "Undo", action: Selector(("undo:")), keyEquivalent: "z")
    menu.addItem(withTitle: "Redo", action: Selector(("redo:")), keyEquivalent: "Z")
    menu.addItem(.separator())
    menu.addItem(withTitle: "Cut", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
    menu.addItem(withTitle: "Copy", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
    menu.addItem(withTitle: "Paste", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
    menu.addItem(
      withTitle: "Select All", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
    return menu
  }

  private static func view(_ window: MainWindow) -> NSMenu {
    let menu = NSMenu(title: "View")
    menu.addItem(item("Back", #selector(MainWindow.goBack), "[", target: window))
    menu.addItem(item("Forward", #selector(MainWindow.goForward), "]", target: window))
    menu.addItem(item("Reload", #selector(MainWindow.reload), "r", target: window))
    menu.addItem(.separator())
    menu.addItem(item("Actual Size", #selector(MainWindow.actualSize), "0", target: window))
    menu.addItem(item("Zoom In", #selector(MainWindow.zoomIn), "+", target: window))
    menu.addItem(item("Zoom Out", #selector(MainWindow.zoomOut), "-", target: window))
    menu.addItem(.separator())
    menu.addItem(
      item("Enter Full Screen", #selector(NSWindow.toggleFullScreen(_:)), "f", [.command, .control]))
    return menu
  }

  private static func windowMenu() -> NSMenu {
    let menu = NSMenu(title: "Window")
    menu.addItem(
      withTitle: "Minimize", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
    menu.addItem(withTitle: "Zoom", action: #selector(NSWindow.performZoom(_:)), keyEquivalent: "")
    return menu
  }

  private static func submenu(_ title: String, _ menu: NSMenu) -> NSMenuItem {
    let item = NSMenuItem(title: title, action: nil, keyEquivalent: "")
    item.submenu = menu
    return item
  }

  private static func item(
    _ title: String, _ action: Selector, _ key: String,
    _ modifiers: NSEvent.ModifierFlags = .command, target: AnyObject? = nil
  ) -> NSMenuItem {
    let item = NSMenuItem(title: title, action: action, keyEquivalent: key)
    item.keyEquivalentModifierMask = modifiers
    item.target = target
    return item
  }
}
