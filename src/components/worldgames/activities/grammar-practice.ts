import { GrammarPractice } from '../GrammarHall';
import { defineActivity } from '../activity';

// Grammar drills with no lesson to read first: a mixed round from the lessons
// you've passed, at Quốc Học.

export default defineActivity({
  id: 'grammar-practice', skill: 'grammar', kind: 'practice', key: 'GrammarPractice',
  emoji: '📝', icon: 'pencil', place: 'Quốc Học', order: 20,
  Screen: GrammarPractice,
});
