import CoreGraphics
import Foundation

/// Telling a click from a drag.
public enum Gesture {
  /// A hand moves a little while it clicks; less than this isn't a drag.
  public static let slop: CGFloat = 4

  public static func isDrag(from start: CGPoint, to end: CGPoint) -> Bool {
    hypot(end.x - start.x, end.y - start.y) >= slop
  }

  /// Whether a press and release may have selected text: a drag, or a double or triple click.
  public static func maySelect(from start: CGPoint, to end: CGPoint, clicks: Int) -> Bool {
    clicks >= 2 || isDrag(from: start, to: end)
  }
}
