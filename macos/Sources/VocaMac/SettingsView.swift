import SwiftUI

/// The Settings window's contents: how Voca shows up on this Mac, and its updates.
struct SettingsView: View {
  @ObservedObject var model: SettingsModel

  var body: some View {
    Form {
      Section {
        Picker("Theme", selection: $model.theme) {
          ForEach(Theme.allCases, id: \.self) { Text($0.title) }
        }
        Toggle("Show bubble", isOn: $model.bubble)
        Toggle(isOn: $model.popup) {
          Text("Show popup on selected text")
          Text("Look up or improve what you select in any app.")
        }
        if model.popup && !model.canRead {
          LabeledContent {
            Button("Open System Settings") { SettingsModel.openAccessibility() }
          } label: {
            Label("Voca needs Accessibility permission to see what's selected.", systemImage: "exclamationmark.triangle")
              .foregroundStyle(.secondary)
          }
        }
        Toggle(isOn: $model.reminder) {
          Text("Remind me of today's plan")
          Text("At 8:00 and 14:00, if it isn't finished.")
        }
      }
      Section("Updates") {
        Toggle(isOn: $model.automatic) {
          Text("Update automatically")
          Text("Installs while you're away from your Mac, or when Voca quits.")
        }
        .disabled(!model.updates)
        LabeledContent {
          switch model.update {
          case .ready: Button("Restart to Update") { Updater.shared.restart() }
          case .checking, .downloading: ProgressView().controlSize(.small)
          case .idle, .failed:
            Button("Check Now") { Updater.shared.check() }.disabled(!model.updates)
          }
        } label: {
          Text("Voca \(Updater.current)")
          Text(status)
        }
      }
    }
    .formStyle(.grouped)
    .frame(width: 440)
    .fixedSize(horizontal: false, vertical: true)
  }

  private var status: String {
    guard model.updates else { return "A development build: it doesn't update itself." }
    switch model.update {
    case .checking: return "Checking for updates…"
    case .downloading(let version): return "Downloading \(version)…"
    case .ready(let version, _): return "\(version) is ready to install."
    case .failed: return "Couldn't check for updates. Voca will try again later."
    case .idle:
      guard let checked = model.lastChecked else { return "Not checked yet." }
      return "Up to date. Checked \(checked.formatted(.relative(presentation: .named)))."
    }
  }
}
