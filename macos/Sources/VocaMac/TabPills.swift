import AppKit

/// The bubble window's Look up · Write · Practice switcher: a row of pills, the chosen one tinted in the
/// accent colour, the others plain until the pointer is over them.
@MainActor
final class TabPills: NSStackView {
  var onSelect: ((Int) -> Void)?
  private var pills: [Pill] = []

  var selected = 0 {
    didSet { for (index, pill) in pills.enumerated() { pill.isChosen = index == selected } }
  }

  init(_ tabs: [(title: String, symbol: String)]) {
    super.init(frame: .zero)
    orientation = .horizontal
    spacing = 2
    for (index, tab) in tabs.enumerated() {
      let pill = Pill(title: tab.title, symbol: tab.symbol)
      pill.tag = index
      pill.target = self
      pill.action = #selector(tapped(_:))
      pills.append(pill)
      addArrangedSubview(pill)
    }
    selected = 0
  }

  required init?(coder: NSCoder) { fatalError("not used") }

  @objc private func tapped(_ sender: Pill) {
    selected = sender.tag
    onSelect?(sender.tag)
  }
}

@MainActor
private final class Pill: NSButton {
  private static let height: CGFloat = 28

  var isChosen = false { didSet { restyle() } }
  private var hovering = false { didSet { restyle() } }

  // The selection popup never takes the keyboard, so every click on it is a first one.
  override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }

  init(title: String, symbol: String) {
    super.init(frame: .zero)
    self.title = title
    image = NSImage(systemSymbolName: symbol, accessibilityDescription: title)?
      .withSymbolConfiguration(.init(pointSize: 12, weight: .semibold))
    imagePosition = .imageLeading
    imageHugsTitle = true
    isBordered = false
    font = .systemFont(ofSize: 12.5, weight: .semibold)
    wantsLayer = true
    layer?.cornerRadius = Self.height / 2
    layer?.cornerCurve = .continuous
    translatesAutoresizingMaskIntoConstraints = false
    NSLayoutConstraint.activate([
      heightAnchor.constraint(equalToConstant: Self.height),
      widthAnchor.constraint(equalToConstant: intrinsicContentSize.width + 22),
    ])
    addTrackingArea(
      NSTrackingArea(
        rect: .zero, options: [.mouseEnteredAndExited, .activeAlways, .inVisibleRect], owner: self))
    restyle()
  }

  required init?(coder: NSCoder) { fatalError("not used") }

  override func mouseEntered(with event: NSEvent) { hovering = true }
  override func mouseExited(with event: NSEvent) { hovering = false }

  // Layer colours don't follow light and dark mode by themselves.
  override func viewDidChangeEffectiveAppearance() {
    super.viewDidChangeEffectiveAppearance()
    restyle()
  }

  /// Voca's ink: white on dark glass, its light theme's navy on light.
  private var ink: NSColor {
    effectiveAppearance.bestMatch(from: [.aqua, .darkAqua]) == .darkAqua
      ? .white : NSColor(red: 0x26 / 255, green: 0x23 / 255, blue: 0x57 / 255, alpha: 1)
  }

  private func restyle() {
    // Voca's own ink, not the accent: its pages tint their pills the same way, and blue on dark
    // glass is hard to read.
    contentTintColor = isChosen ? ink : ink.withAlphaComponent(0.62)
    effectiveAppearance.performAsCurrentDrawingAppearance {
      let fill: NSColor =
        isChosen
        ? ink.withAlphaComponent(0.14)
        : hovering ? ink.withAlphaComponent(0.07) : .clear
      let from = layer?.presentation()?.backgroundColor ?? layer?.backgroundColor
      layer?.backgroundColor = fill.cgColor
      guard window != nil, !NSWorkspace.shared.accessibilityDisplayShouldReduceMotion else { return }
      let fade = CABasicAnimation(keyPath: "backgroundColor")
      fade.fromValue = from
      fade.duration = 0.18
      fade.timingFunction = CAMediaTimingFunction(name: .easeOut)
      layer?.add(fade, forKey: "fill")
    }
  }
}
