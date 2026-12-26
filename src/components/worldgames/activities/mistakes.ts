import { WorldMistakes } from '../WorldMistakes';
import { defineActivity } from '../activity';

// Your own mistakes, a few at a time, put right with Thầy Năm at Quốc Học.

export default defineActivity({
  id: 'mistakes', skill: 'grammar', kind: 'practice', key: 'Mistakes',
  emoji: '🩹', icon: 'retry', place: 'Quốc Học', order: 30,
  Screen: WorldMistakes,
});
