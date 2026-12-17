import AppKit
import VocaCore

/// Keeps the app current from its GitHub releases (release.sh builds them): checks on launch
/// and every few hours, downloads a newer one quietly, and puts it in place of this one when the
/// app quits, or at once from Settings' "Restart to update". Not in a development build.
@MainActor
final class Updater {
  static let shared = Updater()

  enum State: Equatable {
    case idle
    case checking
    case downloading(version: String)
    /// Downloaded and unpacked: installed on quit, or by `restart()`.
    case ready(version: String, app: URL)
    case failed
  }

  private(set) var state = State.idle { didSet { onChange?() } }
  var onChange: (() -> Void)?

  static let current =
    Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "0"
  /// Voca's releases sit beside Dreamer Notes' in the same repository, never marked "latest" (that's
  /// Dreamer's), so the newest Voca one is looked for among the recent ones.
  private static let releases = URL(
    string: "https://api.github.com/repos/tomzaku/homebrew-dreamer/releases?per_page=30")!
  private static let every: TimeInterval = 6 * 60 * 60
  private var timer: Timer?

  /// On (the default): a downloaded update goes in when the app quits. Off: only from Settings'
  /// "Restart to update"; it's still looked for and downloaded, so that's quick.
  static var automatic: Bool {
    get { UserDefaults.standard.object(forKey: "updateAutomatically") as? Bool ?? true }
    set { UserDefaults.standard.set(newValue, forKey: "updateAutomatically") }
  }

  /// A development build follows its own source, not the releases.
  var isOn: Bool { !["localhost", "127.0.0.1"].contains(Config.appURL.host ?? "") }

  func start() {
    guard isOn else { return }
    check()
    timer = Timer.scheduledTimer(withTimeInterval: Self.every, repeats: true) { _ in
      Task { @MainActor in Updater.shared.check() }
    }
  }

  func check() {
    switch state {
    case .checking, .downloading, .ready: return
    default: break
    }
    state = .checking
    Task {
      do {
        guard let release = try await Self.newerRelease() else {
          state = .idle
          return
        }
        state = .downloading(version: release.version)
        let app = try await Self.download(release)
        state = .ready(version: release.version, app: app)
      } catch {
        log.error("Update failed: \(String(describing: error), privacy: .public)")
        state = .failed
      }
    }
  }

  /// Puts the new version in place now and opens it.
  func restart() {
    guard case .ready(_, let app) = state, install(app, reopen: true) else { return }
    NSApp.terminate(nil)
  }

  /// Quitting with an update downloaded, updating automatically: it's in place next time.
  func installOnQuit() {
    guard Self.automatic, case .ready(_, let app) = state else { return }
    _ = install(app, reopen: false)
  }

  // MARK: - Finding and fetching

  struct Release {
    var version: String
    var zip: URL
  }

  private static func newerRelease() async throws -> Release? {
    var request = URLRequest(url: releases)
    request.setValue("application/vnd.github+json", forHTTPHeaderField: "Accept")
    let (data, _) = try await URLSession.shared.data(for: request)
    guard let list = try JSONSerialization.jsonObject(with: data) as? [[String: Any]] else {
      return nil
    }
    let found = list.compactMap { json -> Release? in
      guard json["draft"] as? Bool != true,
        let version = (json["tag_name"] as? String).flatMap(Versions.version(fromTag:)),
        let assets = json["assets"] as? [[String: Any]],
        let zip = assets.compactMap({ $0["browser_download_url"] as? String })
          .first(where: { $0.hasSuffix(".zip") }).flatMap(URL.init(string:))
      else { return nil }
      return Release(version: version, zip: zip)
    }
    let newest = found.max { Versions.isNewer($1.version, than: $0.version) }
    guard let newest, Versions.isNewer(newest.version, than: current) else { return nil }
    return newest
  }

  /// The release's app, unpacked in the caches folder, once it's checked to be this app.
  private static func download(_ release: Release) async throws -> URL {
    let folder = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
      .appendingPathComponent("Updates/\(release.version)")
    try? FileManager.default.removeItem(at: folder)
    try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
    let (file, _) = try await URLSession.shared.download(from: release.zip)
    let zip = folder.appendingPathComponent("update.zip")
    try FileManager.default.moveItem(at: file, to: zip)
    try run("/usr/bin/ditto", ["-x", "-k", zip.path, folder.path])
    let app = folder.appendingPathComponent("Voca.app")
    let info = Bundle(url: app)?.infoDictionary
    guard info?["CFBundleIdentifier"] as? String == Bundle.main.bundleIdentifier,
      info?["CFBundleShortVersionString"] as? String == release.version
    else { throw CocoaError(.fileReadCorruptFile) }
    return app
  }

  // MARK: - Putting it in place

  /// Replaces this app once it has quit, by a small script that outlives it; keeps the old copy if
  /// the copy fails. False where this app can't be replaced (a folder it may not write to).
  private func install(_ app: URL, reopen: Bool) -> Bool {
    let target = Bundle.main.bundleURL
    guard FileManager.default.isWritableFile(atPath: target.deletingLastPathComponent().path)
    else {
      NSWorkspace.shared.open(URL(string: "https://github.com/tomzaku/homebrew-dreamer/releases")!)
      return false
    }
    let script = """
      while kill -0 "$1" 2>/dev/null; do sleep 0.2; done
      rm -rf "$3.old" && mv "$3" "$3.old" || exit 1
      if /usr/bin/ditto "$2" "$3"; then rm -rf "$3.old"; else rm -rf "$3"; mv "$3.old" "$3"; fi
      /usr/bin/xattr -dr com.apple.quarantine "$3" 2>/dev/null
      [ "$4" = 1 ] && /usr/bin/open "$3"
      exit 0
      """
    let process = Process()
    process.executableURL = URL(fileURLWithPath: "/bin/sh")
    process.arguments = [
      "-c", script, "update", String(ProcessInfo.processInfo.processIdentifier), app.path,
      target.path, reopen ? "1" : "0",
    ]
    do {
      try process.run()
      return true
    } catch {
      log.error("Update install failed: \(String(describing: error), privacy: .public)")
      return false
    }
  }

  private nonisolated static func run(_ tool: String, _ arguments: [String]) throws {
    let process = Process()
    process.executableURL = URL(fileURLWithPath: tool)
    process.arguments = arguments
    try process.run()
    process.waitUntilExit()
    guard process.terminationStatus == 0 else { throw CocoaError(.fileWriteUnknown) }
  }
}
