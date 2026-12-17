import Foundation

/// When the plan reminder comes up: 8:00 and 14:00, local time.
public enum ReminderTimes {
  public static let hours = [8, 14]

  /// The reminder `now` is in, named by its day and hour: the latest that has come round today,
  /// so one missed while the Mac slept shows when it wakes, and never two at once. Nil before 8.
  public static func current(at now: Date, calendar: Calendar = .current) -> String? {
    let parts = calendar.dateComponents([.year, .month, .day, .hour], from: now)
    guard let hour = hours.last(where: { $0 <= parts.hour ?? 0 }) else { return nil }
    return String(
      format: "%04d-%02d-%02d %02d", parts.year ?? 0, parts.month ?? 0, parts.day ?? 0, hour)
  }
}
