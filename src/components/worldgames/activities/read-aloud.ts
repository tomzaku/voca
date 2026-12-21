import { ReadAloudTool } from '../ReadAloudTool';
import { defineActivity } from '../activity';

// Hear anything you type.

export default defineActivity({
  id: 'read-aloud', skill: 'speaking', kind: 'tool', key: 'ReadAloud',
  emoji: '📖', icon: 'book', place: 'Sân khấu cải lương', order: 60,
  Screen: ReadAloudTool,
});
