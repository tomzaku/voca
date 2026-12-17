import AppKit

/// A window that stays above every app, on every Space and over full-screen apps, without
/// taking focus away from the app underneath until it's clicked.
final class FloatingPanel: NSPanel {
  init(contentRect: NSRect, resizable: Bool = true, titled: Bool = true) {
    var style: NSWindow.StyleMask = [.nonactivatingPanel]
    if titled { style.formUnion([.titled, .closable, .fullSizeContentView]) }
    if resizable { style.insert(.resizable) }
    super.init(contentRect: contentRect, styleMask: style, backing: .buffered, defer: false)
    isFloatingPanel = true
    level = .floating
    collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .ignoresCycle]
    hidesOnDeactivate = false
    isReleasedWhenClosed = false
    titleVisibility = .hidden
    titlebarAppearsTransparent = true
    for button in [NSWindow.ButtonType.closeButton, .miniaturizeButton, .zoomButton] {
      standardWindowButton(button)?.isHidden = true
    }
  }

  /// Off for what only floats by the pointer: the app underneath keeps the keyboard.
  var takesKeyboard = true

  override var canBecomeKey: Bool { takesKeyboard }
  override var canBecomeMain: Bool { false }

  /// ⌘W: these have no title bar's close button for AppKit to press.
  override func performClose(_ sender: Any?) { cancelOperation(sender) }

  /// Escape anywhere in the window: its delegate decides (VocaWindow closes).
  override func cancelOperation(_ sender: Any?) {
    (delegate as? VocaWindow)?.cancelOperation(sender)
  }
}
