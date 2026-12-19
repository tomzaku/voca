import { ConHenStall } from '../ConHenStall';
import { defineActivity } from '../activity';

// A chat at Cô Ba's chè stall: she asks an everyday question and you answer
// out loud, freely — no script.

export default defineActivity({
  id: 'speak', skill: 'speaking', kind: 'practice', key: 'Conversation',
  emoji: '🍵', icon: 'teapot', place: 'Chợ Đông Ba', order: 34,
  Screen: ConHenStall,
});
