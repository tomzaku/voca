import AppKit

/// Which side of the message its tail is on: towards Voca's bubble, as if the bubble said it.
enum TailSide { case none, left, right }

/// Voca's glass in the shape of a speech bubble: a rounded card, with a tail on the side facing
/// Voca's bubble when there is one. The blur behind a window only takes a shape from a mask
/// image, so the shape is drawn three times: as the mask, as the tint over the glass, and as a
/// hairline round the edge. It follows its own size, so a window holding it can be resized.
@MainActor
final class BubbleGlass: NSVisualEffectView {
  static let tail: CGFloat = 14
  static let radius: CGFloat = 18

  var side: TailSide = .none { didSet { if side != oldValue { needsLayout = true } } }
  /// How far up the tail is, from the bottom.
  var tailY: CGFloat = 0 { didSet { if tailY != oldValue { needsLayout = true } } }
  /// Where what it holds goes: the card, without the tail.
  let content = NSView()
  private let fill = Fill()
  private var shaped: (size: NSSize, side: TailSide, tailY: CGFloat)?

  init() {
    super.init(frame: .zero)
    material = .popover
    state = .active
    blendingMode = .behindWindow
    addSubview(fill)
    addSubview(content)
  }

  @available(*, unavailable)
  required init?(coder: NSCoder) { fatalError("not used") }

  /// The card's frame, in this view.
  var cardFrame: NSRect {
    NSRect(
      x: side == .left ? Self.tail : 0, y: 0,
      width: bounds.width - (side == .none ? 0 : Self.tail), height: bounds.height)
  }

  override func layout() {
    super.layout()
    content.frame = cardFrame
    if let shaped, shaped == (bounds.size, side, tailY) { return }
    shaped = (bounds.size, side, tailY)
    let path = Self.shape(bounds.size, side: side, tailY: tailY)
    maskImage = NSImage(size: bounds.size, flipped: false) { _ in
      NSColor.black.setFill()
      path.fill()
      return true
    }
    fill.frame = bounds
    fill.path = path
    fill.needsDisplay = true
  }

  /// One outline, card and tail together, so no seam shows where they meet. Drawn with the tail
  /// on the left, and mirrored for the right.
  private static func shape(_ size: NSSize, side: TailSide, tailY: CGFloat) -> NSBezierPath {
    guard side != .none else {
      return NSBezierPath(roundedRect: NSRect(origin: .zero, size: size), xRadius: radius, yRadius: radius)
    }
    let w = size.width, h = size.height, t = tail, r = radius
    // Kept clear of the rounded corners, so it leaves a straight edge.
    let y = min(max(tailY, r + 12), h - r - 12)
    let path = NSBezierPath()
    path.move(to: NSPoint(x: t + r, y: 0))
    path.appendArc(from: NSPoint(x: w, y: 0), to: NSPoint(x: w, y: h), radius: r)
    path.appendArc(from: NSPoint(x: w, y: h), to: NSPoint(x: t, y: h), radius: r)
    path.appendArc(from: NSPoint(x: t, y: h), to: NSPoint(x: t, y: 0), radius: r)
    path.line(to: NSPoint(x: t, y: y + 11))
    // A soft tail that droops a little towards its tip, like a cartoon's.
    path.curve(to: NSPoint(x: 0, y: y - 5), controlPoint1: NSPoint(x: t, y: y + 2),
               controlPoint2: NSPoint(x: 3, y: y - 1))
    path.curve(to: NSPoint(x: t, y: y - 11), controlPoint1: NSPoint(x: 5, y: y - 7),
               controlPoint2: NSPoint(x: t - 2, y: y - 9))
    path.appendArc(from: NSPoint(x: t, y: 0), to: NSPoint(x: w, y: 0), radius: r)
    path.close()
    if side == .right {
      var mirror = AffineTransform(scaleByX: -1, byY: 1)
      mirror.append(AffineTransform(translationByX: w, byY: 0))
      path.transform(using: mirror)
    }
    return path
  }

  /// Voca's wash (as `Tint`) and a hairline, in the bubble's shape.
  private final class Fill: NSView {
    var path = NSBezierPath()

    override func hitTest(_ point: NSPoint) -> NSView? { nil }
    override func viewDidChangeEffectiveAppearance() { needsDisplay = true }

    override func draw(_ dirtyRect: NSRect) {
      let dark = effectiveAppearance.bestMatch(from: [.aqua, .darkAqua]) == .darkAqua
      Tint.color(dark: dark).setFill()
      path.fill()
      NSColor(white: dark ? 1 : 0, alpha: dark ? 0.14 : 0.08).setStroke()
      NSGraphicsContext.saveGraphicsState()
      // Twice as wide and clipped to the shape: a crisp line on the inside of the edge.
      path.addClip()
      path.lineWidth = 2
      path.stroke()
      NSGraphicsContext.restoreGraphicsState()
    }
  }

