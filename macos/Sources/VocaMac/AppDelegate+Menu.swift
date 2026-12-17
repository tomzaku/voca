import AppKit

/// The menu bar icon's menu and the bubble's right-click menu.
extension AppDelegate {
  func menuNeedsUpdate(_ menu: NSMenu) {
    menu.removeAllItems()
    menu.addItem(item("Open Voca", #selector(openMain)))
    menu.addItem(.separator())
    menu.addItem(item("Look Up Selection", #selector(lookUpSelection), key: "l"))
    menu.addItem(item("Improve Selected Writing", #selector(improveSelection), key: "w"))
    menu.addItem(item("Practice", #selector(openPractice), key: "p"))
    menu.addItem(.separator())
    menu.addItem(item("Download Speech Models…", #selector(openModels)))
    let bubble = item("Show Bubble", #selector(toggleBubble))
    bubble.state = ChatHead.isShown ? .on : .off
    menu.addItem(bubble)
    let popup = item("Show Popup on Selected Text", #selector(toggleSelectionPopup))
    popup.state = selection.isWorking ? .on : .off
    menu.addItem(popup)
    let reminder = item("Remind Me of Today’s Plan", #selector(toggleReminder))
    reminder.state = PlanReminder.isOn ? .on : .off
    menu.addItem(reminder)
    menu.addItem(themeItem())
    menu.addItem(item("Welcome to Voca…", #selector(openWelcome)))
    let settings = item("Settings…", #selector(openSettings), key: ",")
    settings.keyEquivalentModifierMask = .command
    menu.addItem(settings)
    menu.addItem(.separator())
    menu.addItem(
      signedIn
        ? item("Sign Out", #selector(signOut))
        : item("Sign In with Google…", #selector(signInFromMenu)))
    switch Updater.shared.state {
    case .ready(let version, _):
      menu.addItem(item("Restart to Update to \(version)", #selector(restartToUpdate)))
    case .downloading(let version):
      let downloading = NSMenuItem(title: "Downloading \(version)…", action: nil, keyEquivalent: "")
      downloading.isEnabled = false
      menu.addItem(downloading)
    default:
      if Updater.shared.isOn { menu.addItem(item("Check for Updates", #selector(checkForUpdates))) }
    }
    menu.addItem(.separator())
    let version = NSMenuItem(title: "Voca \(Updater.current)", action: nil, keyEquivalent: "")
    version.isEnabled = false
    menu.addItem(version)
    menu.addItem(
      NSMenuItem(title: "Quit Voca", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q"))
    refreshSignedIn()
  }

  private func themeItem() -> NSMenuItem {
    let item = NSMenuItem(title: "Theme", action: nil, keyEquivalent: "")
    let choices = NSMenu()
    for theme in Theme.allCases {
      let choice = NSMenuItem(title: theme.title, action: #selector(chooseTheme(_:)), keyEquivalent: "")
      choice.target = self
      choice.representedObject = theme.rawValue
      choice.state = Theme.current == theme ? .on : .off
      choices.addItem(choice)
    }
    item.submenu = choices
    return item
  }

  func bubbleMenu() -> NSMenu {
    let menu = NSMenu()
    menu.addItem(item("Open Voca", #selector(openMain)))
    menu.addItem(.separator())
    menu.addItem(item("Look Up", #selector(openLookUp)))
    menu.addItem(item("Write", #selector(openWrite)))
    menu.addItem(item("Practice", #selector(openPractice)))
    menu.addItem(.separator())
    menu.addItem(item("Hide Bubble", #selector(toggleBubble)))
    return menu
  }

  /// `key`: shown as ⌃⌥ and the letter, the shortcut that works from any app.
  private func item(_ title: String, _ action: Selector, key: String = "") -> NSMenuItem {
    let item = NSMenuItem(title: title, action: action, keyEquivalent: key)
    item.keyEquivalentModifierMask = [.control, .option]
    item.target = self
    return item
  }

  @objc func signInFromMenu() { signIn() }
}
