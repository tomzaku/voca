// Draws the app icon from the web app's logo (public/icon.svg), so Voca has one
// logo everywhere: the logo fills the macOS icon grid's rounded square, with the system's shadow.
// build.sh runs this whenever the logo changes; it writes AppIcon.icns and preview.png beside it.
import AppKit

let here = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
let logoURL = here.appendingPathComponent("../../public/icon.svg").standardized
guard let logo = NSImage(contentsOf: logoURL) else {
  fatalError("Can't read the logo at \(logoURL.path)")
}

func draw(size: CGFloat) -> NSBitmapImageRep {
  let rep = NSBitmapImageRep(
    bitmapDataPlanes: nil, pixelsWide: Int(size), pixelsHigh: Int(size), bitsPerSample: 8,
    samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB,
    bytesPerRow: 0, bitsPerPixel: 0)!
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
  NSGraphicsContext.current!.imageInterpolation = .high
  let ctx = NSGraphicsContext.current!.cgContext
  ctx.scaleBy(x: size / 1024, y: size / 1024)

  // The rounded square is 824pt on a 1024 canvas. The logo's own corners are tighter than the
  // system's, so it's clipped to the system's shape.
  let tile = NSRect(x: 100, y: 100, width: 824, height: 824)
  let tilePath = NSBezierPath(roundedRect: tile, xRadius: 185, yRadius: 185)
  NSGraphicsContext.saveGraphicsState()
  let shadow = NSShadow()
  shadow.shadowColor = NSColor.black.withAlphaComponent(0.3)
  shadow.shadowOffset = NSSize(width: 0, height: -10)
  shadow.shadowBlurRadius = 24
  shadow.set()
  NSColor(red: 0x0B / 255, green: 0x7D / 255, blue: 0xC2 / 255, alpha: 1).setFill()
  tilePath.fill()
  NSGraphicsContext.restoreGraphicsState()

  NSGraphicsContext.saveGraphicsState()
  tilePath.addClip()
  logo.draw(in: tile)
  NSGraphicsContext.restoreGraphicsState()

  NSGraphicsContext.restoreGraphicsState()
  return rep
}

let set = here.appendingPathComponent("AppIcon.iconset")
try? FileManager.default.removeItem(at: set)
try! FileManager.default.createDirectory(at: set, withIntermediateDirectories: true)
for base in [16, 32, 128, 256, 512] {
  for scale in [1, 2] {
    let name = scale == 1 ? "icon_\(base)x\(base).png" : "icon_\(base)x\(base)@2x.png"
    let png = draw(size: CGFloat(base * scale)).representation(using: .png, properties: [:])!
    try! png.write(to: set.appendingPathComponent(name))
  }
}
try! draw(size: 1024).representation(using: .png, properties: [:])!
  .write(to: here.appendingPathComponent("preview.png"))

let iconutil = Process()
iconutil.executableURL = URL(fileURLWithPath: "/usr/bin/iconutil")
iconutil.arguments = [
  "-c", "icns", set.path, "-o", here.appendingPathComponent("AppIcon.icns").path,
]
try! iconutil.run()
iconutil.waitUntilExit()
try? FileManager.default.removeItem(at: set)
