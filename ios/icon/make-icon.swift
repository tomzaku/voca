// Draws the iOS app icon from the web app's logo (public/icon.svg), so Voca has one logo
// everywhere. iOS rounds the corners itself and refuses an icon with transparency, so the logo
// fills an opaque square on Voca's blue. build.sh runs this whenever the logo changes.
import AppKit

let here = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
let logoURL = here.appendingPathComponent("../../public/icon.svg").standardized
let outURL = here.appendingPathComponent("../Voca/Assets.xcassets/AppIcon.appiconset/AppIcon.png")
  .standardized
guard let logo = NSImage(contentsOf: logoURL) else {
  fatalError("Can't read the logo at \(logoURL.path)")
}

let size = 1024
// No alpha channel at all: App Store Connect rejects an icon that has one, even fully opaque.
let ctx = CGContext(
  data: nil, width: size, height: size, bitsPerComponent: 8, bytesPerRow: 0,
  space: CGColorSpace(name: CGColorSpace.sRGB)!,
  bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
ctx.interpolationQuality = .high
NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current = NSGraphicsContext(cgContext: ctx, flipped: false)
let square = NSRect(x: 0, y: 0, width: size, height: size)
NSColor(red: 0x0B / 255, green: 0x7D / 255, blue: 0xC2 / 255, alpha: 1).setFill()
square.fill()
logo.draw(in: square)
NSGraphicsContext.restoreGraphicsState()

let png = NSBitmapImageRep(cgImage: ctx.makeImage()!).representation(using: .png, properties: [:])!
try! png.write(to: outURL)
print("Wrote \(outURL.path)")
