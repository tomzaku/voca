import { GrammarHall } from '../GrammarHall';
import { defineActivity } from '../activity';

// The Grammar course with Thầy Đồ: the rule, examples, then drills.

export default defineActivity({
  id: 'grammar', skill: 'writing', kind: 'learn', key: 'Grammar',
  emoji: '📐', icon: 'book', place: 'Văn Miếu', order: 15,
  Screen: GrammarHall,
});
