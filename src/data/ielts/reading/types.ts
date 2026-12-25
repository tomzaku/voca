export type ReadingKind = 'headings' | 'paragraph' | 'truth' | 'choice' | 'gaps';

export interface ReadingQuestion {
  /** `gaps`: the sentence, with ___ where the words go. `headings`: the paragraph's letter. */
  text: string;
  /** `choice` only: what A, B, C and D say. */
  options?: string[];
  /**
   * What counts as right: a numeral (`headings`), a letter (`paragraph`,
   * `choice`), TRUE / FALSE / NOT GIVEN, or the words themselves (`gaps`,
   * every accepted way of writing them).
   */
  answers: string[];
  /** The passage's own words that settle it, exactly as printed. None for NOT GIVEN. */
  proof?: string;
}

export interface ReadingGroup {
  kind: ReadingKind;
  /** `headings`: the list to choose from, more than there are paragraphs. */
  headings?: string[];
  /** `gaps`: the most words an answer may have. */
  maxWords?: number;
  questions: ReadingQuestion[];
}

export interface ReadingPassage {
  id: string;
  title: string;
  topic: string;
  /** As in the test, where the third passage is the hardest. */
  level: 1 | 2 | 3;
  /** In order: paragraph A, B, C… */
  paragraphs: string[];
  groups: ReadingGroup[];
}
