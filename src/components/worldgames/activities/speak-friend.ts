import { SpeakWithFriend } from '../SpeakWithFriend';
import { defineActivity } from '../activity';

// The two-player dialogue call, reachable from the speaking room — before,
// it hid on another player's card, so nobody practising speaking saw it.

export default defineActivity({
  id: 'speak-friend', skill: 'speaking', kind: 'practice', key: 'SpeakFriend',
  emoji: '👥', icon: 'people', place: 'Sân khấu cải lương', order: 36,
  Screen: SpeakWithFriend,
});
