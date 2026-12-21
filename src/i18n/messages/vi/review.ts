import type en from '../en/review';

export default {
  // ReviewPage
  'review.title': 'Ôn tập',
  'review.intro': 'Chọn một cách luyện tập — mỗi cách đều cho bạn chọn danh sách từ (Gần đây, Đã lưu, Còn khó, …) để dùng.',
  'review.emptyTitle': 'Chưa có gì để ôn tập',
  'review.emptyBody': 'Hãy trả lời vài từ trong Thẻ từ trước — các trò chơi này dùng những từ bạn đã gặp.',
  'review.proFeature': '{feature} là tính năng Pro.',
  'review.tileQuiz': 'Bài kiểm tra',
  'review.tileQuizBlurb': 'Trắc nghiệm, chính tả, nghe — tự kiểm tra bản thân',
  'review.tileStoryGaps': 'Điền từ vào truyện',
  'review.tileStoryGapsBlurb': 'Một câu chuyện AI viết từ các từ của bạn — kéo từng từ vào đúng chỗ trống',
  'review.tileSpeaking': 'Nói',
  'review.tileSpeakingBlurb': 'Một cuộc hội thoại AI xây dựng từ các từ của bạn',
  'review.tileMindMap': 'Sơ đồ tư duy',
  'review.tileMindMapBlurb': 'Nhóm các từ của bạn thành những nhánh chủ đề có minh họa',

  // ReviewPanel
  'review.panelTitle': 'Ôn tập',
  'review.explainDue': 'Bạn đã học những từ này trước đó và đã đến lúc ôn lại. Ôn lại đúng lúc sắp quên chính là cách giúp bạn nhớ lâu.',
  'review.dueNow': 'đến hạn',
  'review.dueOn': 'Đến hạn {day}',
  'review.emptySchedule': 'Hãy trả lời các từ ở trang <link>Từ vựng</link> để bắt đầu lịch ôn tập. Trả lời đúng một từ, nó sẽ quay lại sau một khoảng dài hơn — cứ thế cho đến khi bạn thuộc hẳn.',
  'review.statDueNow': 'Đến hạn',
  'review.dueNowCount': 'từ đến hạn',
  'review.laterToday': '+{count} từ nữa trong hôm nay',
  'review.reviewNow': 'Ôn ngay',
  'review.quiz': 'Kiểm tra',
  'review.caughtUp': 'Đã ôn xong hết',
  'review.caughtUpHint': 'Hiện không có từ nào đến hạn.',
  'review.comingUp': 'Sắp tới',
  'review.comingUpCount': '{count} từ trong tuần này',
  'review.quizDueTitle': 'Làm bài kiểm tra với các từ đang đến hạn — câu trả lời của bạn sẽ được tính vào tiến độ.',
  'review.barTitleOn': '{count} lượt ôn vào {day} — chạm để xem',
  'review.nothingScheduled': 'Chưa có lịch',
  'review.close': 'Đóng',
  'review.quizThese': 'Kiểm tra {count} từ này',

  // QuickReview
  'review.quickLoadFailed': 'Không tải được “{word}”.',
  'review.quickLoadFailedGeneric': 'Không tải được từ này.',
  'review.quickGoToLearn': 'Đến trang Học',
  'review.quickTitle': 'Ôn nhanh',
  'review.quickHearWord': 'Nghe từ này',
  'review.quickRemember': 'Bạn có nhớ nghĩa của từ này không?',
  'review.quickWhatMeans': 'Từ này nghĩa là gì?',
  'review.quickKnow': 'Mình biết từ này',
  'review.quickNotSure': 'Không chắc',
  'review.quickGotIt': 'Chính xác',
  'review.quickHereMeaning': 'Nghĩa của từ này là',
  'review.quickKeepLearning': 'Tiếp tục học',
  'review.quickFullCard': 'Xem thẻ từ đầy đủ',

  // IeltsChart (aria labels only — the chart data itself is learning content)
  'review.chartLine': 'Biểu đồ đường',
  'review.chartBar': 'Biểu đồ cột',
  'review.chartPie': 'Biểu đồ tròn: {title}',
} satisfies Record<keyof typeof en, string>;
