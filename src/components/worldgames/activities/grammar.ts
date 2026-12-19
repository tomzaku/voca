import { GrammarHall } from '../GrammarHall';
import { defineActivity } from '../activity';

// The Grammar course with Thầy Năm at Quốc Học: the rule, examples, then drills.

export default defineActivity({
  id: 'grammar', skill: 'grammar', kind: 'learn', key: 'Grammar',
  emoji: '📐', icon: 'book', place: 'Quốc Học', order: 10,
  Screen: GrammarHall,
});
