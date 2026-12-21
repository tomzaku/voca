import { createElement } from 'react';
import { RolePlay } from '../RolePlay';
import { defineActivity } from '../activity';

// Everyday dialogues, role-played on your own: take a part, say each of your
// lines when it comes, and every take is transcribed and scored. Its own card
// rather than a tab of Conversation, where nobody found it.

export default defineActivity({
  id: 'dialogue', skill: 'speaking', kind: 'practice', key: 'Dialogue',
  emoji: '🎭', icon: 'stage', place: 'Sân khấu cải lương', order: 30,
  Screen: () => createElement(RolePlay, { source: 'dialogue' }),
});
