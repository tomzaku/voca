import { createElement } from 'react';
import { RolePlay } from '../RolePlay';
import { defineActivity } from '../activity';

// IELTS Speaking against the examiner's voice, with the part's real turn time.

export default defineActivity({
  id: 'ielts-speaking', skill: 'speaking', kind: 'practice', key: 'IeltsSpeaking',
  emoji: '🎓', icon: 'cap', place: 'Sân khấu cải lương', order: 32,
  Screen: () => createElement(RolePlay, { source: 'ielts' }),
});
