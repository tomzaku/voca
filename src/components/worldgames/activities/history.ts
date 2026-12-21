import { KhaiDinhTomb } from '../KhaiDinhTomb';
import { defineActivity } from '../activity';

// Every word you've met, kept in Tàng Thư Lâu's archive.

export default defineActivity({
  id: 'history', skill: 'vocabulary', kind: 'tool', key: 'Words',
  emoji: '📜', icon: 'scroll', place: 'Tàng Thư Lâu', order: 60,
  Screen: KhaiDinhTomb,
});
