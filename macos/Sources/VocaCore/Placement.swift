import CoreGraphics

/// Where a window goes to sit by a point without covering it. Screen coordinates, y up.
public enum Placement {
  /// Right of `point`, or left of it when there's no room, and wholly inside `area`.
  public static func beside(_ point: CGPoint, size: CGSize, in area: CGRect, gap: CGFloat = 24)
    -> CGPoint
  {
    let right = point.x + gap
    let x = right + size.width <= area.maxX ? right : point.x - gap - size.width
    return clamped(CGPoint(x: x, y: point.y + gap * 2 - size.height), size: size, in: area)
  }

  /// Centred above `point`, or below it at the top of the screen.
  public static func above(_ point: CGPoint, size: CGSize, in area: CGRect, gap: CGFloat = 14)
    -> CGPoint
  {
    let over = point.y + gap
    let y = over + size.height <= area.maxY ? over : point.y - gap - size.height
    return clamped(CGPoint(x: point.x - size.width / 2, y: y), size: size, in: area)
  }

  private static func clamped(_ origin: CGPoint, size: CGSize, in area: CGRect) -> CGPoint {
    CGPoint(
      x: max(area.minX, min(origin.x, area.maxX - size.width)),
      y: max(area.minY, min(origin.y, area.maxY - size.height)))
  }
}
