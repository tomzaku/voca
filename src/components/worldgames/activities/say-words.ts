import { SayWords } from '../SayWords';
import { defineActivity } from '../activity';

// Say words aloud, one after another: the plan's say-words task.

export default defineActivity({
  id: 'say-words', skill: 'speaking', kind: 'practice', key: 'SayWords',
  emoji: '🎤', icon: 'mic', place: 'Sân khấu cải lương', order: 38,
  Screen: SayWords,
});
