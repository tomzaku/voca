import AppKit

extension NSScreen {
  /// The screen `point` is on.
  static func containing(_ point: NSPoint) -> NSScreen? {
    screens.first { NSMouseInRect(point, $0.frame, false) } ?? main
  }
}
