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

  // MARK: - Glancing, for the popup

  /// The selection at `point` in the front app, only if the app says it: the popup looks after
  /// every drag, so it must never press ⌘C. Web and Electron apps answer nothing the first time
  /// they're asked and turn their accessibility on, so ask again a moment later.
  static func glance(at point: NSPoint) -> String? {
    guard canRead(prompt: false), let front = NSWorkspace.shared.frontmostApplication,
      front != .current
    else { return nil }
    // A busy app mustn't hold Voca up. Set on the system-wide element, it covers every element.
    AXUIElementSetMessagingTimeout(AXUIElementCreateSystemWide(), 0.3)
    return glance(at: point, in: front.processIdentifier)
  }

  static func glance(at point: NSPoint, in pid: pid_t) -> String? {
    let app = AXUIElementCreateApplication(pid)
    // Reading the app's role is what makes Chrome turn its accessibility on.
    _ = value(app, kAXRoleAttribute)
    // Accessibility measures from the top of the first screen.
    let top = NSScreen.screens.first?.frame.maxY ?? 0
    var under: AXUIElement?
    AXUIElementCopyElementAtPosition(app, Float(point.x), Float(top - point.y), &under)
    if let under, let text = selection(atOrAbove: under) { return text }
    return element(app, kAXFocusedUIElementAttribute).flatMap(selection(atOrAbove:))
  }

  /// A web page's selection is known to the page, not to the paragraph under the pointer.
  private static func selection(atOrAbove start: AXUIElement) -> String? {
    var next: AXUIElement? = start
    for _ in 0..<40 {
      guard let current = next else { return nil }
      if value(current, kAXSubroleAttribute) as? String == kAXSecureTextFieldSubrole { return nil }
      if let text = SelectedText.cleaned(value(current, kAXSelectedTextAttribute) as? String) {
        return text
      }
      let role = value(current, kAXRoleAttribute) as? String
      if role == "AXWebArea" || role == kAXWindowRole { return nil }
      next = element(current, kAXParentAttribute)
    }
    return nil
  }

  private static func value(_ element: AXUIElement, _ attribute: String) -> CFTypeRef? {
    var value: CFTypeRef?
    AXUIElementCopyAttributeValue(element, attribute as CFString, &value)
    return value
  }

  private static func element(_ element: AXUIElement, _ attribute: String) -> AXUIElement? {
    guard let value = value(element, attribute), CFGetTypeID(value) == AXUIElementGetTypeID()
    else { return nil }
    // swiftlint:disable:next force_cast
    return (value as! AXUIElement)
  }

  /// Whether the focused element of the app in front takes typing: a text field, a text area, a
  /// web page's input or editable area. Where the app doesn't say, it's taken as not.
  static func focusIsEditable() -> Bool {
    guard canRead(prompt: false), let front = NSWorkspace.shared.frontmostApplication,
      front != .current
    else { return false }
    let app = AXUIElementCreateApplication(front.processIdentifier)
    guard let focused = element(app, kAXFocusedUIElementAttribute) else { return false }
    if value(focused, kAXSubroleAttribute) as? String == kAXSecureTextFieldSubrole { return false }
    var settable: DarwinBoolean = false
    if AXUIElementIsAttributeSettable(focused, kAXValueAttribute as CFString, &settable) == .success,
      settable.boolValue
    {
      return true
    }
    let role = value(focused, kAXRoleAttribute) as? String
    return role == kAXTextFieldRole || role == kAXTextAreaRole || role == kAXComboBoxRole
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
    let saved = Clipboard.save()
    press(key: 8)  // C
    DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
      guard board.changeCount != before else { return completion(nil) }
      let text = SelectedText.cleaned(board.string(forType: .string))
      Clipboard.restore(saved)
      completion(text)
    }
  }

  /// ⌘ and `key` pressed in the app in front.
  static func press(key: CGKeyCode) {
    let source = CGEventSource(stateID: .combinedSessionState)
    for down in [true, false] {
      let event = CGEvent(keyboardEventSource: source, virtualKey: key, keyDown: down)
      event?.flags = .maskCommand
      event?.post(tap: .cghidEventTap)
    }
  }
}

/// What's on the clipboard, kept while Voca borrows it and put back after.
@MainActor
enum Clipboard {
  typealias Saved = [[NSPasteboard.PasteboardType: Data]]

  static func save() -> Saved {
    NSPasteboard.general.pasteboardItems?.map { item in
      item.types.reduce(into: [NSPasteboard.PasteboardType: Data]()) { all, type in
        all[type] = item.data(forType: type)
      }
    } ?? []
  }

  static func restore(_ saved: Saved) {
    let board = NSPasteboard.general
    board.clearContents()
    board.writeObjects(
      saved.map { types in
        let item = NSPasteboardItem()
        for (type, data) in types { item.setData(data, forType: type) }
        return item
      })
  }
}
