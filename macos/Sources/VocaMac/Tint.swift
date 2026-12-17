import AppKit

/// A wash of Voca's own background over the window's glass, so it reads as Voca rather than plain
/// grey: its deep navy in dark, a soft white in light. Follows the window's appearance.
@MainActor
final class Tint: NSView {
  override init(frame: NSRect) {
    super.init(frame: frame)
    wantsLayer = true
    recolor()
  }

  @available(*, unavailable)
  required init?(coder: NSCoder) { fatalError("not used") }

  override func viewDidChangeEffectiveAppearance() {
    super.viewDidChangeEffectiveAppearance()
    recolor()
  }

  // Lets clicks through to the glass, which drags the window.
  override func hitTest(_ point: NSPoint) -> NSView? { nil }

  private func recolor() {
    let dark = effectiveAppearance.bestMatch(from: [.aqua, .darkAqua]) == .darkAqua
    layer?.backgroundColor = Self.color(dark: dark).cgColor
  }

  static func color(dark: Bool) -> NSColor {
    dark
      ? NSColor(red: 0x0D / 255, green: 0x11 / 255, blue: 0x20 / 255, alpha: 0.62)
      : NSColor.white.withAlphaComponent(0.45)
  }

  /// Voca's glass with this wash on it, light or dark with the window it's in.
  static func glass(cornerRadius: CGFloat) -> NSVisualEffectView {
    let glass = NSVisualEffectView()
    glass.material = .popover
    glass.state = .active
    glass.blendingMode = .behindWindow
    glass.wantsLayer = true
    // The layer rounds what's inside the glass; the blur behind it is macOS's own and keeps
    // square corners unless it's given a mask.
    glass.layer?.cornerRadius = cornerRadius
    glass.layer?.masksToBounds = true
    glass.maskImage = roundedMask(cornerRadius)
    let tint = Tint(frame: .zero)
    tint.autoresizingMask = [.width, .height]
    glass.addSubview(tint)
    return glass
  }

  /// A rounded square whose middle stretches, so one fits a window of any size.
  private static func roundedMask(_ radius: CGFloat) -> NSImage {
    let side = radius * 2 + 1
    let mask = NSImage(size: NSSize(width: side, height: side), flipped: false) { rect in
      NSColor.black.setFill()
      NSBezierPath(roundedRect: rect, xRadius: radius, yRadius: radius).fill()
      return true
    }
    mask.capInsets = NSEdgeInsets(top: radius, left: radius, bottom: radius, right: radius)
    mask.resizingMode = .stretch
    return mask
  }
}
