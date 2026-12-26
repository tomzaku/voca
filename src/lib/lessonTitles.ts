import { GRAMMAR_LESSON_TITLES } from '../../supabase/functions/_shared/grammarLessons.ts';

// Grammar lessons' names for the plan, which is on every page: the course
// itself (data/grammar) is far too big to load for a title. mistakes.test.ts
// fails when these differ from the course's.

/** The Vietnamese names that aren't the same as the English. */
const VI: Readonly<Record<string, string>> = {
  'plural-nouns': "Danh từ số nhiều",
  'adjective-position': "Tính từ đứng trước danh từ",
  'present-simple': "Thì hiện tại đơn",
  'present-simple-questions': "do / does: câu hỏi và phủ định",
  'possessives': "my / your / his… và ’s",
  'imperatives': "Câu mệnh lệnh",
  'lets': "Let’s… (Mình cùng…)",
  'present-continuous': "Thì hiện tại tiếp diễn",
  'prepositions-time': "in / on / at chỉ thời gian",
  'past-simple-regular': "Quá khứ đơn: động từ -ed",
  'past-simple-irregular': "Quá khứ đơn: động từ bất quy tắc và did",
  'past-continuous': "Thì quá khứ tiếp diễn",
  'countable-uncountable': "Danh từ đếm được và không đếm được",
  'comparatives': "So sánh hơn",
  'superlatives': "So sánh nhất",
  'present-continuous-future': "Hiện tại tiếp diễn chỉ tương lai",
  'zero-conditional': "Câu điều kiện loại 0",
  'present-perfect-experience': "Hiện tại hoàn thành: ever / never",
  'present-perfect-past-simple': "Hiện tại hoàn thành hay quá khứ đơn?",
  'present-perfect-continuous': "Hiện tại hoàn thành tiếp diễn",
  'past-perfect': "Quá khứ hoàn thành",
  'first-conditional': "Câu điều kiện loại 1",
  'second-conditional': "Câu điều kiện loại 2",
  'passive': "Câu bị động",
  'subject-questions': "Câu hỏi chủ ngữ và câu hỏi tân ngữ",
  'question-tags': "Câu hỏi đuôi",
  'indirect-questions': "Câu hỏi gián tiếp",
  'reported-statements': "Câu tường thuật",
  'third-conditional': "Câu điều kiện loại 3",
  'reported-questions': "Câu hỏi và yêu cầu gián tiếp",
  'non-defining-relatives': "Mệnh đề quan hệ không xác định",
  'future-time-clauses': "when / as soon as / until + hiện tại",
  'participle-clauses': "Mệnh đề phân từ",
  'articles-generic': "Mạo từ khi nói chung chung",
  'mixed-conditionals': "Câu điều kiện hỗn hợp",
  'advanced-passive': "Bị động nâng cao",
  'subjunctive': "I suggest that he be… (thức giả định)",
  'complex-noun-phrases': "Cụm danh từ phức",
};

export const lessonTitle = (id: string, locale: string): string | undefined =>
  (locale === 'vi' ? VI[id] : undefined) ?? GRAMMAR_LESSON_TITLES[id];
