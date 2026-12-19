import { listeningAdvice } from '../../../lib/keeperAdvice';
import { defineKeeper } from '../keeper';

// Ông Sáu the court musician, who plays ca Huế on the dragon boat.

export default defineKeeper({
  skill: 'listening',
  nameId: 'world.keeperListening',
  useAdvice: (recap) => listeningAdvice(recap),
});
