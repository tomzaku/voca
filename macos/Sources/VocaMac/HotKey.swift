import Carbon

/// A shortcut that works from any app. Carbon's hot keys need no Accessibility permission,
/// unlike watching every key press.
final class HotKey {
  private static var actions: [UInt32: () -> Void] = [:]
  private static var handler: EventHandlerRef?
  private static var nextId: UInt32 = 1

  private var hotKey: EventHotKeyRef?
  private let id: UInt32

  /// ⌃⌥L, ⌃⌥W, ⌃⌥P: Control-Option, which apps rarely use for their own shortcuts.
  static func controlOption(_ keyCode: Int) -> (keyCode: UInt32, modifiers: UInt32) {
    (UInt32(keyCode), UInt32(controlKey | optionKey))
  }

  init(_ key: (keyCode: UInt32, modifiers: UInt32), action: @escaping () -> Void) {
    id = Self.nextId
    Self.nextId += 1
    Self.actions[id] = action
    Self.installHandler()
    RegisterEventHotKey(
      key.keyCode, key.modifiers, EventHotKeyID(signature: OSType(0x564F_4341), id: id),
      GetApplicationEventTarget(), 0, &hotKey)
  }

  deinit {
    if let hotKey { UnregisterEventHotKey(hotKey) }
    Self.actions[id] = nil
  }

  /// One handler for every shortcut, which runs the one pressed.
  private static func installHandler() {
    guard handler == nil else { return }
    var spec = EventTypeSpec(
      eventClass: OSType(kEventClassKeyboard), eventKind: UInt32(kEventHotKeyPressed))
    InstallEventHandler(
      GetApplicationEventTarget(),
      { _, event, _ in
        var pressed = EventHotKeyID()
        GetEventParameter(
          event, EventParamName(kEventParamDirectObject), EventParamType(typeEventHotKeyID), nil,
          MemoryLayout<EventHotKeyID>.size, nil, &pressed)
        HotKey.actions[pressed.id]?()
        return noErr
      }, 1, &spec, nil, &handler)
  }
}