  /// A window's content view holding a bubble, which grows and shrinks as one (see `Pop`).
  static func holder(_ glass: BubbleGlass, size: NSSize) -> NSView {
    let holder = NSView(frame: NSRect(origin: .zero, size: size))
    holder.wantsLayer = true
    glass.frame = holder.bounds
    glass.autoresizingMask = [.width, .height]
    holder.addSubview(glass)
    return holder
  }
}

/// A window popping out of a point, and back into it: a spring out, a quick shrink in.
@MainActor
enum Pop {
  /// `view` (layer-backed) grows from `point`, in its own coordinates.
  static func open(_ view: NSView, from point: NSPoint) {
    guard !Motion.isReduced, let layer = view.layer else { return }
    layer.removeAllAnimations()
    let pop = CASpringAnimation(keyPath: "transform")
    pop.fromValue = NSValue(caTransform3D: scaled(0.2, around: point))
    pop.toValue = NSValue(caTransform3D: CATransform3DIdentity)
    pop.mass = 0.8
    pop.stiffness = 260
    pop.damping = 14
    pop.duration = pop.settlingDuration
    layer.add(pop, forKey: "pop")
    let fade = CABasicAnimation(keyPath: "opacity")
    fade.fromValue = 0
    fade.duration = 0.15
    layer.add(fade, forKey: "fade")
  }

  /// `view` shrinks into `point`, then `done`; at once with reduced motion.
  static func close(_ view: NSView, to point: NSPoint, done: @escaping @MainActor () -> Void) {
    guard !Motion.isReduced, let layer = view.layer else { return done() }
    CATransaction.begin()
    CATransaction.setCompletionBlock {
      MainActor.assumeIsolated {
        done()
        layer.removeAllAnimations()
      }
    }
    let shrink = CABasicAnimation(keyPath: "transform")
    shrink.toValue = NSValue(caTransform3D: scaled(0.2, around: point))
    let fade = CABasicAnimation(keyPath: "opacity")
    fade.toValue = 0
    for animation in [shrink, fade] {
      animation.duration = 0.18
      animation.timingFunction = CAMediaTimingFunction(name: .easeIn)
      animation.fillMode = .forwards
      animation.isRemovedOnCompletion = false
      layer.add(animation, forKey: animation.keyPath)
    }
    CATransaction.commit()
  }

  private static func scaled(_ scale: CGFloat, around point: NSPoint) -> CATransform3D {
    var t = CATransform3DMakeTranslation(point.x, point.y, 0)
    t = CATransform3DScale(t, scale, scale, 1)
    return CATransform3DTranslate(t, -point.x, -point.y, 0)
  }
}

/// Small motions, skipped when the person has asked macOS to reduce motion.
@MainActor
enum Motion {
  static var isReduced: Bool { NSWorkspace.shared.accessibilityDisplayShouldReduceMotion }

  /// A wave: a few quick turns either way, then still.
  static func wave(_ view: NSView) {
    guard !isReduced, let layer = view.layer else { return }
    let turn = CAKeyframeAnimation(keyPath: "transform")
    let middle = CATransform3DMakeTranslation(view.bounds.midX, view.bounds.midY, 0)
    let back = CATransform3DMakeTranslation(-view.bounds.midX, -view.bounds.midY, 0)
    turn.values = [0, 0.32, -0.24, 0.2, -0.12, 0].map { angle in
      NSValue(caTransform3D: CATransform3DConcat(
        CATransform3DConcat(back, CATransform3DMakeRotation(angle, 0, 0, 1)), middle))
    }
    turn.duration = 0.9
    turn.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)
    layer.add(turn, forKey: "wave")
  }

  /// A shake: three quick swings side to side, dying out — "got your click".
  static func shake(_ view: NSView) {
    guard !isReduced, let layer = view.layer else { return }
    let shake = CAKeyframeAnimation(keyPath: "transform.translation.x")
    shake.values = [0, 4, -3.3, 2.4, -1.6, 0.8, 0]
    shake.duration = 0.32
    layer.add(shake, forKey: "shake")
  }

  /// A hop: up, a little squash on landing, and a smaller second bounce.
  static func hop(_ view: NSView) {
    guard !isReduced, let layer = view.layer else { return }
    let w = view.bounds.midX, h = view.bounds.midY
    func at(_ y: CGFloat, _ sx: CGFloat, _ sy: CGFloat) -> NSValue {
      var t = CATransform3DMakeTranslation(w, h + y, 0)
      t = CATransform3DScale(t, sx, sy, 1)
      return NSValue(caTransform3D: CATransform3DTranslate(t, -w, -h, 0))
    }
    let hop = CAKeyframeAnimation(keyPath: "transform")
    hop.values = [at(0, 1, 1), at(0, 1.08, 0.9), at(3, 0.95, 1.06), at(0, 1.06, 0.93), at(1.5, 1, 1.02), at(0, 1, 1)]
    hop.keyTimes = [0, 0.15, 0.4, 0.62, 0.8, 1]
    hop.duration = 0.7
    layer.add(hop, forKey: "hop")
  }
}
