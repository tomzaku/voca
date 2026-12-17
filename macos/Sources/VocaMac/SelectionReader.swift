import AppKit
import ApplicationServices
import VocaCore

/// The text selected in whatever app is in front, for the look-up and writing shortcuts. Needs
/// Accessibility permission; without it, the shortcut just opens the window.
@MainActor
enum SelectionReader {
  /// Asks macOS for the permission once (it shows its own prompt), and says whether it's on.
  static func canRead(prompt: Bool) -> Bool {
    let key = kAXTrustedCheckOptionPrompt.takeUnretainedValue() as String
    return AXIsProcessTrustedWithOptions([key: prompt] as CFDictionary)
  }

  /// The selection, read straight from the app or, where it doesn't say (many web and Electron
  /// apps), copied with ⌘C and the clipboard put back as it was.
  static func read(_ completion: @escaping (String?) -> Void) {
    guard canRead(prompt: true) else { return completion(nil) }
    if let text = SelectedText.cleaned(fromAccessibility()) { return completion(text) }
    copyThroughClipboard(completion)
  }

  private static func fromAccessibility() -> String? {
    let system = AXUIElementCreateSystemWide()
    var focused: CFTypeRef?
    guard
      AXUIElementCopyAttributeValue(system, kAXFocusedUIElementAttribute as CFString, &focused)
        == .success, let focused
    else { return nil }
    var selected: CFTypeRef?
    // swiftlint:disable:next force_cast
    let element = focused as! AXUIElement
    guard
      AXUIElementCopyAttributeValue(element, kAXSelectedTextAttribute as CFString, &selected)
        == .success
    else { return nil }
    return selected as? String
  }

  private static func copyThroughClipboard(_ completion: @escaping (String?) -> Void) {
    let board = NSPasteboard.general
    let before = board.changeCount
    let saved = board.pasteboardItems?.map { item in
      item.types.reduce(into: [NSPasteboard.PasteboardType: Data]()) { all, type in
        all[type] = item.data(forType: type)
      }
    } ?? []
    pressCopy()
    DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
      guard board.changeCount != before else { return completion(nil) }
      let text = SelectedText.cleaned(board.string(forType: .string))
      board.clearContents()
      board.writeObjects(
        saved.map { types in
          let item = NSPasteboardItem()
          for (type, data) in types { item.setData(data, forType: type) }
          return item
        })
      completion(text)
    }
  }

  private static func pressCopy() {
    let source = CGEventSource(stateID: .combinedSessionState)
    let c: CGKeyCode = 8
    for down in [true, false] {
      let event = CGEvent(keyboardEventSource: source, virtualKey: c, keyDown: down)
      event?.flags = .maskCommand
      event?.post(tap: .cghidEventTap)
    }
  }
}
