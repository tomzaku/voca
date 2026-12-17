// swift-tools-version:5.10
import PackageDescription

let package = Package(
  name: "VocaMac",
  platforms: [.macOS("14.0")],
  targets: [
    .executableTarget(name: "VocaMac", dependencies: ["VocaCore"], path: "Sources/VocaMac"),
    // What the app decides with no windows involved, so its tests build in seconds.
    .target(name: "VocaCore", path: "Sources/VocaCore"),
    .testTarget(name: "VocaCoreTests", dependencies: ["VocaCore"], path: "Tests/VocaCoreTests"),
  ]
)
