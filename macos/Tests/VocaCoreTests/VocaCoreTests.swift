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
