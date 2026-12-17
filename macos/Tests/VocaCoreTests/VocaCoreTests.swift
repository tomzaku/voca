import CoreGraphics
import Foundation
import Testing

@testable import VocaCore

@Test func readsOnlyVocaReleaseTags() {
  #expect(Versions.version(fromTag: "voca-v2026.12.17.2") == "2026.12.17.2")
  #expect(Versions.version(fromTag: "v2026.12.17.4") == nil, "Dreamer Notes' release")
  #expect(Versions.version(fromTag: "voca-v") == nil)
}

@Test func comparesDatesThenCounts() {
  #expect(Versions.isNewer("2026.12.17.2", than: "2026.12.17"))
  #expect(Versions.isNewer("2026.12.18", than: "2026.12.17.9"))
  #expect(!Versions.isNewer("2026.12.17", than: "2026.12.17"))
}

@Test func nothingSelectedIsNothingToUse() {
  #expect(SelectedText.cleaned("  \n ") == nil)
  #expect(SelectedText.cleaned(nil) == nil)
  #expect(SelectedText.cleaned(" serendipity\n") == "serendipity")
}

@Test func aPhraseIsLookedUpAndAParagraphImproved() {
  #expect(SelectedText.isWord("take it easy"))
  #expect(!SelectedText.isWord("First line.\nSecond line."))
  #expect(!SelectedText.isWord(String(repeating: "word ", count: 20)))
}

@Test func offersWhatSuitsTheSelection() {
  #expect(SelectedText.actions(for: "serendipity") == [.lookUp])
  #expect(SelectedText.actions(for: "take it easy") == [.lookUp, .improve])
  #expect(SelectedText.actions(for: String(repeating: "word ", count: 20)) == [.improve])
  #expect(SelectedText.actions(for: "2026-12-17").isEmpty)
}

@Test func aShakyClickIsStillAClick() {
  let start = CGPoint(x: 100, y: 100)
  #expect(!Gesture.isDrag(from: start, to: CGPoint(x: 102, y: 101)))
  #expect(Gesture.isDrag(from: start, to: CGPoint(x: 110, y: 100)))
  #expect(!Gesture.maySelect(from: start, to: start, clicks: 1))
  #expect(Gesture.maySelect(from: start, to: start, clicks: 2))
}

@Test func opensBesideThePointAndOnTheScreen() {
  let area = CGRect(x: 0, y: 0, width: 1000, height: 800)
  let size = CGSize(width: 400, height: 580)
  #expect(Placement.beside(CGPoint(x: 100, y: 700), size: size, in: area).x == 124)
  #expect(Placement.beside(CGPoint(x: 900, y: 700), size: size, in: area).x == 476, "no room right")
  #expect(Placement.beside(CGPoint(x: 100, y: 50), size: size, in: area).y == 0)
  let pill = CGSize(width: 100, height: 40)
  #expect(Placement.above(CGPoint(x: 500, y: 400), size: pill, in: area) == CGPoint(x: 450, y: 414))
  #expect(Placement.above(CGPoint(x: 500, y: 790), size: pill, in: area).y == 736, "no room above")
}

@Test func remindsAtEightAndTwo() {
  var calendar = Calendar(identifier: .gregorian)
  calendar.timeZone = TimeZone(identifier: "UTC")!
  func slot(_ hour: Int, _ minute: Int) -> String? {
    ReminderTimes.current(
      at: calendar.date(
        from: DateComponents(year: 2026, month: 12, day: 17, hour: hour, minute: minute))!,
      calendar: calendar)
  }
  #expect(slot(7, 59) == nil)
  #expect(slot(8, 0) == "2026-12-17 08")
  #expect(slot(13, 59) == "2026-12-17 08", "missed at 8, shown when the Mac is back")
  #expect(slot(14, 0) == "2026-12-17 14")
  #expect(slot(23, 0) == "2026-12-17 14")
}
