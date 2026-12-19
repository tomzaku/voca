import { IeltsListening } from '../IeltsListening';
import { defineActivity } from '../activity';

// An IELTS Listening section, sat and handed in.

export default defineActivity({
  id: 'ielts-listening', skill: 'listening', kind: 'practice', key: 'IeltsListening',
  emoji: '🎓', icon: 'cap', place: 'Thuyền rồng', order: 40,
  Screen: IeltsListening,
});
